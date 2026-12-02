from sqlalchemy import create_engine, inspect, text
from sqlalchemy.engine import make_url

from app.core.config import settings
from app.db.seed import seed_database
from app.db.session import Base, SessionLocal, engine
from app import models  # noqa: F401  确保所有模型完成注册


def ensure_database(url_str: str) -> None:
    """MySQL / PostgreSQL 下自动创建目标库，SQLite 无需处理。

    建库失败不阻塞启动，交给后续 create_all 抛出更明确的错误。
    """
    url = make_url(url_str)
    backend = url.get_backend_name()
    if backend not in {"mysql", "postgresql"}:
        return

    dbname = url.database
    if not dbname:
        return

    try:
        if backend == "mysql":
            server_url = url.set(database="mysql")
            stmt = (
                f"CREATE DATABASE IF NOT EXISTS `{dbname}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        else:
            server_url = url.set(database="postgres")
            stmt = None

        server_engine = create_engine(
            server_url, isolation_level="AUTOCOMMIT", pool_pre_ping=True, future=True
        )
        with server_engine.connect() as conn:
            if backend == "mysql":
                conn.execute(text(stmt))
            else:
                exists = conn.execute(
                    text("SELECT 1 FROM pg_database WHERE datname = :name"), {"name": dbname}
                ).scalar()
                if not exists:
                    conn.execute(text(f'CREATE DATABASE "{dbname}"'))
        server_engine.dispose()
        print(f"[db] 数据库 {dbname} 已就绪")
    except Exception as exc:  # 驱动缺失、连接失败都只提示，不阻塞启动
        print(f"[db] 自动建库跳过：{exc}")


EXTRA_COLUMNS = [
    (
        "promotion_records",
        "status",
        "ALTER TABLE promotion_records ADD COLUMN status VARCHAR(16) NOT NULL DEFAULT 'settled'",
    ),
    (
        "coupons",
        "quota",
        "ALTER TABLE coupons ADD COLUMN quota INTEGER NOT NULL DEFAULT 0",
    ),
    (
        "users",
        "growth",
        "ALTER TABLE users ADD COLUMN growth INTEGER NOT NULL DEFAULT 0",
    ),
    (
        "goods",
        "views",
        "ALTER TABLE goods ADD COLUMN views INTEGER NOT NULL DEFAULT 0",
    ),
    (
        "users",
        "invitedBy",
        "ALTER TABLE users ADD COLUMN invitedBy VARCHAR(32) NOT NULL DEFAULT ''",
    ),
    (
        "promotion_records",
        "orderId",
        "ALTER TABLE promotion_records ADD COLUMN orderId VARCHAR(32) NOT NULL DEFAULT ''",
    ),
]


def ensure_extra_columns() -> None:
    """为已存在的库补齐后续新增的列（演示环境轻量迁移）。"""
    inspector = inspect(engine)
    for table, column, ddl in EXTRA_COLUMNS:
        if not inspector.has_table(table):
            continue
        columns = {col["name"] for col in inspector.get_columns(table)}
        if column in columns:
            continue
        with engine.begin() as conn:
            conn.execute(text(ddl))
        print(f"[db] {table}.{column} 已补齐")


def init_database() -> None:
    """建库建表；首次启动或空库时导入演示数据。"""
    ensure_database(settings.resolved_database_url)
    Base.metadata.create_all(bind=engine)
    ensure_extra_columns()
    if not settings.auto_seed:
        return
    with SessionLocal() as db:
        created = seed_database(db)
    if created:
        print("[db] 演示数据导入完成")
