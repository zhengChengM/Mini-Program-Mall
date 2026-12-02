"""模型 → 前端 JSON 的序列化，字段名与两端既有 Mock 保持一致。"""

from typing import Any

from app.models import Address, Category, Content, Coupon, Goods, Order, Review, Setting, User

USER_SECRET_FIELDS = {"passwordHash"}


def ok(data: Any = None, message: str = "ok") -> dict:
    return {"code": 0, "message": message, "data": data}


def fail(message: str, code: int = 400) -> dict:
    return {"code": code, "message": message, "data": None}


def _columns(obj, exclude: set[str] | None = None) -> dict:
    exclude = exclude or set()
    return {c.name: getattr(obj, c.name) for c in obj.__table__.columns if c.name not in exclude}


def category_dict(row: Category) -> dict:
    return _columns(row, {"pk", "theme"})


def goods_dict(row: Goods, with_detail: bool = True) -> dict:
    data = _columns(row, {"pk", "theme"})
    data["specs"] = [{"name": s.name, "stock": s.stock} for s in row.specs]
    if not with_detail:
        data.pop("intro", None)
        data.pop("params", None)
    return data


def user_dict(row: User, theme: str = "shiye") -> dict:
    data = _columns(row, {"pk", "themeWallet", "promotion"} | USER_SECRET_FIELDS)
    data["nickname"] = row.nickname or row.name or "山野来客"
    data["joinDate"] = row.joinedAt
    data["theme"] = theme
    return data


def wallet_dict(row: User, theme: str = "shiye") -> dict:
    wallet = (row.themeWallet or {}).get(theme) or {}
    return {
        "balance": wallet.get("balance", row.balance or 0),
        "points": wallet.get("points", row.points or 0),
        "couponCount": wallet.get("couponCount", 0),
    }


def coupon_dict(row: Coupon) -> dict:
    data = _columns(row, {"pk", "theme"})
    data["expire"] = row.endAt
    return data


def review_dict(row: Review) -> dict:
    data = _columns(row, {"pk", "theme"})
    data["pk"] = row.pk
    follow = row.followUp
    data["followUp"] = (
        {
            "content": follow.content,
            "images": list(follow.images or []),
            "date": follow.date,
        }
        if follow
        else None
    )
    return data


def order_dict(row: Order) -> dict:
    data = _columns(row, {"pk", "theme", "userId"})
    data["items"] = [
        {
            "goodsId": i.goodsId,
            "name": i.name,
            "cover": i.cover,
            "spec": i.spec,
            "price": i.price,
            "qty": i.qty,
        }
        for i in row.items
    ]
    data["timeline"] = [
        {"label": t.label, "time": t.time, "done": t.done} for t in row.timeline
    ]
    data.setdefault("customer", {})
    if not data.get("customer"):
        data.pop("customer")
    data["refund"] = refund_dict(row.refundRecord) if row.refundRecord else None
    return data


def refund_dict(row) -> dict:
    return {
        "reason": row.reason,
        "description": row.description,
        "status": row.status,
        "createTime": row.createTime,
        "handleTime": row.handleTime,
        "handleNote": row.handleNote,
    }


def address_dict(row: Address) -> dict:
    return _columns(row, {"pk", "userId"})


def content_dict(row: Content | None) -> dict:
    return dict(row.payload or {}) if row else {}


def setting_dict(row: Setting | None) -> dict:
    return dict(row.payload or {}) if row else {}
