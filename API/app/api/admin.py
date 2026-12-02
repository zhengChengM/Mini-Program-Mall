from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_admin, get_db
from app.core.security import create_token, hash_password, verify_password
from app.db.seed import seed_database
from app.db.session import Base, engine
from app.models import (
    Address,
    AdminUser,
    AuditLog,
    Cart,
    Category,
    Content,
    Coupon,
    Goods,
    GoodsSpec,
    Order,
    OrderCoupon,
    OrderTimeline,
    PointLog,
    PromotionRecord,
    Review,
    Setting,
    User,
    UserCoupon,
    WalletLog,
)
from app.schemas.payloads import AdminLoginIn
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
)

router = APIRouter(prefix="/admin", tags=["PC 后台"])

CHART_COLORS = ["#1f3a2e", "#2c5344", "#b65c3f", "#c7a469", "#8c8a7f", "#d9cbb4"]
DEFAULT_THEME = "shiye"


def _now() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M")


def _today() -> str:
    return datetime.now().strftime("%Y-%m-%d")


def _day(offset: int = 0) -> str:
    return (datetime.now() + timedelta(days=offset)).strftime("%Y-%m-%d")


def _theme(theme: str | None) -> str:
    return theme or DEFAULT_THEME


def _pct(current: float, prev: float) -> float:
    if not prev:
        return 100.0 if current else 0.0
    return round((current - prev) / prev * 100, 1)


# ---------------------------------------------------------------- 账号

@router.post("/auth/login", summary="后台登录")
def admin_login(payload: AdminLoginIn, db: Session = Depends(get_db)):
    account = payload.account.strip()
    admin = db.query(AdminUser).filter(AdminUser.account == account).first()
    if not admin or not verify_password(payload.password, admin.passwordHash):
        return fail("账号或密码不正确，可使用 admin / shiye2026")
    if admin.status != "active":
        return fail("该账号已停用，请联系超级管理员")
    admin.lastLogin = _now()
    db.commit()
    return ok(
        {
            "token": create_token(str(admin.pk), "admin"),
            "user": {
                "name": admin.name,
                "account": admin.account,
                "role": admin.role,
                "avatar": admin.avatar,
            },
        }
    )


@router.get("/auth/me", summary="当前后台账号")
def admin_me(admin: AdminUser = Depends(get_current_admin)):
    return ok(
        {
            "id": admin.id,
            "name": admin.name,
            "account": admin.account,
            "role": admin.role,
            "avatar": admin.avatar,
            "lastLogin": admin.lastLogin,
        }
    )


# ---------------------------------------------------------------- 初始化数据

@router.get("/bootstrap", summary="后台初始化数据（一次拉全量）")
def bootstrap(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(theme)
    goods = db.query(Goods).filter(Goods.theme == theme).all()
    goods.sort(key=lambda row: row.createdAt, reverse=True)
    categories = db.query(Category).filter(Category.theme == theme).order_by(Category.sort).all()
    orders = db.query(Order).filter(Order.theme == theme).all()
    orders.sort(key=lambda row: row.createTime, reverse=True)
    members = db.query(User).filter(User.id != "u_10086").all()
    members.sort(key=lambda row: row.spent, reverse=True)
    coupons = db.query(Coupon).filter(Coupon.theme == theme).all()
    reviews = db.query(Review).filter(Review.theme == theme).all()
    reviews.sort(key=lambda row: row.date, reverse=True)

    settings = setting_dict(db.get(Setting, "main"))
    accounts = db.query(AdminUser).all()
    settings["accounts"] = [
        {
            "id": row.id,
            "name": row.name,
            "account": row.account,
            "role": row.role,
            "lastLogin": row.lastLogin,
            "status": row.status,
        }
        for row in accounts
    ]

    return ok(
        {
            "goods": [goods_dict(row) for row in goods],
            "categories": [category_dict(row) for row in categories],
            "orders": [order_dict(row) for row in orders],
            "members": [user_dict(row, theme) for row in members],
            "coupons": [coupon_dict(row) for row in coupons],
            "reviews": [review_dict(row) for row in reviews],
            "content": content_dict(db.get(Content, theme)),
            "settings": settings,
            "demoDay": _today(),
        }
    )


@router.get("/dashboard", summary="经营概览")
def dashboard(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(theme)
    orders = db.query(Order).filter(Order.theme == theme).all()
    goods = db.query(Goods).filter(Goods.theme == theme).all()
    categories = db.query(Category).filter(Category.theme == theme).order_by(Category.sort).all()
    members = db.query(User).all()
    reviews = db.query(Review).filter(Review.theme == theme).all()
    settings = setting_dict(db.get(Setting, "main"))

    def is_paid(order: Order) -> bool:
        return order.status not in {"unpaid", "refunded"}

    def revenue(rows: list[Order]) -> float:
        return round(sum(float(row.total or 0) for row in rows if is_paid(row)), 2)

    today, yesterday = _today(), _day(-1)
    today_orders = [row for row in orders if row.createTime[:10] == today]
    prev_orders = [row for row in orders if row.createTime[:10] == yesterday]
    paid_today = [row for row in today_orders if is_paid(row)]
    paid_prev = [row for row in prev_orders if is_paid(row)]
    new_members = [row for row in members if row.joinedAt == today]
    prev_members = [row for row in members if row.joinedAt == yesterday]

    revenue_today = revenue(today_orders)
    revenue_prev = revenue(prev_orders)
    avg_today = round(revenue_today / len(paid_today), 2) if paid_today else 0
    avg_prev = round(revenue_prev / len(paid_prev), 2) if paid_prev else 0

    series = []
    for offset in range(13, -1, -1):
        key = _day(-offset)
        day_orders = [row for row in orders if row.createTime[:10] == key]
        series.append(
            {
                "date": key,
                "label": key[5:].replace("-", "/"),
                "revenue": revenue(day_orders),
                "orders": len(day_orders),
            }
        )

    limit = _day(-30)
    tallies: dict[str, float] = {}
    for order in orders:
        if not is_paid(order) or order.createTime[:10] < limit:
            continue
        for item in order.items:
            goods_row = next((row for row in goods if row.id == item.goodsId), None)
            if not goods_row:
                continue
            tallies[goods_row.category] = tallies.get(goods_row.category, 0) + float(item.price) * item.qty
    total_amount = sum(tallies.values()) or 1
    share = [
        {
            "key": category.id,
            "name": category.name,
            "value": round(tallies.get(category.id, 0), 2),
            "color": CHART_COLORS[index % len(CHART_COLORS)],
        }
        for index, category in enumerate(categories)
        if tallies.get(category.id)
    ]
    for item in share:
        item["pct"] = round(item["value"] / total_amount * 100, 1)
    share.sort(key=lambda item: item["value"], reverse=True)

    low_stock = float((settings.get("notice") or {}).get("lowStockValue", 60))
    return ok(
        {
            "metrics": {
                "revenue": revenue_today,
                "orders": len(today_orders),
                "paidCount": len(paid_today),
                "avg": avg_today,
                "newMembers": len(new_members),
                "revenuePct": _pct(revenue_today, revenue_prev),
                "ordersPct": _pct(len(today_orders), len(prev_orders)),
                "avgPct": _pct(avg_today, avg_prev),
                "membersPct": _pct(len(new_members), len(prev_members)),
            },
            "salesSeries": series,
            "categoryShare": share,
            "topGoods": [
                goods_dict(row, with_detail=False)
                for row in sorted(goods, key=lambda row: row.sold, reverse=True)[:5]
            ],
            "recentOrders": [
                order_dict(row)
                for row in sorted(orders, key=lambda row: row.createTime, reverse=True)[:7]
            ],
            "pending": {
                "ship": len([row for row in orders if row.status == "unshipped"]),
                "refund": len([row for row in orders if row.status == "refund"]),
                "review": len([row for row in reviews if row.status == "pending"]),
                "lowStock": len([row for row in goods if row.status == "on" and row.stock <= low_stock]),
                "onSale": len([row for row in goods if row.status == "on"]),
            },
        }
    )


# ---------------------------------------------------------------- 商品

@router.get("/goods", summary="商品列表")
def goods_list(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    rows = db.query(Goods).filter(Goods.theme == _theme(theme)).all()
    return ok([goods_dict(row) for row in rows])


@router.post("/goods", summary="新增 / 保存商品")
def save_goods(payload: dict, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(payload.get("theme") or theme)
    goods_id = payload.get("id")
    row = db.query(Goods).filter(Goods.theme == theme, Goods.id == goods_id).first() if goods_id else None
    specs = payload.get("specs") or []
    stock = sum(int(spec.get("stock") or 0) for spec in specs)

    if row is None:
        row = Goods(id=goods_id or f"g{int(datetime.now().timestamp() * 1000) % 1000000}", theme=theme)
        row.createdAt = _today()
        row.sales30d = 0
        db.add(row)

    fields = [
        "name", "en", "subtitle", "category", "tags", "cover", "images",
        "intro", "params", "status", "createdAt", "sales30d",
    ]
    for key in fields:
        if key in payload and payload[key] is not None:
            setattr(row, key, payload[key])
    for key in ["price", "originPrice", "sold", "rating", "reviewCount"]:
        if key in payload and payload[key] is not None:
            setattr(row, key, payload[key])

    if specs:
        row.specs = [
            GoodsSpec(name=spec.get("name", ""), stock=int(spec.get("stock") or 0))
            for spec in specs
        ]
    row.stock = stock if specs else int(row.stock or 0)

    db.commit()
    db.refresh(row)
    return ok(goods_dict(row))


@router.post("/goods/status", summary="批量上下架")
def set_goods_status(payload: dict, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    ids = payload.get("ids") or []
    status = payload.get("status", "on")
    rows = db.query(Goods).filter(Goods.theme == _theme(payload.get("theme") or theme), Goods.id.in_(ids)).all()
    for row in rows:
        row.status = status
    db.commit()
    return ok(len(rows))


@router.delete("/goods", summary="批量删除商品")
def remove_goods(ids: str, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    goods_ids = [item for item in ids.split(",") if item]
    rows = db.query(Goods).filter(Goods.theme == _theme(theme), Goods.id.in_(goods_ids)).all()
    for row in rows:
        db.delete(row)
    db.commit()
    return ok(len(rows))


# ---------------------------------------------------------------- 分类

@router.get("/categories", summary="分类列表")
def category_list(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    rows = db.query(Category).filter(Category.theme == _theme(theme)).order_by(Category.sort).all()
    return ok([category_dict(row) for row in rows])


@router.post("/categories", summary="新增 / 保存分类")
def save_category(payload: dict, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(payload.get("theme") or theme)
    category_id = payload.get("id")
    row = db.query(Category).filter(Category.theme == theme, Category.id == category_id).first() if category_id else None
    if row is None:
        count = db.query(Category).filter(Category.theme == theme).count()
        row = Category(
            id=category_id or f"cat{int(datetime.now().timestamp() * 1000) % 100000}",
            theme=theme,
            sort=count + 1,
        )
        db.add(row)
    for key in ["name", "en", "image", "desc", "status"]:
        if key in payload and payload[key] is not None:
            setattr(row, key, payload[key])
    if payload.get("sort") is not None:
        row.sort = int(payload["sort"])
    db.commit()
    db.refresh(row)
    return ok(category_dict(row))


@router.delete("/categories/{category_id}", summary="删除分类")
def remove_category(
    category_id: str,
    theme: str = DEFAULT_THEME,
    db: Session = Depends(get_db),
):
    theme = _theme(theme)
    if db.query(Goods).filter(Goods.theme == theme, Goods.category == category_id).first():
        return fail("该分类下仍有商品，暂不可删除")
    row = db.query(Category).filter(Category.theme == theme, Category.id == category_id).first()
    if row:
        db.delete(row)
        db.commit()
    return ok(True)


@router.post("/categories/{category_id}/move", summary="分类排序")
def move_category(
    category_id: str,
    direction: str = "up",
    theme: str = DEFAULT_THEME,
    db: Session = Depends(get_db),
):
    rows = db.query(Category).filter(Category.theme == _theme(theme)).order_by(Category.sort).all()
    index = next((i for i, row in enumerate(rows) if row.id == category_id), -1)
    target = index + (-1 if direction == "up" else 1)
    if index < 0 or target < 0 or target >= len(rows):
        return ok(False)
    rows[index].sort, rows[target].sort = rows[target].sort, rows[index].sort
    db.commit()
    return ok(True)


# ---------------------------------------------------------------- 订单

@router.get("/orders", summary="订单列表")
def order_list(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    rows = db.query(Order).filter(Order.theme == _theme(theme)).all()
    rows.sort(key=lambda row: row.createTime, reverse=True)
    return ok([order_dict(row) for row in rows])


@router.get("/orders/{order_id}", summary="订单详情")
def order_detail(order_id: str, db: Session = Depends(get_db)):
    row = db.query(Order).filter(Order.id == order_id).first()
    if not row:
        return fail("订单不存在", 404)
    return ok(order_dict(row))


@router.post("/orders/{order_id}/ship", summary="订单发货")
def ship_order(order_id: str, payload: dict, db: Session = Depends(get_db)):
    row = db.query(Order).filter(Order.id == order_id).first()
    if not row:
        return fail("订单不存在", 404)
    if row.status not in {"unshipped", "unpaid"}:
        return fail("当前订单状态不可发货")
    row.status = "shipped"
    now = _now()
    note = str(payload.get("note", "") or "").strip()[:255]
    row.express = {
        "company": payload.get("company", ""),
        "no": payload.get("no", ""),
        "time": now,
        "note": note,
        "nodes": [
            {
                "time": now,
                "text": note or "商家已发货，包裹交由快递揽收",
            }
        ],
    }
    row.timeline.append(OrderTimeline(label="商家发货", time=now, done=True))
    notify(
        db,
        row.userId,
        row.theme,
        "logistics",
        "订单已发货",
        f"订单 {row.no} 已由 {row.express['company']} 发出，运单号 {row.express['no']}",
        f"/pages/user/order-detail?id={row.id}",
    )
    db.commit()
    return ok(order_dict(row))


@router.post("/orders/{order_id}/express/nodes", summary="追加物流节点")
def append_express_node(order_id: str, payload: dict, db: Session = Depends(get_db)):
    row = db.query(Order).filter(Order.id == order_id).first()
    if not row:
        return fail("订单不存在", 404)
    if not row.express:
        return fail("订单还未发货")
    text = str(payload.get("text", "") or "").strip()[:120]
    if not text:
        return fail("请填写物流进展")
    now = _now()
    nodes = list((row.express or {}).get("nodes") or [])
    nodes.insert(0, {"time": now, "text": text})
    row.express = {**(row.express or {}), "nodes": nodes}
    row.timeline.append(OrderTimeline(label="物流更新", time=now, done=True))
    db.commit()
    return ok(order_dict(row))


@router.post("/orders/{order_id}/refund/approve", summary="同意退款")
def approve_refund(order_id: str, db: Session = Depends(get_db)):
    row = db.query(Order).filter(Order.id == order_id).first()
    if not row:
        return fail("订单不存在", 404)
    if row.status != "refund":
        return fail("该订单没有待处理的退款")
    row.status = "refunded"
    now = _now()
    for item in row.items:
        goods = (
            db.query(Goods)
            .filter(Goods.theme == row.theme, Goods.id == item.goodsId)
            .first()
        )
        if goods:
            goods.stock += item.qty
            goods.sold = max(int(goods.sold or 0) - item.qty, 0)
    if row.refundRecord:
        row.refundRecord.status = "approved"
        row.refundRecord.handleTime = now
    row.timeline.append(OrderTimeline(label="退款完成", time=now, done=True))
    paid_amount = round(
        max(float(row.total or 0) - float(row.pointsDiscount or 0), 0), 2
    )
    notify(
        db,
        row.userId,
        row.theme,
        "refund",
        "退款已完成",
        f"订单 {row.no} 已退款 ¥{paid_amount:.2f}，款项已退回账户余额",
        f"/pages/user/order-detail?id={row.id}",
    )
    if row.userId:
        user = db.get(User, row.userId)
        if user:
            theme = row.theme or DEFAULT_THEME
            wallet = dict((user.themeWallet or {}).get(theme) or {})
            base = float(wallet.get("balance", user.balance or 0))
            amount = round(
                max(float(row.total or 0) - float(row.pointsDiscount or 0), 0), 2
            )
            wallet["balance"] = round(base + amount, 2)
            if float(row.pointsDiscount or 0) > 0:
                points_cfg = setting_dict(db.get(Setting, "main")).get("points") or {}
                try:
                    ratio = float(points_cfg.get("ratio", 10)) or 10.0
                except (TypeError, ValueError):
                    ratio = 10.0
                used_points = int(round(float(row.pointsDiscount) * ratio))
                wallet["points"] = int(wallet.get("points", user.points or 0)) + used_points
                if used_points > 0:
                    db.add(
                        PointLog(
                            userId=user.pk,
                            theme=theme,
                            id=f"p{int(datetime.now().timestamp() * 1000)}{user.pk}r",
                            type="income",
                            title=f"订单 {row.no} 退款返还积分",
                            time=now,
                            amount=used_points,
                        )
                    )
            user.themeWallet = {**(user.themeWallet or {}), theme: wallet}
            db.add(
                WalletLog(
                    userId=user.pk,
                    theme=theme,
                    id=f"w{int(datetime.now().timestamp() * 1000)}",
                    type="income",
                    title=f"订单 {row.no} 退款",
                    note="退款金额为实付金额",
                    time=now,
                    amount=amount,
                )
            )

            # 回收本单产生的积分、成长值、消费额与订单数，避免退款后保留收益
            earned_points = int(
                max(float(row.total or 0) - float(row.pointsDiscount or 0), 0)
            )
            current_points = int(wallet.get("points", user.points or 0))
            clawed = min(earned_points, current_points)
            if clawed > 0:
                wallet["points"] = current_points - clawed
                db.add(
                    PointLog(
                        userId=user.pk,
                        theme=theme,
                        id=f"p{int(datetime.now().timestamp() * 1000)}{user.pk}c",
                        type="expense",
                        title=f"订单 {row.no} 退款回收消费积分",
                        time=now,
                        amount=-clawed,
                    )
                )
                user.themeWallet = {**(user.themeWallet or {}), theme: wallet}
            user.spent = round(max(float(user.spent or 0) - float(row.total or 0), 0), 2)
            user.ordersCount = max(int(user.ordersCount or 0) - 1, 0)
            user.growth = max(int(user.growth or 0) - int(paid_amount), 0)
    restore_order_coupon(db, row)
    # 已退款订单对应的待结算推广佣金作废
    db.query(PromotionRecord).filter(
        PromotionRecord.orderId == row.id,
        PromotionRecord.status == "pending",
    ).update({"status": "invalid"})
    db.commit()
    return ok(order_dict(row))


@router.post("/orders/{order_id}/refund/reject", summary="驳回退款")
def reject_refund(order_id: str, db: Session = Depends(get_db)):
    row = db.query(Order).filter(Order.id == order_id).first()
    if not row:
        return fail("订单不存在", 404)
    record = row.refundRecord
    now = _now()
    row.status = (record.prevStatus if record and record.prevStatus else "") or "completed"
    if record:
        record.status = "rejected"
        record.handleTime = now
        record.handleNote = "商家已驳回退款申请"
    row.timeline.append(OrderTimeline(label="退款申请已驳回", time=now, done=True))
    notify(
        db,
        row.userId,
        row.theme,
        "refund",
        "退款申请已驳回",
        f"订单 {row.no} 的退款申请未通过，如有疑问可联系客服",
        f"/pages/user/order-detail?id={row.id}",
    )
    db.commit()
    return ok(order_dict(row))


# ---------------------------------------------------------------- 会员

@router.get("/members", summary="会员列表")
def member_list(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    rows = db.query(User).filter(User.id != "u_10086").all()
    rows.sort(key=lambda row: float(row.spent or 0), reverse=True)
    return ok([user_dict(row, _theme(theme)) for row in rows])


@router.get("/members/{member_id}", summary="会员详情")
def member_detail(member_id: str, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    row = db.query(User).filter(User.id == member_id).first()
    if not row:
        return fail("会员不存在", 404)
    data = user_dict(row, _theme(theme))
    addresses = (
        db.query(Address)
        .filter(Address.userId == row.pk)
        .order_by(Address.isDefault.desc(), Address.pk.desc())
        .all()
    )
    data["addresses"] = [address_dict(item) for item in addresses]
    return ok(data)


# ---------------------------------------------------------------- 优惠券

@router.get("/coupons", summary="优惠券列表")
def coupon_list(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    rows = db.query(Coupon).filter(Coupon.theme == _theme(theme)).all()
    return ok([coupon_dict(row) for row in rows])


@router.post("/coupons", summary="新增 / 保存优惠券")
def save_coupon(payload: dict, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(payload.get("theme") or theme)
    coupon_id = payload.get("id")
    row = db.query(Coupon).filter(Coupon.theme == theme, Coupon.id == coupon_id).first() if coupon_id else None
    if row is None:
        row = Coupon(
            id=coupon_id or f"cp{int(datetime.now().timestamp() * 1000) % 100000}",
            theme=theme,
            issued=0,
            used=0,
        )
        db.add(row)
    for key in ["title", "type", "scope", "tag", "startAt", "endAt", "status"]:
        if key in payload and payload[key] is not None:
            setattr(row, key, payload[key])
    for key in ["amount", "min"]:
        if key in payload and payload[key] is not None:
            setattr(row, key, float(payload[key]))
    for key in ["issued", "used", "quota", "limitPerUser"]:
        if key in payload and payload[key] is not None:
            setattr(row, key, int(payload[key]))
    db.commit()
    db.refresh(row)
    return ok(coupon_dict(row))


@router.post("/coupons/{coupon_id}/toggle", summary="启用 / 暂停优惠券")
def toggle_coupon(coupon_id: str, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    row = db.query(Coupon).filter(Coupon.theme == _theme(theme), Coupon.id == coupon_id).first()
    if not row:
        return fail("优惠券不存在", 404)
    row.status = "paused" if row.status == "active" else "active"
    db.commit()
    return ok(coupon_dict(row))


@router.get("/coupons/{coupon_id}/claims", summary="优惠券领取记录")
def coupon_claims(
    coupon_id: str, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)
):
    coupon = (
        db.query(Coupon)
        .filter(Coupon.theme == _theme(theme), Coupon.id == coupon_id)
        .first()
    )
    if not coupon:
        return fail("优惠券不存在", 404)
    rows = (
        db.query(UserCoupon)
        .filter(UserCoupon.couponPk == coupon.pk)
        .order_by(UserCoupon.pk.desc())
        .all()
    )
    data = []
    for row in rows:
        user = db.get(User, row.userId) if row.userId else None
        data.append(
            {
                "id": row.pk,
                "status": row.status,
                "receivedAt": row.receivedAt,
                "usedAt": row.usedAt,
                "member": {
                    "id": user.id if user else "",
                    "name": (user.nickname or user.name) if user else "已注销会员",
                    "phone": user.phone if user else "",
                    "level": user.level if user else "",
                },
            }
        )
    return ok(
        {
            "coupon": coupon_dict(coupon),
            "total": len(data),
            "unused": len([item for item in data if item["status"] == "unused"]),
            "used": len([item for item in data if item["status"] == "used"]),
            "items": data,
        }
    )


@router.delete("/coupons/{coupon_id}", summary="删除优惠券")
def remove_coupon(coupon_id: str, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    row = db.query(Coupon).filter(Coupon.theme == _theme(theme), Coupon.id == coupon_id).first()
    if row:
        db.delete(row)
        db.commit()
    return ok(True)


# ---------------------------------------------------------------- 评价

@router.get("/reviews", summary="评价列表")
def review_list(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    rows = db.query(Review).filter(Review.theme == _theme(theme)).all()
    rows.sort(key=lambda row: row.date, reverse=True)
    return ok([review_dict(row) for row in rows])


@router.post("/reviews/{review_id}/reply", summary="回复评价")
def reply_review(review_id: str, payload: dict, db: Session = Depends(get_db)):
    row = db.query(Review).filter(Review.id == review_id).first()
    if not row:
        return fail("评价不存在", 404)
    row.reply = payload.get("reply", "")
    if row.status == "pending":
        row.status = "published"
    if row.userId:
        notify(
            db,
            row.userId,
            row.theme,
            "review",
            "商家回复了你的评价",
            f"「{row.goodsName}」：{row.reply[:40]}",
            f"/pages/user/order-detail?id={row.id.split('-')[0]}",
        )
    db.commit()
    return ok(review_dict(row))


@router.post("/reviews/{review_id}/status", summary="审核评价")
def set_review_status(review_id: str, payload: dict, db: Session = Depends(get_db)):
    row = db.query(Review).filter(Review.id == review_id).first()
    if not row:
        return fail("评价不存在", 404)
    row.status = payload.get("status", "published")
    db.commit()
    return ok(review_dict(row))


@router.delete("/reviews/{review_id}", summary="删除评价")
def remove_review(review_id: str, db: Session = Depends(get_db)):
    row = db.query(Review).filter(Review.id == review_id).first()
    if row:
        db.delete(row)
        db.commit()
    return ok(True)


# ---------------------------------------------------------------- 内容 / 设置

@router.get("/content", summary="首页内容")
def get_content(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    return ok(content_dict(db.get(Content, _theme(theme))))


@router.put("/content", summary="保存首页内容")
def save_content(payload: dict, theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(theme)
    row = db.get(Content, theme)
    if not row:
        row = Content(theme=theme, payload={})
        db.add(row)
    row.payload = {**payload, "updatedAt": _now()}
    row.updatedAt = _now()
    db.commit()
    return ok(row.payload)


@router.get("/settings", summary="店铺设置")
def get_settings(db: Session = Depends(get_db)):
    settings = setting_dict(db.get(Setting, "main"))
    accounts = db.query(AdminUser).all()
    settings["accounts"] = [
        {
            "id": row.id,
            "name": row.name,
            "account": row.account,
            "role": row.role,
            "lastLogin": row.lastLogin,
            "status": row.status,
        }
        for row in accounts
    ]
    return ok(settings)


@router.put("/settings", summary="保存店铺设置")
def save_settings(payload: dict, db: Session = Depends(get_db)):
    row = db.get(Setting, "main")
    if not row:
        row = Setting(key="main", payload={})
        db.add(row)
    accounts = payload.pop("accounts", None)
    # 合并更新，避免局部保存覆盖其他模块
    merged = {**(row.payload or {}), **payload}
    row.payload = merged
    row.updatedAt = _now()

    if accounts is not None:
        existing = {item.account: item for item in db.query(AdminUser).all()}
        keep = set()
        for item in accounts:
            account = item.get("account")
            if not account:
                continue
            keep.add(account)
            admin = existing.get(account)
            if admin is None:
                admin = AdminUser(
                    id=item.get("id") or f"a{int(datetime.now().timestamp() * 1000) % 1000}",
                    account=account,
                    passwordHash=hash_password(item.get("password") or "shiye2026"),
                )
                db.add(admin)
            admin.name = item.get("name", admin.name)
            admin.role = item.get("role", admin.role)
            admin.status = item.get("status", admin.status)
            if item.get("password"):
                admin.passwordHash = hash_password(item["password"])
        for account, admin in existing.items():
            if account not in keep:
                db.delete(admin)

    db.commit()
    result = setting_dict(row)
    result["accounts"] = [
        {
            "id": a.id,
            "name": a.name,
            "account": a.account,
            "role": a.role,
            "lastLogin": a.lastLogin,
            "status": a.status,
        }
        for a in db.query(AdminUser).all()
    ]
    return ok(result)


# ---------------------------------------------------------------- 操作日志

@router.get("/audit-logs", summary="后台操作日志")
def audit_logs(limit: int = 100, db: Session = Depends(get_db)):
    size = max(1, min(int(limit or 100), 200))
    rows = db.query(AuditLog).order_by(AuditLog.pk.desc()).limit(size).all()
    return ok(
        [
            {
                "id": row.pk,
                "operator": row.operator,
                "name": row.name,
                "method": row.method,
                "path": row.path,
                "status": row.status,
                "time": row.time,
            }
            for row in rows
        ]
    )


# ---------------------------------------------------------------- 经营分析

@router.get("/analytics", summary="经营漏斗与优惠券效果")
def analytics(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(theme)
    goods = db.query(Goods).filter(Goods.theme == theme).all()
    orders = db.query(Order).filter(Order.theme == theme).all()
    paid_orders = [row for row in orders if row.status not in {"unpaid", "cancelled"}]

    funnel = [
        {"key": "views", "label": "商品浏览", "value": sum(int(row.views or 0) for row in goods)},
        {"key": "carts", "label": "加入购物车", "value": db.query(Cart).filter(Cart.theme == theme).count()},
        {"key": "orders", "label": "提交订单", "value": len(orders)},
        {"key": "paid", "label": "完成支付", "value": len(paid_orders)},
    ]
    base = max((item["value"] for item in funnel), default=0) or 1
    for item in funnel:
        item["pct"] = round(item["value"] / base * 100, 1)

    coupons = []
    for coupon in db.query(Coupon).filter(Coupon.theme == theme).all():
        claimed = (
            db.query(UserCoupon).filter(UserCoupon.couponPk == coupon.pk).count()
        )
        used = (
            db.query(UserCoupon)
            .filter(UserCoupon.couponPk == coupon.pk, UserCoupon.status == "used")
            .count()
        )
        links = (
            db.query(OrderCoupon).filter(OrderCoupon.couponPk == coupon.pk).all()
        )
        revenue = 0.0
        discount = 0.0
        if links:
            rows = db.query(Order).filter(
                Order.pk.in_([link.orderPk for link in links])
            ).all()
            for row in rows:
                if row.status in {"unpaid", "cancelled"}:
                    continue
                revenue += float(row.total or 0)
                discount += float(row.discount or 0)
        coupons.append(
            {
                "id": coupon.id,
                "title": coupon.title,
                "claimed": claimed,
                "used": used,
                "revenue": round(revenue, 2),
                "discount": round(discount, 2),
                "roi": round(revenue / discount, 2) if discount > 0 else 0,
            }
        )
    coupons.sort(key=lambda item: item["revenue"], reverse=True)

    return ok(
        {
            "funnel": funnel,
            "coupons": coupons[:10],
            "totalRevenue": round(sum(item["revenue"] for item in coupons), 2),
        }
    )


# ---------------------------------------------------------------- 推广分销

@router.get("/promotion", summary="推广分销数据")
def promotion_overview(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(theme)
    users = db.query(User).all()
    user_map = {user.pk: user for user in users}

    # 邀请关系：被邀请人记录的是邀请人的邀请码
    team_by_code: dict[str, int] = {}
    for user in users:
        if user.invitedBy:
            team_by_code[user.invitedBy] = team_by_code.get(user.invitedBy, 0) + 1

    rows = (
        db.query(PromotionRecord)
        .filter(PromotionRecord.theme == theme)
        .order_by(PromotionRecord.pk)
        .all()
    )
    grouped: dict[int, list[PromotionRecord]] = {}
    for row in rows:
        grouped.setdefault(row.userId, []).append(row)

    month_prefix = datetime.now().strftime("%Y-%m")
    partners: list[dict] = []
    records: list[dict] = []
    trend: dict[str, float] = {}

    partner_ids = set(grouped)
    partner_ids |= {
        user.pk for user in users if team_by_code.get(user.inviteCode, 0) > 0
    }

    for user_pk in partner_ids:
        user = user_map.get(user_pk)
        if not user:
            continue
        info = (user.promotion or {}).get(theme) or {}
        items = grouped.get(user_pk, [])
        valid = [item for item in items if (item.status or "settled") != "invalid"]
        name = user.nickname or user.name or "山野来客"
        partners.append(
            {
                "id": user.id,
                "name": name,
                "level": info.get("level", user.level),
                "inviteCode": user.inviteCode or info.get("inviteCode", ""),
                "team": team_by_code.get(user.inviteCode, 0),
                "month": round(
                    sum(
                        float(item.amount or 0)
                        for item in valid
                        if (item.time or "").startswith(month_prefix)
                    ),
                    2,
                ),
                "total": round(sum(float(item.amount or 0) for item in valid), 2),
                "pending": round(
                    sum(
                        float(item.amount or 0)
                        for item in items
                        if item.status == "pending"
                    ),
                    2,
                ),
            }
        )
        for row in items:
            amount = round(float(row.amount or 0), 2)
            records.append(
                {
                    "id": f"{user.id}-{row.id}",
                    "partner": name,
                    "action": row.action,
                    "date": row.time,
                    "amount": amount,
                    "status": row.status or "settled",
                }
            )
            day = (row.time or "")[:10]
            if day and (row.status or "settled") != "invalid":
                trend[day] = round(trend.get(day, 0) + amount, 2)

    partners.sort(key=lambda item: item["month"], reverse=True)
    records.sort(key=lambda item: item["date"], reverse=True)
    return ok(
        {
            "overview": {
                "partners": len(partners),
                "team": sum(item["team"] for item in partners),
                "monthCommission": round(sum(item["month"] for item in partners), 2),
                "totalCommission": round(sum(item["total"] for item in partners), 2),
                "pending": round(sum(item["pending"] for item in partners), 2),
            },
            "partners": partners,
            "records": records,
            "trend": [
                {"date": day, "amount": amount}
                for day, amount in sorted(trend.items())
            ],
        }
    )


@router.post("/promotion/settle", summary="结算推广佣金")
def settle_promotion(theme: str = DEFAULT_THEME, db: Session = Depends(get_db)):
    theme = _theme(theme)
    now = _now()
    settled_users = 0
    settled_amount = 0.0

    # 以真实待结算佣金记录为准，不依赖推广资料里的缓存统计
    rows = (
        db.query(PromotionRecord)
        .filter(PromotionRecord.theme == theme, PromotionRecord.status == "pending")
        .all()
    )
    grouped: dict[int, list[PromotionRecord]] = {}
    for row in rows:
        grouped.setdefault(row.userId, []).append(row)

    for user_pk, items in grouped.items():
        user = db.get(User, user_pk)
        if not user:
            continue
        pending = round(sum(float(item.amount or 0) for item in items), 2)
        if pending <= 0:
            continue

        wallet = dict((user.themeWallet or {}).get(theme) or {})
        wallet["balance"] = round(
            float(wallet.get("balance", user.balance or 0)) + pending, 2
        )
        user.themeWallet = {**(user.themeWallet or {}), theme: wallet}
        for item in items:
            item.status = "settled"
        db.add(
            WalletLog(
                userId=user.pk,
                theme=theme,
                id=f"w{int(datetime.now().timestamp() * 1000)}{user.pk}",
                type="income",
                title="推广佣金结算",
                note="平台已结算推广佣金",
                time=now,
                amount=pending,
            )
        )
        notify(
            db,
            user.pk,
            theme,
            "promotion",
            "推广佣金已结算",
            f"本期推广佣金 ¥{pending:.2f} 已转入钱包余额",
            "/pages/user/wallet",
        )
        settled_users += 1
        settled_amount += pending

    db.commit()
    return ok({"users": settled_users, "amount": round(settled_amount, 2)})


@router.post("/reset-demo", summary="重置演示数据")
def reset_demo(db: Session = Depends(get_db)):
    db.close()
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with Session(engine) as session:
        seed_database(session, force=True)
    return ok(True)
