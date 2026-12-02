import random
import string
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.core.security import create_token, hash_password, verify_password
from app.models import User
from app.schemas.payloads import LoginIn, ProfileIn, ProviderIn, RegisterIn
from app.services.serializers import fail, ok, user_dict

router = APIRouter(prefix="/auth", tags=["移动端 · 账户"])

PROVIDER_NAMES = {"weixin": "微信用户", "alipay": "支付宝用户", "toutiao": "抖音用户"}


def _now() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M")


def _new_invite_code() -> str:
    suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=4))
    return f"SY{suffix}"


def _create_user(db: Session, *, nickname: str, phone: str = "", email: str = "", provider: str = "") -> User:
    user = User(
        id=f"u_{int(datetime.now().timestamp() * 1000)}",
        nickname=nickname,
        name=nickname,
        avatar="/static/img/avatar-default.jpg",
        phone=phone,
        email=email,
        provider=provider,
        level="Lv.1 拾野客",
        inviteCode=_new_invite_code(),
        bio="把日子过慢一点。",
        joinedAt=_now()[:10],
        lastActive=_now()[:10],
        themeWallet={},
        promotion={},
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def _find_by_account(db: Session, account: str) -> User | None:
    return (
        db.query(User)
        .filter(or_(User.phone == account, User.email == account, User.nickname == account))
        .first()
    )


def _auth_payload(user: User) -> dict:
    return {"token": create_token(str(user.pk), "user"), "profile": user_dict(user)}


@router.post("/register", summary="注册")
def register(payload: RegisterIn, db: Session = Depends(get_db)):
    if not payload.phone and not payload.email:
        return fail("请填写手机号或邮箱")
    if payload.phone and db.query(User).filter(User.phone == payload.phone).first():
        return fail("该手机号已注册")
    if payload.email and db.query(User).filter(User.email == payload.email).first():
        return fail("该邮箱已注册")

    nickname = payload.nickname or (f"山野客{payload.phone[-4:]}" if payload.phone else "山野来客")
    invite = (payload.inviteCode or "").strip().upper()
    if invite:
        referrer = db.query(User).filter(User.inviteCode == invite).first()
        if not referrer:
            return fail("邀请码不存在，请核对后重试")
    user = _create_user(db, nickname=nickname, phone=payload.phone, email=payload.email)
    user.passwordHash = hash_password(payload.password)
    if invite:
        user.invitedBy = invite
    db.commit()
    return ok(_auth_payload(user))


@router.post("/login", summary="手机号 / 邮箱登录")
def login(payload: LoginIn, db: Session = Depends(get_db)):
    account = payload.account.strip()
    user = _find_by_account(db, account)

    # 演示环境：首次输入手机号即视为注册，省去验证码流程
    if not user:
        if "@" not in account and len(account) < 6:
            return fail("账号不存在，请先注册")
        user = _create_user(
            db,
            nickname=(account.split("@")[0] if "@" in account else f"山野客{account[-4:]}"),
            phone="" if "@" in account else account,
            email=account if "@" in account else "",
        )

    if user.status != "active":
        return fail("该账号已被停用")

    if user.passwordHash:
        # 演示环境：移动端手机号登录使用固定验证码 1234（登录页已明示）
        demo_code_login = "@" not in account and payload.password == "1234"
        if not demo_code_login and not verify_password(payload.password, user.passwordHash):
            return fail("账号或密码不正确")
    else:
        user.passwordHash = hash_password(payload.password)

    user.lastActive = _now()[:10]
    db.commit()
    return ok(_auth_payload(user))


@router.post("/provider", summary="第三方登录（微信 / 支付宝 / 抖音）")
def login_with_provider(payload: ProviderIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.provider == payload.provider).first()
    if not user:
        user = _create_user(
            db,
            nickname=PROVIDER_NAMES.get(payload.provider, "山野来客"),
            provider=payload.provider,
        )
        user.level = "Lv.2 拾野客"
        db.commit()
        db.refresh(user)
    return ok(_auth_payload(user))


@router.get("/me", summary="当前用户信息")
def me(user: User = Depends(get_current_user)):
    return ok(user_dict(user))


@router.patch("/me", summary="更新个人资料")
def update_me(
    payload: ProfileIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = payload.model_dump(exclude_none=True)
    if data.get("phone") and db.query(User).filter(User.phone == data["phone"], User.pk != user.pk).first():
        return fail("该手机号已被其他账号使用")
    for key, value in data.items():
        setattr(user, key, value)
    if data.get("nickname"):
        user.name = data["nickname"]
    db.commit()
    db.refresh(user)
    return ok(user_dict(user))


@router.delete("/me", summary="注销账号")
def delete_me(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """删除会员账号，购物车 / 收藏 / 地址 / 钱包流水随外键级联清理。"""
    db.delete(user)
    db.commit()
    return ok(True)


@router.post("/logout", summary="退出登录")
def logout():
    return ok(True)
