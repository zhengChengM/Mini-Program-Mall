from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api import admin, auth, mall
from app.core.config import BASE_DIR, settings
from app.core.security import decode_token
from app.db.init_db import init_database
from app.db.session import SessionLocal
from app.models import AdminUser, AuditLog
from app.services.order_jobs import start_scheduler, stop_scheduler

UPLOAD_DIR = BASE_DIR / "data" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

STATIC_DIRS = [
    ("/img", BASE_DIR.parent / "PC" / "public" / "img"),
    ("/static", BASE_DIR.parent / "APP" / "src" / "static"),
    ("/uploads", UPLOAD_DIR),
]


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_database()
    start_scheduler()
    try:
        yield
    finally:
        stop_scheduler()


app = FastAPI(
    title=settings.app_name,
    description="拾野商城服务端：同时为移动端小程序与 PC 中后台提供接口。",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _bearer_token(request: Request) -> str:
    value = request.headers.get("authorization", "")
    parts = value.split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1].strip()
    return ""


@app.middleware("http")
async def admin_guard(request: Request, call_next):
    """后台接口统一鉴权，并记录写操作审计日志。"""
    path = request.url.path
    prefix = f"{settings.api_prefix}/admin"
    if request.method == "OPTIONS" or not path.startswith(prefix):
        return await call_next(request)

    public = path == f"{prefix}/auth/login"
    payload = decode_token(_bearer_token(request))
    operator = ""
    name = ""
    if payload and payload.get("role") == "admin":
        try:
            admin_id = int(payload.get("sub", 0))
        except (TypeError, ValueError):
            admin_id = 0
        with SessionLocal() as db:
            admin = db.get(AdminUser, admin_id)
            if admin and admin.status == "active":
                operator, name = admin.account, admin.name

    if not public and not operator:
        return JSONResponse(
            status_code=401,
            content={"code": 401, "message": "登录状态已失效，请重新登录", "data": None},
        )

    response = await call_next(request)

    if operator and request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        with SessionLocal() as db:
            db.add(
                AuditLog(
                    operator=operator,
                    name=name,
                    method=request.method,
                    path=path[:255],
                    status=response.status_code,
                    time=datetime.now().strftime("%Y-%m-%d %H:%M"),
                )
            )
            db.commit()
    return response


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(_request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": exc.status_code, "message": str(exc.detail), "data": None},
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError):
    first = exc.errors()[0] if exc.errors() else {}
    field = ".".join(str(part) for part in first.get("loc", [])[1:]) or "参数"
    message = f"{field}：{first.get('msg', '参数不合法')}"
    return JSONResponse(status_code=422, content={"code": 422, "message": message, "data": None})


app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(mall.router, prefix=settings.api_prefix)
app.include_router(admin.router, prefix=settings.api_prefix)

for mount_path, directory in STATIC_DIRS:
    if Path(directory).is_dir():
        app.mount(mount_path, StaticFiles(directory=str(directory)), name=mount_path.strip("/"))


@app.get("/health", tags=["系统"], summary="健康检查")
def health():
    return {"code": 0, "message": "ok", "data": {"service": "shiye-api", "status": "running"}}


@app.get("/", tags=["系统"], summary="接口入口")
def index():
    return {
        "code": 0,
        "message": "ok",
        "data": {
            "name": settings.app_name,
            "docs": "/docs",
            "api": settings.api_prefix,
        },
    }
