from sqlalchemy import ForeignKey, Integer, JSON, String, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class Category(Base):
    """商品分类，按主题（theme）隔离。"""

    __tablename__ = "categories"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id: Mapped[str] = mapped_column(String(32), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye", index=True)
    name: Mapped[str] = mapped_column(String(64))
    en: Mapped[str] = mapped_column(String(64), default="")
    image: Mapped[str] = mapped_column(String(255), default="")
    desc: Mapped[str] = mapped_column(String(255), default="")
    sort: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(16), default="on")


class Goods(Base):
    """商品主表，规格单独成表，图文等非结构化字段用 JSON 列保存。"""

    __tablename__ = "goods"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id: Mapped[str] = mapped_column(String(32), index=True)
    theme: Mapped[str] = mapped_column(String(32), default="shiye", index=True)
    name: Mapped[str] = mapped_column(String(128))
    en: Mapped[str] = mapped_column(String(128), default="")
    subtitle: Mapped[str] = mapped_column(String(255), default="")
    category: Mapped[str] = mapped_column(String(32), default="", index=True)
    price: Mapped[float] = mapped_column(Float, default=0)
    originPrice: Mapped[float] = mapped_column(Float, default=0)
    sold: Mapped[int] = mapped_column(Integer, default=0)
    rating: Mapped[float] = mapped_column(Float, default=5)
    reviewCount: Mapped[int] = mapped_column(Integer, default=0)
    stock: Mapped[int] = mapped_column(Integer, default=0)
    views: Mapped[int] = mapped_column(Integer, default=0)
    tags: Mapped[list] = mapped_column(JSON, default=list)
    cover: Mapped[str] = mapped_column(String(255), default="")
    images: Mapped[list] = mapped_column(JSON, default=list)
    intro: Mapped[list] = mapped_column(JSON, default=list)
    params: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(16), default="on")
    createdAt: Mapped[str] = mapped_column(String(32), default="")
    sales30d: Mapped[int] = mapped_column(Integer, default=0)

    specs: Mapped[list["GoodsSpec"]] = relationship(
        back_populates="goods", cascade="all, delete-orphan", order_by="GoodsSpec.pk"
    )


class GoodsSpec(Base):
    __tablename__ = "goods_specs"

    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    goodsPk: Mapped[int] = mapped_column(ForeignKey("goods.pk", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(128))
    stock: Mapped[int] = mapped_column(Integer, default=0)

    goods: Mapped[Goods] = relationship(back_populates="specs")
