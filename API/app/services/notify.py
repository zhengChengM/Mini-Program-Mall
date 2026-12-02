"""站内消息写入工具。"""

from datetime import datetime

from sqlalchemy.orm import Session

from app.models import Notification


def notify(
    db: Session,
    user_id: int | None,
    theme: str,
    type_: str,
    title: str,
    content: str = "",
    link: str = "",
) -> None:
    if not user_id:
        return
    db.add(
        Notification(
            userId=user_id,
            theme=theme or "shiye",
            type=type_,
            title=title[:128],
            content=content[:512],
            link=link[:255],
            read=False,
            time=datetime.now().strftime("%Y-%m-%d %H:%M"),
        )
    )
