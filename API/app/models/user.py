from sqlalchemy import Integer, JSON, String, Float
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class User(Base):
    """商城会员（移动端登录用户与后台会员列表共用一张表）。"""

    __tablename__ = "users"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    nickname: Mapped[str] = mapped_column(String(64), default="")
    name: Mapped[str] = mapped_column(String(64), default="")
    avatar: Mapped[str] = mapped_column(String(255), default="")
    phone: Mapped[str] = mapped_column(String(32), default="", index=True)
    email: Mapped[str] = mapped_column(String(128), default="", index=True)
    passwordHash: Mapped[str] = mapped_column(String(255), default="")
    provider: Mapped[str] = mapped_column(String(32), default="")
    gender: Mapped[str] = mapped_column(String(16), default="保密")
    birthday: Mapped[str] = mapped_column(String(32), default="")
    level: Mapped[str] = mapped_column(String(32), default="Lv.1 拾野客")
    points: Mapped[int] = mapped_column(Integer, default=0)
    growth: Mapped[int] = mapped_column(Integer, default=0)
    balance: Mapped[float] = mapped_column(Float, default=0)
    inviteCode: Mapped[str] = mapped_column(String(32), default="")
    invitedBy: Mapped[str] = mapped_column(String(32), default="")
    bio: Mapped[str] = mapped_column(String(255), default="")
    city: Mapped[str] = mapped_column(String(64), default="")
    tags: Mapped[list] = mapped_column(JSON, default=list)
    ordersCount: Mapped[int] = mapped_column(Integer, default=0)
    spent: Mapped[float] = mapped_column(Float, default=0)
    joinedAt: Mapped[str] = mapped_column(String(32), default="")
    lastActive: Mapped[str] = mapped_column(String(32), default="")
    # 按主题保存的钱包与推广数据，切换主题时互不影响
    themeWallet: Mapped[dict] = mapped_column(JSON, default=dict)
    promotion: Mapped[dict] = mapped_column(JSON, default=dict)
    status: Mapped[str] = mapped_column(String(16), default="active")


class AdminUser(Base):
    """PC 中后台账号。"""

    __tablename__ = "admin_users"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(64), default="")
    account: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    passwordHash: Mapped[str] = mapped_column(String(255), default="")
    role: Mapped[str] = mapped_column(String(32), default="运营")
    avatar: Mapped[str] = mapped_column(String(255), default="/img/avatar-default.jpg")
    status: Mapped[str] = mapped_column(String(16), default="active")
    lastLogin: Mapped[str] = mapped_column(String(32), default="")
