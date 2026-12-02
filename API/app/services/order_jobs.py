"""订单自动任务：超时未支付取消、发货后超时自动确认收货。"""

import threading
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models import Goods, Order, OrderTimeline
from app.services.coupons import restore_order_coupon
from app.services.notify import notify

UNPAID_TIMEOUT_MINUTES = 30
AUTO_CONFIRM_DAYS = 7
TICK_SECONDS = 60

_stop_event = threading.Event()
_thread: threading.Thread | None = None


def _parse(value: str) -> datetime | None:
    try:
        return datetime.strptime(value or "", "%Y-%m-%d %H:%M")
    except (TypeError, ValueError):
        return None


def _restore_stock(db: Session, order: Order) -> None:
    for item in order.items:
        goods = (
            db.query(Goods)
            .filter(Goods.theme == order.theme, Goods.id == item.goodsId)
            .first()
        )
        if goods:
            goods.stock += item.qty
            goods.sold = max(int(goods.sold or 0) - item.qty, 0)


def cancel_expired_orders(db: Session) -> int:
    """取消超过 30 分钟未支付的订单，回库存与优惠券。"""
    now = datetime.now()
    cutoff = now - timedelta(minutes=UNPAID_TIMEOUT_MINUTES)
    rows = db.query(Order).filter(Order.status == "unpaid").all()
    count = 0
    for order in rows:
        created = _parse(order.createTime)
        if not created or created > cutoff:
            continue
        order.status = "cancelled"
        order.timeline.append(
            OrderTimeline(
                label="订单超时自动取消", time=now.strftime("%Y-%m-%d %H:%M"), done=True
            )
        )
        _restore_stock(db, order)
        restore_order_coupon(db, order)
        notify(
            db,
            order.userId,
            order.theme,
            "order",
            "订单已自动取消",
            f"订单 {order.no} 超过 {UNPAID_TIMEOUT_MINUTES} 分钟未支付，已自动取消",
            f"/pages/user/order-detail?id={order.id}",
        )
        count += 1
    if count:
        db.commit()
    return count


def auto_confirm_shipped(db: Session) -> int:
    """发货超过 7 天自动确认收货。"""
    now = datetime.now()
    cutoff = now - timedelta(days=AUTO_CONFIRM_DAYS)
    rows = db.query(Order).filter(Order.status == "shipped").all()
    count = 0
    for order in rows:
        shipped_at = _parse((order.express or {}).get("time", ""))
        if not shipped_at or shipped_at > cutoff:
            continue
        order.status = "unrated"
        order.timeline.append(
            OrderTimeline(
                label="超时自动确认收货", time=now.strftime("%Y-%m-%d %H:%M"), done=True
            )
        )
        notify(
            db,
            order.userId,
            order.theme,
            "logistics",
            "订单已自动确认收货",
            f"订单 {order.no} 发货已超过 {AUTO_CONFIRM_DAYS} 天，系统已自动确认收货",
            f"/pages/user/order-detail?id={order.id}",
        )
        count += 1
    if count:
        db.commit()
    return count


def run_once() -> tuple[int, int]:
    with SessionLocal() as db:
        cancelled = cancel_expired_orders(db)
        confirmed = auto_confirm_shipped(db)
    if cancelled or confirmed:
        print(f"[job] 自动取消 {cancelled} 单 · 自动收货 {confirmed} 单")
    return cancelled, confirmed


def _loop() -> None:
    while not _stop_event.wait(TICK_SECONDS):
        try:
            run_once()
        except Exception as exc:  # 定时任务不阻塞主服务
            print(f"[job] 执行失败：{exc}")


def start_scheduler() -> None:
    global _thread
    if _thread and _thread.is_alive():
        return
    _stop_event.clear()
    _thread = threading.Thread(target=_loop, name="order-scheduler", daemon=True)
    _thread.start()
    print("[job] 订单自动任务已启动（每 60 秒检查一次）")


def stop_scheduler() -> None:
    _stop_event.set()
    if _thread and _thread.is_alive():
        _thread.join(timeout=2)
