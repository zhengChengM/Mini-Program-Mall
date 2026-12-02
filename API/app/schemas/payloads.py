from pydantic import BaseModel, Field


class LoginIn(BaseModel):
    account: str = Field(min_length=1, description="手机号或邮箱")
    password: str = Field(min_length=1)


class RegisterIn(BaseModel):
    nickname: str = ""
    phone: str = ""
    email: str = ""
    password: str = Field(min_length=1)
    inviteCode: str = ""


class ProviderIn(BaseModel):
    provider: str = Field(pattern="^(weixin|alipay|toutiao)$")


class ProfileIn(BaseModel):
    nickname: str | None = None
    avatar: str | None = None
    phone: str | None = None
    email: str | None = None
    gender: str | None = None
    birthday: str | None = None
    bio: str | None = None


class AdminLoginIn(BaseModel):
    account: str = Field(min_length=1)
    password: str = Field(min_length=1)


class CartIn(BaseModel):
    goodsId: str
    spec: str = ""
    qty: int = Field(default=1, ge=1, le=99)


class CartPatchIn(BaseModel):
    qty: int | None = Field(default=None, ge=1, le=99)
    selected: bool | None = None


class OrderItemIn(BaseModel):
    goodsId: str
    spec: str = ""
    qty: int = Field(default=1, ge=1, le=99)


class OrderCreateIn(BaseModel):
    items: list[OrderItemIn]
    address: dict | None = None
    addressId: str = ""
    remark: str = ""
    couponId: str = ""
    theme: str = "shiye"


class AddressIn(BaseModel):
    id: str = ""
    receiver: str = Field(min_length=1, max_length=32)
    phone: str = Field(min_length=5, max_length=32)
    region: str = ""
    detail: str = Field(min_length=1, max_length=255)
    tag: str = "家"
    isDefault: bool = False


class RefundIn(BaseModel):
    reason: str = "不想要了"
    description: str = ""


class ReviewItemIn(BaseModel):
    goodsId: str
    spec: str = ""
    rating: int = Field(default=5, ge=1, le=5)
    content: str = ""
    images: list[str] = []


class ReviewCreateIn(BaseModel):
    rating: int = 5
    content: str = ""
    spec: str = ""
    items: list[ReviewItemIn] = []


class ReviewFollowUpIn(BaseModel):
    content: str = ""
    images: list[str] = []


class RechargeIn(BaseModel):
    amount: float = Field(gt=0, le=100000, description="充值金额（元）")


class WithdrawIn(BaseModel):
    amount: float = Field(gt=0, le=100000, description="提现金额（元）")


class ExchangeIn(BaseModel):
    points: int = Field(gt=0, description="兑换使用的积分")
