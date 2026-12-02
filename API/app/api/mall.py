import random
import uuid
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.config import BASE_DIR
from app.core.deps import get_current_user, get_db, get_optional_user
from app.models import (
    Address,
    Cart,
    Category,
    Content,
    Coupon,
    Favorite,
    Goods,
    Notification,
    Order,
    OrderCoupon,
    OrderItem,
    OrderTimeline,
    PointLog,
    PromotionRecord,
    RefundRequest,
    Review,
    ReviewFollowUp,
    Setting,
    User,
    UserCoupon,
    WalletLog,
)
from app.schemas.payloads import (
    AddressIn,
    CartIn,
    CartPatchIn,
    ExchangeIn,
    OrderCreateIn,
    RechargeIn,
    RefundIn,
    ReviewCreateIn,
    ReviewFollowUpIn,
    WithdrawIn,
)
from app.services.coupons import restore_order_coupon
from app.services.notify import notify
from app.services.serializers import (
    address_dict,
    category_dict,
    content_dict,
    coupon_dict,
    fail,
    goods_dict,
    ok,
    order_dict,
    review_dict,
    setting_dict,
    user_dict,
    wallet_dict,
)

router = APIRouter(prefix="/mall", tags=["移动端 · 商城"])

ORDER_STATUS_MAP = {
    "unpaid": {"label": "待付款", "desc": "请在 30 分钟内完成支付"},
    "unshipped": {"label": "待发货", "desc": "商家正在为你打包"},
    "shipped": {"label": "待收货", "desc": "包裹正在路上"},
    "unrated": {"label": "待评价", "desc": "说说你的使用感受"},
    "refund": {"label": "退款中", "desc": "退款申请处理中"},
    "refunded": {"label": "已退款", "desc": "款项已退回"},
    "completed": {"label": "已完成", "desc": "感谢你的支持"},
    "cancelled": {"label": "已取消", "desc": "订单已关闭"},
}


PAY_METHODS = {"balance": "余额支付", "wechat": "微信支付", "alipay": "支付宝"}

# 评价晒图：单图上限 5MB，每件商品最多 3 张
UPLOAD_DIR = BASE_DIR / "data" / "uploads"
ALLOWED_IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
MAX_UPLOAD_SIZE = 5 * 1024 * 1024
MAX_REVIEW_IMAGES = 3

# 积分抵扣规则：订单满 100 元才能使用，单笔最多抵扣 20 积分
POINTS_MIN_ORDER = 100.0
POINTS_MAX_USED = 20


def _points_usable(total: float, points: int, ratio: float) -> tuple[int, float]:
    """返回 (可用积分, 可抵扣金额)。订单未满门槛时不可用。"""
    if total < POINTS_MIN_ORDER or ratio <= 0:
        return 0, 0.0
    used_points = min(int(points), POINTS_MAX_USED, int(total * ratio))
    if used_points <= 0:
        return 0, 0.0
    return used_points, round(min(used_points / ratio, total), 2)


def _now() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M")


def _goods(db: Session, theme: str, goods_id: str) -> Goods | None:
    return db.query(Goods).filter(Goods.theme == theme, Goods.id == goods_id).first()


def _review_stats(db: Session, theme: str, goods_id: str) -> tuple[float, int, int]:
    """返回 (平均评分, 已发布评价数, 好评率)，与真实评价保持同步。"""
    rows = (
        db.query(Review.rating)
        .filter(
            Review.theme == theme,
            Review.goodsId == goods_id,
            Review.status == "published",
        )
        .all()
    )
    total = len(rows)
    if not total:
        return 0.0, 0, 0
    average = round(sum(int(item[0] or 0) for item in rows) / total, 1)
    good = sum(1 for item in rows if int(item[0] or 0) >= 4)
    return average, total, round(good / total * 100)


def _promotion_rate(db: Session) -> float:
    """推广佣金比例，默认 5%，可由店铺设置 promotion.rate 覆盖。"""
    cfg = _settings(db).get("promotion") or {}
    try:
        rate = float(cfg.get("rate", 0.05))
    except (TypeError, ValueError):
        rate = 0.05
    return min(max(rate, 0.0), 0.5)


def _settings(db: Session) -> dict:
    return setting_dict(db.get(Setting, "main"))


def _points_ratio(db: Session) -> float:
    """多少积分抵扣 1 元，默认 10（即 10 积分 = ¥1）。"""
    cfg = _settings(db).get("points") or {}
    try:
        ratio = float(cfg.get("ratio", 10))
    except (TypeError, ValueError):
        ratio = 10.0
    return ratio if ratio > 0 else 10.0


def _theme_points(user: User, theme: str) -> int:
    wallet = (user.themeWallet or {}).get(theme) or {}
    return int(wallet.get("points", user.points or 0))


LEVEL_STEPS = [
    (10000, "Lv.6 山民"),
    (6000, "Lv.5 山民"),
    (3000, "Lv.4 山民"),
    (1500, "Lv.3 拾野客"),
    (500, "Lv.2 拾野客"),
    (0, "Lv.1 拾野客"),
]

FREE_SHIPPING_LEVEL = 4


def _level_number(level: str) -> int:
    try:
        return int((level or "").split("Lv.")[1].split()[0])
    except (IndexError, ValueError):
        return 1


def _level_for_growth(growth: int) -> str:
    for threshold, name in LEVEL_STEPS:
        if growth >= threshold:
            return name
    return "Lv.1 拾野客"


def _member_level(user: User) -> int:
    """取成长值与既有等级中的较高者，兼容演示数据里预设的等级。"""
    return max(_level_number(user.level), _level_number(_level_for_growth(int(user.growth or 0))))


def _address_snapshot(row: Address) -> dict:
    return {
        "receiver": row.receiver,
        "phone": row.phone,
        "region": row.region,
        "detail": row.detail,
        "tag": row.tag,
    }


def _today() -> str:
    return datetime.now().strftime("%Y-%m-%d")


def _coupon_expired(coupon: Coupon) -> bool:
    return bool(coupon.endAt) and coupon.endAt < _today()


def _usable_coupon(
    db: Session, user: User, theme: str, coupon_id: str
) -> tuple[UserCoupon, Coupon] | None:
    """仅返回本人已领取、未使用且未过期的优惠券。"""
    return (
        db.query(UserCoupon, Coupon)
        .join(Coupon, UserCoupon.couponPk == Coupon.pk)
        .filter(
            UserCoupon.userId == user.pk,
            UserCoupon.status == "unused",
            Coupon.theme == theme,
            Coupon.id == coupon_id,
        )
        .first()
    )


def _user_coupon_dict(user_coupon: UserCoupon, coupon: Coupon) -> dict:
    data = coupon_dict(coupon)
    use_status = user_coupon.status
    if use_status == "unused" and _coupon_expired(coupon):
        use_status = "expired"
    data.update(
        {
            "userCouponId": user_coupon.pk,
            "useStatus": use_status,
            "receivedAt": user_coupon.receivedAt,
            "usedAt": user_coupon.usedAt,
        }
    )
    return data


def _coupon_eligible_amount(
    db: Session, theme: str, coupon: Coupon, lines: list[tuple[str, float]]
) -> float:
    """返回优惠券可作用的金额。scope 形如“全场通用”或“器物 品类”。"""
    scope = (coupon.scope or "").strip()
    if not scope or "全场" in scope:
        return round(sum(amount for _, amount in lines), 2)
    name = scope.replace("品类", "").strip()
    category = (
        db.query(Category)
        .filter(Category.theme == theme, Category.name == name)
        .first()
    )
    if not category:
        return 0.0
    goods_ids = {goods_id for goods_id, _ in lines}
    rows = (
        db.query(Goods)
        .filter(Goods.theme == theme, Goods.id.in_(goods_ids))
        .all()
    )
    categories = {row.id: row.category for row in rows}
    return round(
        sum(amount for goods_id, amount in lines if categories.get(goods_id) == category.id),
        2,
    )


def _order_no() -> str:
    return f"SY{datetime.now().strftime('%Y%m%d%H%M%S')}{random.randint(100, 999)}"


@router.get("/home", summary="首页数据")
def home(theme: str = "shiye", db: Session = Depends(get_db)):
    payload = content_dict(db.get(Content, theme))
    rows = db.query(Goods).filter(Goods.theme == theme, Goods.status == "on").all()
    goods_map = {row.id: goods_dict(row, with_detail=False) for row in rows}
    spots = [goods_map[goods_id] for goods_id in (payload.get("featured") or []) if goods_id in goods_map]
    data = {**payload, "spots": spots, "goodsMap": goods_map}
    data.pop("updatedAt", None)
    return ok(data)


@router.get("/categories", summary="分类列表")
def categories(theme: str = "shiye", db: Session = Depends(get_db)):
    rows = (
        db.query(Category)
        .filter(Category.theme == theme, Category.status == "on")
        .order_by(Category.sort)
        .all()
    )
    cover = rows[0].image if rows else "/static/img/editorial.jpg"
    data = [{"id": "all", "name": "全部", "en": "ALL", "image": cover}]
    data += [category_dict(row) for row in rows]
    return ok(data)


@router.get("/goods", summary="商品列表")
def goods_list(
    theme: str = "shiye",
    keyword: str = "",
    category: str = "all",
    sort: str = "default",
    minPrice: float = 0,
    maxPrice: float = 0,
    services: str = "",
    db: Session = Depends(get_db),
):
    query = db.query(Goods).filter(Goods.theme == theme, Goods.status == "on")
    if category and category != "all":
        query = query.filter(Goods.category == category)
    if minPrice:
        query = query.filter(Goods.price >= minPrice)
    if maxPrice:
        query = query.filter(Goods.price <= maxPrice)
    if keyword:
        like = f"%{keyword}%"
        query = query.filter(
            or_(Goods.name.ilike(like), Goods.subtitle.ilike(like), Goods.en.ilike(like))
        )

    rows = query.all()
    flags = [item for item in services.split(",") if item]
    if "new" in flags:
        rows = [row for row in rows if "新品" in (row.tags or [])]
    if "stock" in flags:
        rows = [row for row in rows if row.stock > 0]

    if sort == "sales":
        rows.sort(key=lambda row: row.sold, reverse=True)
    elif sort == "priceAsc":
        rows.sort(key=lambda row: row.price)
    elif sort == "priceDesc":
        rows.sort(key=lambda row: row.price, reverse=True)
    elif sort == "new":
        rows.sort(key=lambda row: row.id, reverse=True)

    return ok([goods_dict(row, with_detail=False) for row in rows])


@router.get("/goods/{goods_id}", summary="商品详情")
def goods_detail(goods_id: str, theme: str = "shiye", db: Session = Depends(get_db)):
    row = _goods(db, theme, goods_id)
    if not row:
        return fail("商品不存在", 404)
    data = goods_dict(row)
    same = (
        db.query(Goods)
        .filter(
            Goods.theme == theme,
            Goods.status == "on",
            Goods.category == row.category,
            Goods.id != row.id,
        )
        .limit(4)
        .all()
    )
    data["recommends"] = [goods_dict(item, with_detail=False) for item in same]
    talents = content_dict(db.get(Content, theme)).get("talents") or []
    data["talent"] = next((item for item in talents if item.get("goodsId") == goods_id), None)
    rating, review_count, praise = _review_stats(db, theme, goods_id)
    data["rating"] = rating
    data["reviewCount"] = review_count
    data["praiseRate"] = praise
    row.views = int(row.views or 0) + 1
    db.commit()
    return ok(data)


@router.get("/goods/{goods_id}/comments", summary="商品评价")
def goods_comments(goods_id: str, theme: str = "shiye", db: Session = Depends(get_db)):
    rows = (
        db.query(Review)
        .filter(
            Review.theme == theme,
            Review.goodsId == goods_id,
            Review.status == "published",
        )
        .order_by(Review.date.desc())
        .all()
    )
    return ok([review_dict(row) for row in rows])


@router.get("/coupons", summary="可领取优惠券")
def coupons(
    theme: str = "shiye",
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    today = _today()
    rows = (
        db.query(Coupon)
        .filter(
            Coupon.theme == theme,
            Coupon.status == "active",
            or_(Coupon.endAt == "", Coupon.endAt >= today),
        )
        .order_by(Coupon.min)
        .all()
    )
    claimed: dict[int, int] = {}
    if user:
        pairs = (
            db.query(UserCoupon.couponPk)
            .join(Coupon, UserCoupon.couponPk == Coupon.pk)
            .filter(UserCoupon.userId == user.pk, Coupon.theme == theme)
            .all()
        )
        for (coupon_pk,) in pairs:
            claimed[coupon_pk] = claimed.get(coupon_pk, 0) + 1
    data = []
    for row in rows:
        count = claimed.get(row.pk, 0)
        item = coupon_dict(row)
        item["claimed"] = count
        item["canClaim"] = count < max(int(row.limitPerUser or 1), 1)
        item["started"] = not row.startAt or row.startAt <= today
        data.append(item)
    return ok(data)


@router.get("/coupons/mine", summary="我的优惠券")
def my_coupons(
    status: str = "all",
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pairs = (
        db.query(UserCoupon, Coupon)
        .join(Coupon, UserCoupon.couponPk == Coupon.pk)
        .filter(UserCoupon.userId == user.pk, Coupon.theme == theme)
        .order_by(UserCoupon.pk.desc())
        .all()
    )
    data = [_user_coupon_dict(user_coupon, coupon) for user_coupon, coupon in pairs]
    if status and status != "all":
        data = [item for item in data if item["useStatus"] == status]
    return ok(data)


@router.post("/coupons/{coupon_id}/claim", summary="领取优惠券")
def claim_coupon(
    coupon_id: str,
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    coupon = db.query(Coupon).filter(Coupon.theme == theme, Coupon.id == coupon_id).first()
    if not coupon:
        return fail("优惠券不存在", 404)
    if coupon.status != "active":
        return fail("该优惠券暂不可领取")
    if _coupon_expired(coupon):
        return fail("该优惠券已过期")
    if coupon.startAt and coupon.startAt > _today():
        return fail("该优惠券还未开始发放")

    limit = max(int(coupon.limitPerUser or 1), 1)
    quota = int(coupon.quota or 0)
    if quota > 0 and int(coupon.issued or 0) >= quota:
        return fail("该优惠券已领完")
    received = db.query(UserCoupon).filter(UserCoupon.userId == user.pk, UserCoupon.couponPk == coupon.pk).count()
    if received >= limit:
        return fail(f"每人限领 {limit} 张，你已领取")

    row = UserCoupon(
        userId=user.pk,
        couponPk=coupon.pk,
        status="unused",
        receivedAt=_now(),
    )
    coupon.issued = int(coupon.issued or 0) + 1
    db.add(row)
    notify(
        db,
        user.pk,
        theme,
        "coupon",
        "优惠券领取成功",
        f"「{coupon.title}」已放入我的优惠券，下单可用",
        "/pages/user/coupons",
    )
    db.commit()
    db.refresh(row)
    return ok(_user_coupon_dict(row, coupon))


@router.get("/order-status", summary="订单状态文案")
def order_status():
    return ok(ORDER_STATUS_MAP)


# ---------------------------------------------------------------- 收货地址

@router.get("/addresses", summary="收货地址列表")
def list_addresses(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Address)
        .filter(Address.userId == user.pk)
        .order_by(Address.isDefault.desc(), Address.pk.desc())
        .all()
    )
    return ok([address_dict(row) for row in rows])


@router.post("/addresses", summary="新增 / 保存收货地址")
def save_address(
    payload: AddressIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    fields = {
        "receiver": payload.receiver.strip(),
        "phone": payload.phone.strip(),
        "region": payload.region.strip(),
        "detail": payload.detail.strip(),
        "tag": payload.tag.strip() or "家",
    }
    if payload.id:
        row = (
            db.query(Address)
            .filter(Address.id == payload.id, Address.userId == user.pk)
            .first()
        )
        if not row:
            return fail("收货地址不存在", 404)
        for key, value in fields.items():
            setattr(row, key, value)
        row.isDefault = payload.isDefault
    else:
        has_default = (
            db.query(Address)
            .filter(Address.userId == user.pk, Address.isDefault.is_(True))
            .count()
            > 0
        )
        row = Address(
            id=f"a{int(datetime.now().timestamp() * 1000)}",
            userId=user.pk,
            createdAt=_now(),
            isDefault=payload.isDefault or not has_default,
            **fields,
        )
        db.add(row)

    if payload.isDefault:
        db.query(Address).filter(
            Address.userId == user.pk, Address.id != row.id
        ).update({"isDefault": False})
    elif not db.query(Address).filter(
        Address.userId == user.pk, Address.isDefault.is_(True)
    ).first():
        row.isDefault = True

    db.commit()
    db.refresh(row)
    return ok(address_dict(row))


@router.delete("/addresses/{address_id}", summary="删除收货地址")
def delete_address(
    address_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(Address)
        .filter(Address.id == address_id, Address.userId == user.pk)
        .first()
    )
    if not row:
        return fail("收货地址不存在", 404)
    was_default = bool(row.isDefault)
    db.delete(row)
    db.commit()
    if was_default:
        fallback = (
            db.query(Address)
            .filter(Address.userId == user.pk)
            .order_by(Address.pk.desc())
            .first()
        )
        if fallback:
            fallback.isDefault = True
            db.commit()
    return ok(True)


@router.post("/addresses/{address_id}/default", summary="设为默认地址")
def set_default_address(
    address_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(Address)
        .filter(Address.id == address_id, Address.userId == user.pk)
        .first()
    )
    if not row:
        return fail("收货地址不存在", 404)
    db.query(Address).filter(Address.userId == user.pk).update({"isDefault": False})
    row.isDefault = True
    db.commit()
    return ok(address_dict(row))


@router.get("/orders", summary="我的订单")
def my_orders(
    status: str = "all",
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Order).filter(Order.userId == user.pk, Order.theme == theme)
    if status and status != "all":
        query = query.filter(Order.status == status)
    rows = query.all()
    rows.sort(key=lambda row: row.createTime, reverse=True)
    return ok([order_dict(row) for row in rows])


@router.get("/orders/{order_id}", summary="订单详情")
def order_detail(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(Order).filter(Order.id == order_id, Order.userId == user.pk).first()
    if not row:
        return fail("订单不存在", 404)
    return ok(order_dict(row))


@router.post("/orders/preview", summary="结算预览")
def preview_order(
    payload: OrderCreateIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.items:
        return fail("请至少选择一件商品")

    theme = payload.theme or "shiye"
    items: list[dict] = []
    lines: list[tuple[str, float]] = []
    goods_amount = 0.0
    for row in payload.items:
        goods = _goods(db, theme, row.goodsId)
        if not goods:
            return fail(f"商品 {row.goodsId} 已下架")
        if goods.stock < row.qty:
            return fail(f"{goods.name} 库存不足")
        subtotal = round(float(goods.price) * row.qty, 2)
        items.append(
            {
                "goodsId": goods.id,
                "name": goods.name,
                "cover": goods.cover,
                "spec": row.spec or (goods.specs[0].name if goods.specs else ""),
                "price": float(goods.price),
                "qty": row.qty,
                "subtotal": subtotal,
            }
        )
        goods_amount += float(goods.price) * row.qty
        lines.append((goods.id, subtotal))

    shipping = _settings(db).get("shipping") or {}
    free_threshold = float(shipping.get("freeThreshold", 99))
    freight = 0.0 if goods_amount >= free_threshold else float(shipping.get("defaultFee", 12))
    member_free_shipping = _member_level(user) >= FREE_SHIPPING_LEVEL
    if member_free_shipping:
        freight = 0.0

    discount = 0.0
    coupon_valid = True
    coupon_message = ""
    if payload.couponId:
        pair = _usable_coupon(db, user, theme, payload.couponId)
        if not pair:
            coupon_valid = False
            coupon_message = "优惠券未领取或已使用"
        elif _coupon_expired(pair[1]):
            coupon_valid = False
            coupon_message = "优惠券已过期"
        else:
            eligible = _coupon_eligible_amount(db, theme, pair[1], lines)
            if eligible <= 0:
                coupon_valid = False
                coupon_message = f"该券仅限「{pair[1].scope}」使用"
            elif eligible < float(pair[1].min):
                coupon_valid = False
                coupon_message = "未达到优惠券使用门槛"
            else:
                discount = round(min(float(pair[1].amount), eligible), 2)

    total = round(max(goods_amount - discount + freight, 0), 2)
    ratio = _points_ratio(db)
    points = _theme_points(user, theme)
    wallet = (user.themeWallet or {}).get(theme) or {}
    balance = round(float(wallet.get("balance", user.balance or 0)), 2)
    usable_points, max_discount = _points_usable(total, points, ratio)

    return ok(
        {
            "items": items,
            "goodsAmount": round(goods_amount, 2),
            "freight": round(freight, 2),
            "discount": round(discount, 2),
            "total": total,
            "freeThreshold": free_threshold,
            "memberFreeShipping": member_free_shipping,
            "couponValid": coupon_valid,
            "couponMessage": coupon_message,
            "points": points,
            "pointsRatio": ratio,
            "usablePoints": usable_points,
            "maxPointsDiscount": max_discount,
            "pointsMinOrder": POINTS_MIN_ORDER,
            "pointsMaxUsed": POINTS_MAX_USED,
            "balance": balance,
        }
    )


@router.post("/orders", summary="提交订单")
def create_order(
    payload: OrderCreateIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.items:
        return fail("请至少选择一件商品")

    theme = payload.theme or "shiye"
    address: dict | None = None
    if payload.addressId:
        row = (
            db.query(Address)
            .filter(Address.id == payload.addressId, Address.userId == user.pk)
            .first()
        )
        if not row:
            return fail("请选择有效的收货地址")
        address = _address_snapshot(row)
    elif payload.address:
        address = payload.address
    else:
        row = (
            db.query(Address)
            .filter(Address.userId == user.pk, Address.isDefault.is_(True))
            .first()
        ) or db.query(Address).filter(Address.userId == user.pk).order_by(Address.pk.desc()).first()
        if row:
            address = _address_snapshot(row)
    if not address:
        return fail("请先添加收货地址")

    items: list[OrderItem] = []
    lines: list[tuple[str, float]] = []
    goods_amount = 0.0
    for row in payload.items:
        goods = _goods(db, theme, row.goodsId)
        if not goods:
            return fail(f"商品 {row.goodsId} 已下架")
        if goods.stock < row.qty:
            return fail(f"{goods.name} 库存不足")
        spec_name = row.spec or (goods.specs[0].name if goods.specs else "")
        subtotal = round(float(goods.price) * row.qty, 2)
        items.append(
            OrderItem(
                goodsId=goods.id,
                name=goods.name,
                cover=goods.cover,
                spec=spec_name,
                price=goods.price,
                qty=row.qty,
            )
        )
        goods_amount += float(goods.price) * row.qty
        lines.append((goods.id, subtotal))

    shipping = _settings(db).get("shipping") or {}
    free_threshold = float(shipping.get("freeThreshold", 99))
    freight = 0.0 if goods_amount >= free_threshold else float(shipping.get("defaultFee", 12))
    if _member_level(user) >= FREE_SHIPPING_LEVEL:
        freight = 0.0

    discount = 0.0
    used_coupon: tuple[UserCoupon, Coupon] | None = None
    if payload.couponId:
        used_coupon = _usable_coupon(db, user, theme, payload.couponId)
        if not used_coupon:
            return fail("优惠券未领取或已使用")
        coupon = used_coupon[1]
        if _coupon_expired(coupon):
            return fail("优惠券已过期")
        eligible = _coupon_eligible_amount(db, theme, coupon, lines)
        if eligible <= 0:
            return fail(f"该券仅限「{coupon.scope}」使用")
        if eligible < float(coupon.min):
            return fail("未达到优惠券使用门槛")
        discount = round(min(float(coupon.amount), eligible), 2)

    for row in payload.items:
        goods = _goods(db, theme, row.goodsId)
        goods.stock = max(goods.stock - row.qty, 0)
        goods.sold += row.qty

    total = max(goods_amount - discount + freight, 0)
    order = Order(
        id=f"o{int(datetime.now().timestamp() * 1000)}",
        no=_order_no(),
        theme=theme,
        userId=user.pk,
        status="unpaid",
        goodsAmount=round(goods_amount, 2),
        discount=round(discount, 2),
        freight=round(freight, 2),
        total=round(total, 2),
        payMethod="—",
        channel="微信小程序",
        createTime=_now(),
        address=address,
        express=None,
        remark=payload.remark,
        customer={
            "id": user.id,
            "name": user.nickname,
            "phone": user.phone,
            "level": user.level,
            "city": user.city,
        },
        source="app",
    )
    order.items = items
    order.timeline = [OrderTimeline(label="买家下单", time=order.createTime, done=True)]
    db.add(order)

    if used_coupon:
        user_coupon, coupon_row = used_coupon
        user_coupon.status = "used"
        user_coupon.usedAt = order.createTime
        coupon_row.used = int(coupon_row.used or 0) + 1
        db.flush()
        db.add(
            OrderCoupon(
                orderPk=order.pk,
                userCouponPk=user_coupon.pk,
                couponPk=coupon_row.pk,
                createdAt=order.createTime,
            )
        )

    # 下单后移除购物车里已结算的条目（仅匹配对应规格，避免误删同商品其他规格）
    for row in payload.items:
        db.query(Cart).filter(
            Cart.userId == user.pk,
            Cart.theme == theme,
            Cart.goodsId == row.goodsId,
            Cart.spec == row.spec,
        ).delete(synchronize_session=False)

    db.commit()
    db.refresh(order)
    return ok(order_dict(order))


@router.post("/orders/{order_id}/pay", summary="模拟支付")
def pay_order(
    order_id: str,
    usePoints: bool = False,
    payMethod: str = "balance",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id, Order.userId == user.pk).first()
    if not order:
        return fail("订单不存在", 404)
    if order.status != "unpaid":
        return fail("当前订单状态不可支付")

    if payMethod not in PAY_METHODS:
        payMethod = "balance"

    theme = order.theme or "shiye"
    total = round(float(order.total), 2)
    ratio = _points_ratio(db)

    wallet = dict((user.themeWallet or {}).get(theme) or {})
    balance = round(float(wallet.get("balance", user.balance or 0)), 2)
    points = _theme_points(user, theme)

    # 积分抵扣：满 100 元可用，单笔最多 20 积分
    used_points = 0
    points_discount = 0.0
    if usePoints:
        used_points, points_discount = _points_usable(total, points, ratio)
    pay_by_balance = round(total - points_discount, 2)

    if payMethod == "balance" and balance < pay_by_balance:
        return fail(f"钱包余额不足（当前 ¥{balance:.2f}），请先充值或更换支付方式")

    # 消费返积分按实际支付金额计算：优惠券与积分抵扣的部分都不计入
    earn_base = max(total - points_discount, 0)
    earn_points = int(earn_base)
    wallet["points"] = points - used_points + earn_points
    if payMethod == "balance":
        wallet["balance"] = round(balance - pay_by_balance, 2)
    else:
        wallet["balance"] = balance
    user.themeWallet = {**(user.themeWallet or {}), theme: wallet}

    # 成长值按实付金额累计，并据此提升会员等级
    user.growth = int(user.growth or 0) + int(pay_by_balance)
    growth_level = _level_for_growth(int(user.growth))
    if _level_number(growth_level) >= _level_number(user.level):
        user.level = growth_level

    now_str = _now()
    if used_points > 0:
        db.add(
            PointLog(
                userId=user.pk,
                theme=theme,
                id=f"p{int(datetime.now().timestamp() * 1000)}{user.pk}",
                type="expense",
                title=f"订单 {order.no} 积分抵扣",
                time=now_str,
                amount=-used_points,
            )
        )
    if earn_points > 0:
        db.add(
            PointLog(
                userId=user.pk,
                theme=theme,
                id=f"p{int(datetime.now().timestamp() * 1000)}{user.pk}e",
                type="income",
                title=f"订单 {order.no} 消费返积分",
                time=now_str,
                amount=earn_points,
            )
        )

    order.status = "unshipped"
    order.pointsDiscount = round(points_discount, 2)
    label = PAY_METHODS[payMethod]
    order.payMethod = f"积分 + {label}" if points_discount else label
    order.timeline.append(OrderTimeline(label="完成支付", time=_now(), done=True))
    notify(
        db,
        user.pk,
        theme,
        "order",
        "订单支付成功",
        f"订单 {order.no} 已支付，商家正在备货",
        f"/pages/user/order-detail?id={order.id}",
    )
    first_paid_order = int(user.ordersCount or 0) == 0
    user.spent = float(user.spent or 0) + float(order.total)
    user.ordersCount = int(user.ordersCount or 0) + 1

    # 邀请好友首单：为邀请人生成待结算佣金
    if first_paid_order and user.invitedBy:
        referrer = db.query(User).filter(User.inviteCode == user.invitedBy).first()
        if referrer and referrer.pk != user.pk:
            commission = round(pay_by_balance * _promotion_rate(db), 2)
            if commission > 0:
                db.add(
                    PromotionRecord(
                        userId=referrer.pk,
                        theme=theme,
                        id=f"pr{int(datetime.now().timestamp() * 1000)}{user.pk}",
                        name=user.nickname,
                        action="好友首单佣金",
                        time=now_str,
                        amount=commission,
                        status="pending",
                        orderId=order.id,
                    )
                )
                notify(
                    db,
                    referrer.pk,
                    theme,
                    "promotion",
                    "推广佣金待结算",
                    f"好友「{user.nickname}」完成首单，佣金 ¥{commission:.2f} 将在结算后到账",
                    "/pages/user/promotion",
                )
    if payMethod == "balance" and (pay_by_balance > 0 or points_discount > 0):
        note_parts = []
        if float(order.discount or 0) > 0:
            note_parts.append(f"优惠券 -¥{float(order.discount):.2f}")
        if points_discount > 0:
            note_parts.append(f"积分抵扣 -¥{points_discount:.2f}")
        db.add(
            WalletLog(
                userId=user.pk,
                theme=theme,
                id=f"w{int(datetime.now().timestamp() * 1000)}",
                type="expense",
                title=f"订单 {order.no}",
                note=" · ".join(note_parts),
                time=_now(),
                amount=-pay_by_balance,
            )
        )
    db.commit()
    return ok(order_dict(order))


@router.post("/orders/{order_id}/cancel", summary="取消订单")
def cancel_order(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id, Order.userId == user.pk).first()
    if not order:
        return fail("订单不存在", 404)
    if order.status not in {"unpaid"}:
        return fail("已支付订单请提交退款申请")

    for item in order.items:
        goods = _goods(db, order.theme, item.goodsId)
        if goods:
            goods.stock += item.qty
            goods.sold = max(goods.sold - item.qty, 0)

    order.status = "cancelled"
    order.timeline.append(OrderTimeline(label="订单已取消", time=_now(), done=True))
    restore_order_coupon(db, order)
    db.commit()
    return ok(order_dict(order))


@router.post("/orders/{order_id}/confirm", summary="确认收货")
def confirm_order(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id, Order.userId == user.pk).first()
    if not order:
        return fail("订单不存在", 404)
    if order.status != "shipped":
        return fail("当前订单状态不可确认收货")

    order.status = "unrated"
    order.timeline.append(OrderTimeline(label="确认收货", time=_now(), done=True))
    db.commit()
    return ok(order_dict(order))


@router.post("/orders/{order_id}/refund", summary="申请退款")
def refund_order(
    order_id: str,
    payload: RefundIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id, Order.userId == user.pk).first()
    if not order:
        return fail("订单不存在", 404)
    if order.status not in {"unshipped", "shipped", "unrated", "completed"}:
        return fail("当前订单状态不可退款")

    reason = (payload.reason or "不想要了").strip()[:64]
    description = (payload.description or "").strip()[:512]
    now = _now()

    record = order.refundRecord
    if record:
        record.reason = reason
        record.description = description
        record.status = "pending"
        record.prevStatus = order.status
        record.createTime = now
        record.handleTime = ""
        record.handleNote = ""
    else:
        db.add(
            RefundRequest(
                orderPk=order.pk,
                userId=user.pk,
                reason=reason,
                description=description,
                status="pending",
                prevStatus=order.status,
                createTime=now,
            )
        )

    order.status = "refund"
    order.refundReason = reason
    order.timeline.append(OrderTimeline(label="申请退款", time=now, done=True))
    db.commit()
    db.refresh(order)
    return ok(order_dict(order))


@router.post("/uploads", summary="上传评价图片")
async def upload_image(
    file: UploadFile = File(...), user: User = Depends(get_current_user)
):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        return fail("仅支持 jpg / jpeg / png / webp / gif 图片")
    raw = await file.read()
    if not raw:
        return fail("图片内容为空")
    if len(raw) > MAX_UPLOAD_SIZE:
        return fail("图片大小不能超过 5MB")
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:16]}{ext}"
    (UPLOAD_DIR / name).write_bytes(raw)
    return ok({"url": f"/uploads/{name}", "size": len(raw)})


@router.post("/orders/{order_id}/review", summary="评价订单")
def review_order(
    order_id: str,
    payload: ReviewCreateIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id, Order.userId == user.pk).first()
    if not order:
        return fail("订单不存在", 404)
    if order.status not in {"unrated", "completed"}:
        return fail("当前订单状态不可评价")
    if db.query(Review).filter(Review.id.like(f"{order.id}-%")).count():
        return fail("该订单已评价")

    per_item = {(item.goodsId, item.spec): item for item in payload.items}
    for index, item in enumerate(order.items):
        goods = _goods(db, order.theme, item.goodsId)
        entry = per_item.get((item.goodsId, item.spec))
        rating = entry.rating if entry else payload.rating
        content = ((entry.content if entry else payload.content) or "").strip()
        images = [url for url in (entry.images if entry else []) if url][:MAX_REVIEW_IMAGES]
        db.add(
            Review(
                id=f"{order.id}-{index}",
                theme=order.theme,
                goodsId=item.goodsId,
                goodsName=item.name,
                goodsCover=item.cover,
                category=goods.category if goods else "",
                userId=user.pk,
                user=user.nickname,
                level=user.level,
                rating=max(1, min(int(rating), 5)),
                spec=item.spec,
                content=content[:1024] or "很满意的一次购物",
                images=images,
                date=_now()[:10],
                likes=0,
                status="published",
            )
        )

    order.status = "completed"
    order.timeline.append(OrderTimeline(label="评价完成", time=_now(), done=True))
    db.commit()
    return ok(True)


@router.get("/orders/{order_id}/reviews", summary="订单下的评价")
def order_reviews(
    order_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id, Order.userId == user.pk).first()
    if not order:
        return fail("订单不存在", 404)
    rows = (
        db.query(Review)
        .filter(Review.id.like(f"{order.id}-%"))
        .order_by(Review.pk)
        .all()
    )
    return ok([review_dict(row) for row in rows])


@router.get("/reviews/{review_pk}", summary="评价详情")
def review_detail(
    review_pk: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(Review).filter(Review.pk == review_pk).first()
    if not row or row.userId != user.pk:
        return fail("评价不存在", 404)
    return ok(review_dict(row))


@router.post("/reviews/{review_pk}/follow-up", summary="追加评价")
def follow_up_review(
    review_pk: int,
    payload: ReviewFollowUpIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(Review).filter(Review.pk == review_pk).first()
    if not row:
        return fail("评价不存在", 404)
    if row.userId != user.pk:
        return fail("只能追加自己的评价", 403)
    if row.status != "published":
        return fail("该评价尚未发布，暂不可追评")
    if row.followUp:
        return fail("该评价已经追评过了")

    content = (payload.content or "").strip()[:1024]
    images = [url for url in payload.images if url][:MAX_REVIEW_IMAGES]
    if not content and not images:
        return fail("请填写追评内容或上传图片")

    now = _now()
    db.add(
        ReviewFollowUp(
            reviewPk=row.pk,
            userId=user.pk,
            content=content,
            images=images,
            date=now[:10],
            createdAt=now,
        )
    )
    db.commit()
    db.refresh(row)
    return ok(review_dict(row))


@router.get("/points", summary="积分流水与会员等级")
def points_overview(
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    growth = int(user.growth or 0)
    computed = _level_for_growth(growth)
    level = computed if _level_number(computed) >= _level_number(user.level) else user.level
    next_threshold = next(
        (threshold for threshold, _ in sorted(LEVEL_STEPS) if threshold > growth), None
    )
    rows = (
        db.query(PointLog)
        .filter(PointLog.userId == user.pk, PointLog.theme == theme)
        .order_by(PointLog.pk.desc())
        .limit(50)
        .all()
    )
    return ok(
        {
            "points": _theme_points(user, theme),
            "ratio": _points_ratio(db),
            "growth": growth,
            "level": level,
            "nextThreshold": next_threshold,
            "freeShipping": _member_level(user) >= FREE_SHIPPING_LEVEL,
            "history": [
                {
                    "id": row.pk,
                    "type": row.type,
                    "title": row.title,
                    "time": row.time,
                    "amount": row.amount,
                }
                for row in rows
            ],
        }
    )


@router.get("/notifications", summary="消息列表")
def notifications(
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Notification)
        .filter(Notification.userId == user.pk, Notification.theme == theme)
        .order_by(Notification.pk.desc())
        .limit(100)
        .all()
    )
    unread = (
        db.query(Notification)
        .filter(
            Notification.userId == user.pk,
            Notification.theme == theme,
            Notification.read.is_(False),
        )
        .count()
    )
    return ok(
        {
            "unread": unread,
            "items": [
                {
                    "id": row.pk,
                    "type": row.type,
                    "title": row.title,
                    "content": row.content,
                    "link": row.link,
                    "read": bool(row.read),
                    "time": row.time,
                }
                for row in rows
            ],
        }
    )


@router.post("/notifications/read-all", summary="全部标记已读")
def read_all_notifications(
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(Notification).filter(
        Notification.userId == user.pk,
        Notification.theme == theme,
        Notification.read.is_(False),
    ).update({"read": True})
    db.commit()
    return ok(True)


@router.post("/notifications/{notice_id}/read", summary="标记消息已读")
def read_notification(
    notice_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(Notification)
        .filter(Notification.pk == notice_id, Notification.userId == user.pk)
        .first()
    )
    if not row:
        return fail("消息不存在", 404)
    row.read = True
    db.commit()
    return ok(True)


@router.get("/wallet", summary="钱包")
def wallet(
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = wallet_dict(user, theme)
    today = _today()
    data["couponCount"] = (
        db.query(UserCoupon)
        .join(Coupon, UserCoupon.couponPk == Coupon.pk)
        .filter(
            UserCoupon.userId == user.pk,
            UserCoupon.status == "unused",
            Coupon.theme == theme,
            or_(Coupon.endAt == "", Coupon.endAt >= today),
        )
        .count()
    )
    rows = (
        db.query(WalletLog)
        .filter(WalletLog.userId == user.pk, WalletLog.theme == theme)
        .order_by(WalletLog.id.desc())
        .all()
    )
    data["transactions"] = [
        {
            "id": row.id,
            "type": row.type,
            "title": row.title,
            "note": row.note,
            "time": row.time,
            "amount": row.amount,
        }
        for row in rows
    ]
    data["pointsRatio"] = _points_ratio(db)
    return ok(data)


@router.post("/wallet/recharge", summary="余额充值（演示）")
def recharge_wallet(
    payload: RechargeIn,
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    amount = round(float(payload.amount), 2)
    wallet = dict((user.themeWallet or {}).get(theme) or {})
    wallet["balance"] = round(float(wallet.get("balance", user.balance or 0)) + amount, 2)
    user.themeWallet = {**(user.themeWallet or {}), theme: wallet}
    now = datetime.now()
    db.add(
        WalletLog(
            userId=user.pk,
            theme=theme,
            id=f"w{int(now.timestamp() * 1000)}",
            type="income",
            title="充值",
            time=now.strftime("%Y-%m-%d %H:%M"),
            amount=amount,
        )
    )
    db.commit()
    return ok(wallet_dict(user, theme))


@router.post("/wallet/withdraw", summary="余额提现（演示）")
def withdraw_wallet(
    payload: WithdrawIn,
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    amount = round(float(payload.amount), 2)
    wallet = dict((user.themeWallet or {}).get(theme) or {})
    balance = round(float(wallet.get("balance", user.balance or 0)), 2)
    if amount > balance:
        return fail(f"可提现余额不足（当前 ¥{balance:.2f}）")

    wallet["balance"] = round(balance - amount, 2)
    user.themeWallet = {**(user.themeWallet or {}), theme: wallet}
    now = datetime.now()
    db.add(
        WalletLog(
            userId=user.pk,
            theme=theme,
            id=f"w{int(now.timestamp() * 1000)}",
            type="expense",
            title="余额提现",
            note="提现至微信零钱（演示）",
            time=now.strftime("%Y-%m-%d %H:%M"),
            amount=-amount,
        )
    )
    db.commit()
    data = wallet_dict(user, theme)
    data["withdrawn"] = amount
    return ok(data)


@router.post("/wallet/exchange", summary="积分兑换余额")
def exchange_points(
    payload: ExchangeIn,
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ratio = _points_ratio(db)
    points = int(payload.points)
    current = _theme_points(user, theme)
    if points > current:
        return fail(f"积分不足（当前 {current} 积分）")

    amount = round(points / ratio, 2)
    if amount <= 0:
        return fail("兑换金额过小")

    wallet = dict((user.themeWallet or {}).get(theme) or {})
    wallet["points"] = current - points
    wallet["balance"] = round(float(wallet.get("balance", user.balance or 0)) + amount, 2)
    user.themeWallet = {**(user.themeWallet or {}), theme: wallet}

    now = datetime.now()
    db.add(
        WalletLog(
            userId=user.pk,
            theme=theme,
            id=f"w{int(now.timestamp() * 1000)}",
            type="income",
            title=f"积分兑换（{points} 积分）",
            time=now.strftime("%Y-%m-%d %H:%M"),
            amount=amount,
        )
    )
    db.add(
        PointLog(
            userId=user.pk,
            theme=theme,
            id=f"p{int(now.timestamp() * 1000)}{user.pk}",
            type="expense",
            title=f"积分兑换余额（{points} 积分）",
            time=now.strftime("%Y-%m-%d %H:%M"),
            amount=-points,
        )
    )
    db.commit()
    data = wallet_dict(user, theme)
    data["exchanged"] = amount
    return ok(data)


@router.get("/promotion", summary="推广中心")
def promotion(
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    info = (user.promotion or {}).get(theme) or {}
    rows = (
        db.query(PromotionRecord)
        .filter(PromotionRecord.userId == user.pk, PromotionRecord.theme == theme)
        .order_by(PromotionRecord.id)
        .all()
    )
    valid = [row for row in rows if (row.status or "settled") != "invalid"]
    month_prefix = datetime.now().strftime("%Y-%m")
    team = 0
    if user.inviteCode:
        team = (
            db.query(User)
            .filter(User.invitedBy == user.inviteCode, User.pk != user.pk)
            .count()
        )
    stats = {
        "team": team,
        "monthCommission": round(
            sum(float(row.amount or 0) for row in valid if (row.time or "").startswith(month_prefix)), 2
        ),
        "totalCommission": round(sum(float(row.amount or 0) for row in valid), 2),
        "pending": round(
            sum(float(row.amount or 0) for row in rows if row.status == "pending"), 2
        ),
    }
    return ok(
        {
            "inviteCode": user.inviteCode or info.get("inviteCode", ""),
            "level": info.get("level", user.level),
            "eyebrow": info.get("eyebrow", ""),
            "titleLines": info.get("titleLines", []),
            "stats": stats,
            "records": [
                {
                    "id": row.id,
                    "name": row.name,
                    "action": row.action,
                    "time": row.time,
                    "amount": row.amount,
                }
                for row in valid
            ],
            "steps": info.get("steps", []),
        }
    )


@router.get("/cart", summary="购物车")
def get_cart(
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Cart)
        .filter(Cart.userId == user.pk, Cart.theme == theme)
        .order_by(Cart.pk.desc())
        .all()
    )
    return ok(
        [
            {
                "goodsId": row.goodsId,
                "name": row.name,
                "cover": row.cover,
                "spec": row.spec,
                "price": row.price,
                "stock": row.stock,
                "qty": row.qty,
                "selected": row.selected,
            }
            for row in rows
        ]
    )


@router.post("/cart", summary="加入购物车")
def add_cart(
    payload: CartIn,
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    goods = _goods(db, theme, payload.goodsId)
    if not goods:
        return fail("商品不存在", 404)
    if goods.stock <= 0:
        return fail("商品库存不足")
    spec_name = payload.spec or (goods.specs[0].name if goods.specs else "")
    row = (
        db.query(Cart)
        .filter(
            Cart.userId == user.pk,
            Cart.theme == theme,
            Cart.goodsId == goods.id,
            Cart.spec == spec_name,
        )
        .first()
    )
    if row:
        row.qty = min(row.qty + payload.qty, max(goods.stock, 1))
        row.selected = True
    else:
        db.add(
            Cart(
                userId=user.pk,
                theme=theme,
                goodsId=goods.id,
                name=goods.name,
                cover=goods.cover,
                spec=spec_name,
                price=goods.price,
                stock=goods.stock,
                qty=min(payload.qty, max(goods.stock, 1)),
                selected=True,
                createdAt=_now(),
            )
        )
    db.commit()
    return ok(True)


@router.patch("/cart/{goods_id}", summary="修改购物车条目")
def update_cart(
    goods_id: str,
    payload: CartPatchIn,
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Cart)
        .filter(Cart.userId == user.pk, Cart.theme == theme, Cart.goodsId == goods_id)
        .all()
    )
    if not rows:
        return fail("购物车条目不存在", 404)
    for row in rows:
        if payload.qty is not None:
            row.qty = max(1, min(payload.qty, max(row.stock, 1)))
        if payload.selected is not None:
            row.selected = payload.selected
    db.commit()
    return ok(True)


@router.delete("/cart/{goods_id}", summary="删除购物车条目")
def remove_cart(
    goods_id: str,
    spec: str = "",
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Cart).filter(
        Cart.userId == user.pk, Cart.theme == theme, Cart.goodsId == goods_id
    )
    if spec:
        query = query.filter(Cart.spec == spec)
    query.delete()
    db.commit()
    return ok(True)


@router.delete("/cart", summary="清空购物车")
def clear_cart(
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(Cart).filter(Cart.userId == user.pk, Cart.theme == theme).delete()
    db.commit()
    return ok(True)


@router.get("/favorites", summary="我的收藏")
def favorites(
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Favorite)
        .filter(Favorite.userId == user.pk, Favorite.theme == theme)
        .order_by(Favorite.pk.desc())
        .all()
    )
    data = []
    for row in rows:
        goods = _goods(db, theme, row.goodsId)
        if goods:
            data.append(goods_dict(goods, with_detail=False))
    return ok(data)


@router.post("/favorites/{goods_id}", summary="收藏 / 取消收藏")
def toggle_favorite(
    goods_id: str,
    theme: str = "shiye",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(Favorite)
        .filter(
            Favorite.userId == user.pk,
            Favorite.theme == theme,
            Favorite.goodsId == goods_id,
        )
        .first()
    )
    if row:
        db.delete(row)
        db.commit()
        return ok({"favorited": False})
    db.add(Favorite(userId=user.pk, theme=theme, goodsId=goods_id, createdAt=_now()))
    db.commit()
    return ok({"favorited": True})


@router.get("/me", summary="同步当前用户资料")
def sync_me(user: User = Depends(get_current_user)):
    return ok(user_dict(user))
