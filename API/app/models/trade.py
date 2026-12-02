from sqlalchemy import Boolean, ForeignKey, Integer, JSON, String, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class Address(Base):
    """会员收货地址簿。"""

    __tablename__ = "user_addresses"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.pk", ondelete="CASCADE"), index=True)
    id: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    receiver: Mapped[str] = mapped_column(String(32))
    phone: Mapped[str] = mapped_column(String(32))
    region: Mapped[str] = mapped_column(String(64), default="")
    detail: Mapped[str] = mapped_column(String(255))
    tag: Mapped[str] = mapped_column(String(16), default="家")
    isDefault: Mapped[bool] = mapped_column(Boolean, default=False)
    createdAt: Mapped[str] = mapped_column(String(32), default="")


class RefundRequest(Base):
    """订单退款申请，一笔订单保留最近一次申请记录。"""

    __tablename__ = "order_refunds"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    orderPk: Mapped[int] = mapped_column(
        ForeignKey("orders.pk", ondelete="CASCADE"), unique=True, index=True
    )
    userId: Mapped[int | None] = mapped_column(
        ForeignKey("users.pk", ondelete="SET NULL"), nullable=True, index=True
    )
    reason: Mapped[str] = mapped_column(String(64), default="")
    description: Mapped[str] = mapped_column(String(512), default="")
    status: Mapped[str] = mapped_column(String(16), default="pending")
    prevStatus: Mapped[str] = mapped_column(String(16), default="")
    createTime: Mapped[str] = mapped_column(String(32), default="")
    handleTime: Mapped[str] = mapped_column(String(32), default="")
    handleNote: Mapped[str] = mapped_column(String(255), default="")

    order: Mapped["Order"] = relationship(back_populates="refundRecord")


class Cart(Base):
    __tablename__ = "carts"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.pk", ondelete="CASCADE"), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye", index=True)
    goodsId: Mapped[str] = mapped_column(String(32))
    name: Mapped[str] = mapped_column(String(128), default="")
    cover: Mapped[str] = mapped_column(String(255), default="")
    spec: Mapped[str] = mapped_column(String(128), default="")
    price: Mapped[float] = mapped_column(Float, default=0)
    stock: Mapped[int] = mapped_column(Integer, default=0)
    qty: Mapped[int] = mapped_column(Integer, default=1)
    selected: Mapped[bool] = mapped_column(Boolean, default=True)
    createdAt: Mapped[str] = mapped_column(String(32), default="")


class Order(Base):
    __tablename__ = "orders"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    no: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye", index=True)
    userId: Mapped[int | None] = mapped_column(
        ForeignKey("users.pk", ondelete="SET NULL"), nullable=True, index=True
    )
    status: Mapped[str] = mapped_column(String(16), default="unpaid", index=True)
    goodsAmount: Mapped[float] = mapped_column(Float, default=0)
    discount: Mapped[float] = mapped_column(Float, default=0)
    pointsDiscount: Mapped[float] = mapped_column(Float, default=0)
    freight: Mapped[float] = mapped_column(Float, default=0)
    total: Mapped[float] = mapped_column(Float, default=0)
    payMethod: Mapped[str] = mapped_column(String(32), default="—")
    channel: Mapped[str] = mapped_column(String(32), default="微信小程序")
    createTime: Mapped[str] = mapped_column(String(32), default="", index=True)
    address: Mapped[dict] = mapped_column(JSON, default=dict)
    express: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    remark: Mapped[str] = mapped_column(String(255), default="")
    refundReason: Mapped[str] = mapped_column(String(255), default="")
    customer: Mapped[dict] = mapped_column(JSON, default=dict)
    source: Mapped[str] = mapped_column(String(16), default="app")

    items: Mapped[list["OrderItem"]] = relationship(
        back_populates="order", cascade="all, delete-orphan", order_by="OrderItem.pk"
    )
    timeline: Mapped[list["OrderTimeline"]] = relationship(
        back_populates="order", cascade="all, delete-orphan", order_by="OrderTimeline.pk"
    )
    refundRecord: Mapped["RefundRequest | None"] = relationship(
        back_populates="order", uselist=False, cascade="all, delete-orphan"
    )


class OrderItem(Base):
    __tablename__ = "order_items"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    orderPk: Mapped[int] = mapped_column(ForeignKey("orders.pk", ondelete="CASCADE"), index=True)
    goodsId: Mapped[str] = mapped_column(String(32))
    name: Mapped[str] = mapped_column(String(128))
    cover: Mapped[str] = mapped_column(String(255), default="")
    spec: Mapped[str] = mapped_column(String(128), default="")
    price: Mapped[float] = mapped_column(Float, default=0)
    qty: Mapped[int] = mapped_column(Integer, default=1)

    order: Mapped[Order] = relationship(back_populates="items")


class OrderTimeline(Base):
    __tablename__ = "order_timeline"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    orderPk: Mapped[int] = mapped_column(ForeignKey("orders.pk", ondelete="CASCADE"), index=True)
    label: Mapped[str] = mapped_column(String(64))
    time: Mapped[str] = mapped_column(String(32), default="")
    done: Mapped[bool] = mapped_column(Boolean, default=True)

    order: Mapped[Order] = relationship(back_populates="timeline")


class Coupon(Base):
    __tablename__ = "coupons"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id: Mapped[str] = mapped_column(String(32), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye", index=True)
    title: Mapped[str] = mapped_column(String(64))
    type: Mapped[str] = mapped_column(String(16), default="amount")
    amount: Mapped[float] = mapped_column(Float, default=0)
    min: Mapped[float] = mapped_column(Float, default=0)
    scope: Mapped[str] = mapped_column(String(64), default="全场通用")
    tag: Mapped[str] = mapped_column(String(32), default="")
    startAt: Mapped[str] = mapped_column(String(32), default="")
    endAt: Mapped[str] = mapped_column(String(32), default="")
    status: Mapped[str] = mapped_column(String(16), default="active")
    issued: Mapped[int] = mapped_column(Integer, default=0)
    used: Mapped[int] = mapped_column(Integer, default=0)
    quota: Mapped[int] = mapped_column(Integer, default=0)
    limitPerUser: Mapped[int] = mapped_column(Integer, default=1)


class UserCoupon(Base):
    __tablename__ = "user_coupons"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.pk", ondelete="CASCADE"), index=True)
    couponPk: Mapped[int] = mapped_column(ForeignKey("coupons.pk", ondelete="CASCADE"), index=True)
    status: Mapped[str] = mapped_column(String(16), default="unused")
    receivedAt: Mapped[str] = mapped_column(String(32), default="")
    usedAt: Mapped[str] = mapped_column(String(32), default="")


class OrderCoupon(Base):
    """订单与已领取优惠券的关联，取消订单或退款时用于回退优惠券。"""

    __tablename__ = "order_coupons"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    orderPk: Mapped[int] = mapped_column(
        ForeignKey("orders.pk", ondelete="CASCADE"), unique=True, index=True
    )
    userCouponPk: Mapped[int] = mapped_column(
        ForeignKey("user_coupons.pk", ondelete="CASCADE"), index=True
    )
    couponPk: Mapped[int] = mapped_column(ForeignKey("coupons.pk", ondelete="CASCADE"))
    createdAt: Mapped[str] = mapped_column(String(32), default="")


class Review(Base):
    __tablename__ = "reviews"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye", index=True)
    goodsId: Mapped[str] = mapped_column(String(32), index=True)
    goodsName: Mapped[str] = mapped_column(String(128), default="")
    goodsCover: Mapped[str] = mapped_column(String(255), default="")
    category: Mapped[str] = mapped_column(String(32), default="")
    userId: Mapped[int | None] = mapped_column(
        ForeignKey("users.pk", ondelete="SET NULL"), nullable=True
    )
    user: Mapped[str] = mapped_column(String(64), default="")
    avatarTone: Mapped[str] = mapped_column(String(32), default="#D9C9B2")
    level: Mapped[str] = mapped_column(String(32), default="")
    rating: Mapped[int] = mapped_column(Integer, default=5)
    spec: Mapped[str] = mapped_column(String(128), default="")
    content: Mapped[str] = mapped_column(String(1024), default="")
    images: Mapped[list] = mapped_column(JSON, default=list)
    date: Mapped[str] = mapped_column(String(32), default="")
    likes: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(16), default="published")
    reply: Mapped[str] = mapped_column(String(1024), default="")
    followUp: Mapped["ReviewFollowUp | None"] = relationship(
        back_populates="review", uselist=False, cascade="all, delete-orphan"
    )


class ReviewFollowUp(Base):
    """买家追评：一条评价最多一条追评。"""

    __tablename__ = "review_followups"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    reviewPk: Mapped[int] = mapped_column(
        ForeignKey("reviews.pk", ondelete="CASCADE"), unique=True, index=True
    )
    userId: Mapped[int | None] = mapped_column(
        ForeignKey("users.pk", ondelete="SET NULL"), nullable=True, index=True
    )
    content: Mapped[str] = mapped_column(String(1024), default="")
    images: Mapped[list] = mapped_column(JSON, default=list)
    date: Mapped[str] = mapped_column(String(32), default="")
    createdAt: Mapped[str] = mapped_column(String(32), default="")

    review: Mapped[Review] = relationship(back_populates="followUp")


class Favorite(Base):
    __tablename__ = "favorites"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.pk", ondelete="CASCADE"), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye")
    goodsId: Mapped[str] = mapped_column(String(32))
    createdAt: Mapped[str] = mapped_column(String(32), default="")


class WalletLog(Base):
    __tablename__ = "wallet_logs"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.pk", ondelete="CASCADE"), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye")
    id: Mapped[str] = mapped_column(String(32), default="")
    type: Mapped[str] = mapped_column(String(16), default="income")
    title: Mapped[str] = mapped_column(String(128), default="")
    note: Mapped[str] = mapped_column(String(255), default="")
    time: Mapped[str] = mapped_column(String(32), default="")
    amount: Mapped[float] = mapped_column(Float, default=0)


class PointLog(Base):
    """积分流水：获取、抵扣、兑换、退款返还。"""

    __tablename__ = "point_logs"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.pk", ondelete="CASCADE"), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye")
    id: Mapped[str] = mapped_column(String(32), default="")
    type: Mapped[str] = mapped_column(String(16), default="income")
    title: Mapped[str] = mapped_column(String(128), default="")
    time: Mapped[str] = mapped_column(String(32), default="")
    amount: Mapped[int] = mapped_column(Integer, default=0)


class Notification(Base):
    """站内消息：订单、物流、退款、佣金等状态变更。"""

    __tablename__ = "notifications"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.pk", ondelete="CASCADE"), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye")
    type: Mapped[str] = mapped_column(String(16), default="order")
    title: Mapped[str] = mapped_column(String(128), default="")
    content: Mapped[str] = mapped_column(String(512), default="")
    link: Mapped[str] = mapped_column(String(255), default="")
    read: Mapped[bool] = mapped_column(Boolean, default=False)
    time: Mapped[str] = mapped_column(String(32), default="")


class AuditLog(Base):
    """后台写操作审计日志。"""

    __tablename__ = "audit_logs"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    operator: Mapped[str] = mapped_column(String(64), default="")
    name: Mapped[str] = mapped_column(String(64), default="")
    method: Mapped[str] = mapped_column(String(8), default="")
    path: Mapped[str] = mapped_column(String(255), default="")
    status: Mapped[int] = mapped_column(Integer, default=200)
    time: Mapped[str] = mapped_column(String(32), default="")


class PromotionRecord(Base):
    __tablename__ = "promotion_records"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    userId: Mapped[int] = mapped_column(ForeignKey("users.pk", ondelete="CASCADE"), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye")
    id: Mapped[str] = mapped_column(String(32), default="")
    name: Mapped[str] = mapped_column(String(64), default="")
    action: Mapped[str] = mapped_column(String(64), default="")
    time: Mapped[str] = mapped_column(String(32), default="")
    amount: Mapped[float] = mapped_column(Float, default=0)
    status: Mapped[str] = mapped_column(String(16), default="pending")
    orderId: Mapped[str] = mapped_column(String(32), default="")


class Content(Base):
    """首页内容，一个主题一条 JSON。"""

    __tablename__ = "contents"

    theme: Mapped[str] = mapped_column(String(32), primary_key=True)
    payload: Mapped[dict] = mapped_column(JSON, default=dict)
    updatedAt: Mapped[str] = mapped_column(String(32), default="")


class Setting(Base):
    """店铺设置，key 固定为 main。"""

    __tablename__ = "settings"

    key: Mapped[str] = mapped_column(String(32), primary_key=True)
    payload: Mapped[dict] = mapped_column(JSON, default=dict)
    updatedAt: Mapped[str] = mapped_column(String(32), default="")
