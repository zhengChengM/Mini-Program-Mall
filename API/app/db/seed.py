"""首次启动时把两台前端既有 Mock 数据全量导入数据库。"""

import json
from datetime import datetime, timedelta
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import (
    AdminUser,
    Cart,
    Category,
    Content,
    Coupon,
    Goods,
    GoodsSpec,
    Order,
    OrderItem,
    OrderTimeline,
    PromotionRecord,
    Review,
    Setting,
    User,
    WalletLog,
)

SEED_FILE = Path(__file__).with_name("seed_data.json")
THEMES = ["shiye", "studio", "anime", "scifi", "minimal"]
DEMO_USER_ID = "u_10086"
ADMIN_PASSWORD = "shiye2026"
TIME_FMT = "%Y-%m-%d %H:%M"
AVATAR_TONES = ["#D9C9B2", "#C9D2C4", "#E0CFC0", "#D7CBB6", "#CFC6BB", "#D6D0C0"]

DEMO_ADDRESS = {
    "receiver": "山野来客",
    "phone": "138****1086",
    "region": "浙江 · 杭州",
    "detail": "西湖区 · 龙井路 18 号 云栖小院 3 幢",
}


def _now() -> str:
    return datetime.now().strftime(TIME_FMT)


def _parse(text: str) -> datetime:
    try:
        return datetime.strptime(text, TIME_FMT)
    except (TypeError, ValueError):
        return datetime.now()


def _fmt(value: datetime) -> str:
    return value.strftime(TIME_FMT)


def _timeline(status: str, create_time: str) -> list[dict]:
    """按订单状态回填物流轨迹，与小程序 mock 的展示习惯一致。"""
    base = _parse(create_time)
    rows = [{"label": "买家下单", "time": _fmt(base), "done": True}]
    if status == "unpaid":
        return rows
    rows.append({"label": "完成支付", "time": _fmt(base + timedelta(minutes=4)), "done": True})
    if status in {"unshipped"}:
        return rows
    rows.append({"label": "商家发货", "time": _fmt(base + timedelta(hours=10)), "done": True})
    if status == "shipped":
        return rows
    rows.append({"label": "确认收货", "time": _fmt(base + timedelta(hours=48)), "done": True})
    if status == "refund":
        rows.append({"label": "申请退款", "time": _fmt(base + timedelta(hours=60)), "done": True})
    return rows


def _goods(row: dict, theme: str) -> Goods:
    item = Goods(
        id=row["id"],
        theme=theme,
        name=row.get("name", ""),
        en=row.get("en", ""),
        subtitle=row.get("subtitle", ""),
        category=row.get("category", ""),
        price=float(row.get("price") or 0),
        originPrice=float(row.get("originPrice") or 0),
        sold=int(row.get("sold") or 0),
        rating=float(row.get("rating") or 5),
        reviewCount=int(row.get("reviewCount") or 0),
        stock=int(row.get("stock") or 0),
        tags=row.get("tags") or [],
        cover=row.get("cover", ""),
        images=row.get("images") or [],
        intro=row.get("intro") or [],
        params=row.get("params") or [],
        status=row.get("status", "on"),
        createdAt=row.get("createdAt", ""),
        sales30d=int(row.get("sales30d") or 0),
    )
    item.specs = [
        GoodsSpec(name=spec.get("name", ""), stock=int(spec.get("stock") or 0))
        for spec in row.get("specs") or []
    ]
    if not item.stock:
        item.stock = sum(spec.stock for spec in item.specs)
    return item


def _order(raw: dict, theme: str, source: str, user: User | None) -> Order:
    items = raw.get("items") or []
    goods_amount = float(
        raw.get("goodsAmount")
        or sum(float(i.get("price") or 0) * int(i.get("qty") or 1) for i in items)
    )
    freight = float(raw.get("freight") or 0)
    discount = float(raw.get("discount") or 0)
    total = float(raw.get("total") or max(goods_amount - discount + freight, 0))
    create_time = raw.get("createTime") or _now()

    order = Order(
        id=raw["id"],
        no=raw["no"],
        theme=theme,
        userId=user.pk if user else None,
        status=raw.get("status", "unpaid"),
        goodsAmount=goods_amount,
        discount=discount,
        freight=freight,
        total=total,
        payMethod=raw.get("payMethod") or ("—" if raw.get("status") == "unpaid" else "微信支付"),
        channel=raw.get("channel") or "微信小程序",
        createTime=create_time,
        address=raw.get("address") or DEMO_ADDRESS,
        express=raw.get("express"),
        remark=raw.get("remark", ""),
        refundReason=raw.get("refundReason", ""),
        customer=raw.get("customer")
        or {
            "id": DEMO_USER_ID,
            "name": "山野来客",
            "phone": "138****1086",
            "level": "Lv.2 拾野客",
            "city": "浙江 · 杭州",
        },
        source=source,
    )
    order.items = [
        OrderItem(
            goodsId=i.get("goodsId", ""),
            name=i.get("name", ""),
            cover=i.get("cover", ""),
            spec=i.get("spec", ""),
            price=float(i.get("price") or 0),
            qty=int(i.get("qty") or 1),
        )
        for i in items
    ]
    timeline = raw.get("timeline") or _timeline(order.status, create_time)
    order.timeline = [
        OrderTimeline(label=t.get("label", ""), time=t.get("time", ""), done=bool(t.get("done", True)))
        for t in timeline
    ]
    return order


def _seed_users(db: Session, seed: dict) -> tuple[dict[str, User], User]:
    members: dict[str, User] = {}
    for row in seed["admin"]["members"]:
        user = User(
            id=row["id"],
            nickname=row["name"],
            name=row["name"],
            avatar="/img/avatar-default.jpg",
            phone=row.get("phone", ""),
            level=row.get("level", ""),
            city=row.get("city", ""),
            tags=row.get("tags") or [],
            ordersCount=int(row.get("ordersCount") or 0),
            spent=float(row.get("spent") or 0),
            points=int(row.get("points") or 0),
            balance=round(float(row.get("spent") or 0) * 0.05, 2),
            inviteCode=f"SY{row['id'].upper()}",
            joinedAt=row.get("joinedAt", ""),
            lastActive=row.get("lastActive", ""),
            themeWallet={},
            promotion={},
        )
        members[row["id"]] = user
        db.add(user)

    demo = User(
        id=DEMO_USER_ID,
        nickname="山野来客",
        name="山野来客",
        avatar="/static/img/avatar-default.jpg",
        phone="13800001086",
        email="guest@shiye.cn",
        level="Lv.2 拾野客",
        gender="保密",
        bio="把日子过慢一点。",
        city="浙江 · 杭州",
        inviteCode="SHIYE8K2",
        joinedAt="2026-10-01",
        lastActive=_now()[:10],
        ordersCount=5,
        spent=0,
        points=0,
        balance=0,
        themeWallet={},
        promotion={},
    )
    db.add(demo)
    db.flush()
    return members, demo


def _seed_themes(db: Session, seed: dict, demo: User) -> None:
    used_order_nos: set[str] = set()
    for theme in THEMES:
        data = seed["themes"][theme]
        is_main = theme == "shiye"

        # 分类：主主题沿用后台版本（含排序与状态），其余主题过滤掉「全部」
        raw_categories = seed["admin"]["categories"] if is_main else data["categories"]
        for index, row in enumerate(raw_categories):
            if row.get("id") == "all":
                continue
            db.add(
                Category(
                    id=row["id"],
                    theme=theme,
                    name=row.get("name", ""),
                    en=row.get("en", ""),
                    image=row.get("image", ""),
                    desc=row.get("desc", ""),
                    sort=int(row.get("sort") or index + 1),
                    status=row.get("status", "on"),
                )
            )

        # 商品（演示库统一为在售，后台改下架后再同步影响商城）
        raw_goods = seed["admin"]["goods"] if is_main else data["goods"]
        for row in raw_goods:
            item = _goods(row, theme)
            item.status = "on"
            db.add(item)

        # 优惠券
        raw_coupons = seed["admin"]["coupons"] if is_main else data["coupons"]
        for index, row in enumerate(raw_coupons):
            db.add(
                Coupon(
                    id=row["id"],
                    theme=theme,
                    title=row.get("title", ""),
                    type=row.get("type", "amount"),
                    amount=float(row.get("amount") or 0),
                    min=float(row.get("min") or 0),
                    scope=row.get("scope", "全场通用"),
                    tag=row.get("tag", ""),
                    startAt=row.get("startAt", "2026-10-01"),
                    endAt=row.get("endAt") or row.get("expire") or "2026-12-31",
                    status=row.get("status", "active"),
                    issued=int(row.get("issued") or 1280 - index * 90),
                    used=int(row.get("used") or 864 - index * 60),
                    limitPerUser=int(row.get("limitPerUser") or 1),
                )
            )

        # 评价
        raw_reviews = seed["admin"]["reviews"] if is_main else data["comments"]
        goods_index = {g["id"]: g for g in raw_goods}
        for index, row in enumerate(raw_reviews):
            goods = goods_index.get(row.get("goodsId"), {})
            db.add(
                Review(
                    id=row["id"] if is_main else f"{theme}-{row['id']}",
                    theme=theme,
                    goodsId=row.get("goodsId", ""),
                    goodsName=row.get("goodsName") or goods.get("name", ""),
                    goodsCover=row.get("goodsCover") or goods.get("cover", ""),
                    category=row.get("category") or goods.get("category", ""),
                    userId=demo.pk if row.get("goodsId") == "g001" and index == 0 else None,
                    user=row.get("user", ""),
                    avatarTone=row.get("avatarTone") or AVATAR_TONES[index % len(AVATAR_TONES)],
                    level=row.get("level", ""),
                    rating=int(row.get("rating") or 5),
                    spec=row.get("spec", ""),
                    content=row.get("content", ""),
                    images=row.get("images") or [],
                    date=row.get("date", ""),
                    likes=int(row.get("likes") or 0),
                    status=row.get("status", "published"),
                    reply=row.get("reply", ""),
                )
            )

        # 订单：主主题用后台 44 条，各主题再追加移动端 5 条给演示用户
        if is_main:
            for row in seed["admin"]["orders"]:
                customer_id = (row.get("customer") or {}).get("id")
                owner = _find_member(db, customer_id)
                db.add(_order(row, theme, "admin", owner))
                used_order_nos.add(row["no"])
        for row in data["orders"]:
            item = dict(row)
            item["id"] = f"{theme}-{row['id']}"
            if item["no"] in used_order_nos:
                item["no"] = f"{row['no']}-{theme.upper()}"
            used_order_nos.add(item["no"])
            db.add(_order(item, theme, "app", demo))

        # 首页内容
        payload = seed["admin"]["content"] if is_main else data["homeData"]
        db.add(Content(theme=theme, payload=payload, updatedAt=payload.get("updatedAt", _now())))

        # 钱包与推广（演示用户）
        wallet = data["wallet"]
        promo = data["promotion"]
        demo.themeWallet = {
            **(demo.themeWallet or {}),
            theme: {
                "balance": wallet["balance"],
                "points": wallet["points"],
                "couponCount": wallet["couponCount"],
            },
        }
        demo.promotion = {
            **(demo.promotion or {}),
            theme: {
                "inviteCode": promo.get("inviteCode", demo.inviteCode),
                "level": promo.get("level", demo.level),
                "eyebrow": promo.get("eyebrow", ""),
                "titleLines": promo.get("titleLines", []),
                "stats": promo.get("stats", {}),
                "steps": promo.get("steps", []),
            },
        }
        for trx in wallet.get("transactions") or []:
            db.add(
                WalletLog(
                    userId=demo.pk,
                    theme=theme,
                    id=trx["id"],
                    type=trx.get("type", "income"),
                    title=trx.get("title", ""),
                    time=trx.get("time", ""),
                    amount=float(trx.get("amount") or 0),
                )
            )
        for record in promo.get("records") or []:
            db.add(
                PromotionRecord(
                    userId=demo.pk,
                    theme=theme,
                    id=record["id"],
                    name=record.get("name", ""),
                    action=record.get("action", ""),
                    time=record.get("time", ""),
                    amount=float(record.get("amount") or 0),
                    status="settled",
                )
            )


_MEMBER_CACHE: dict[str, User] = {}


def _find_member(db: Session, member_id: str | None) -> User | None:
    if not member_id:
        return None
    if member_id in _MEMBER_CACHE:
        return _MEMBER_CACHE[member_id]
    user = db.query(User).filter(User.id == member_id).first()
    if user:
        _MEMBER_CACHE[member_id] = user
    return user


def _seed_admins(db: Session, seed: dict) -> None:
    settings = seed["admin"]["settings"]
    for row in settings.get("accounts") or []:
        db.add(
            AdminUser(
                id=row["id"],
                name=row.get("name", ""),
                account=row["account"],
                passwordHash=hash_password(ADMIN_PASSWORD),
                role=row.get("role", "运营"),
                avatar="/img/avatar-default.jpg",
                status=row.get("status", "active"),
                lastLogin=row.get("lastLogin", ""),
            )
        )
    db.add(
        Setting(
            key="main",
            payload={
                "store": settings.get("store", {}),
                "shipping": settings.get("shipping", {}),
                "notice": settings.get("notice", {}),
            },
            updatedAt=_now(),
        )
    )


def _seed_carts(db: Session, demo: User) -> None:
    seeds = [("g001", "燕麦白 · 一壶两杯", 1), ("g003", "白桦林 · 180g", 1), ("g014", "罐装 · 50g", 2)]
    for goods_id, spec, qty in seeds:
        goods = db.query(Goods).filter(Goods.theme == "shiye", Goods.id == goods_id).first()
        if not goods:
            continue
        db.add(
            Cart(
                userId=demo.pk,
                theme="shiye",
                goodsId=goods.id,
                name=goods.name,
                cover=goods.cover,
                spec=spec,
                price=goods.price,
                stock=goods.stock,
                qty=qty,
                selected=True,
                createdAt=_now(),
            )
        )


def seed_database(db: Session, force: bool = False) -> bool:
    """导入演示数据；库里已有用户时直接跳过。"""
    if not force and db.query(User).count() > 0:
        return False

    seed = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    _MEMBER_CACHE.clear()

    members, demo = _seed_users(db, seed)
    db.flush()
    _seed_themes(db, seed, demo)
    _seed_admins(db, seed)
    db.flush()
    _seed_carts(db, demo)
    db.commit()
    return True
