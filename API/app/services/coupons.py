"""订单优惠券回退：取消订单 / 退款完成时把券还给用户。"""

from sqlalchemy.orm import Session

from app.models import Coupon, Order, OrderCoupon, UserCoupon


def restore_order_coupon(db: Session, order: Order) -> bool:
    link = db.query(OrderCoupon).filter(OrderCoupon.orderPk == order.pk).first()
    if not link:
        return False
    user_coupon = db.get(UserCoupon, link.userCouponPk)
    coupon = db.get(Coupon, link.couponPk)
    if user_coupon and user_coupon.status == "used":
        user_coupon.status = "unused"
        user_coupon.usedAt = ""
    if coupon:
        coupon.used = max(int(coupon.used or 0) - 1, 0)
    db.delete(link)
    return True
