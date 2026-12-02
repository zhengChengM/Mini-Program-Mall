# 拾野商城 · 全栈使用文档

> 移动端（uni-app）+ PC 中后台（Vue3）+ Python 服务端（FastAPI + SQLite）
> 最后更新：2026-10-29

---

## 一、目录结构

```
小程序商城/
├─ API/                  ← Python 服务端（本目录）
│  ├─ app/
│  │  ├─ api/            路由层：auth.py（账户）、mall.py（移动端）、admin.py（后台）
│  │  ├─ core/           config / security / deps
│  │  ├─ db/             session / init_db / seed（建表+灌种子数据）
│  │  ├─ models/         ORM 模型（19 张表）
│  │  ├─ services/       序列化与业务逻辑
│  │  └─ main.py         应用入口（CORS、异常、静态资源、路由挂载）
│  ├─ data/mall.db       SQLite 数据库（首次启动自动生成）
│  ├─ .env               本地开发配置
│  ├─ requirements.txt   Python 依赖
│  ├─ start.ps1          一键启动服务端（建 venv + 装依赖 + 起服务，端口 8200）
│  └─ start-all.ps1      一键启动三端（服务端 + PC 后台 + 移动端 H5）
│
├─ APP/                  ← 移动端（uni-app + Vue3）
└─ PC/                   ← PC 中后台（Vue3 + Vite）
```

---

## 二、环境要求

| 组件 | 版本 | 说明 |
|---|---|---|
| Python | 3.12+ | 服务端运行环境 |
| Node.js | 18+ | 前端构建 |
| 浏览器 | 现代浏览器 | PC 后台、移动端 H5 |

> 本项目已在本机安装 Python 3.12.10，并在 `API/.venv` 下创建了虚拟环境与依赖。

---

## 三、启动步骤

### 0. 一键启动（推荐）

在项目根目录或 `API/` 下执行：

```powershell
cd C:\Users\Administrator\Desktop\小程序商城

.\start-all.ps1                 # 三端全启（默认）
.\start-all.ps1 -Mode back      # 只启 API 服务端
.\start-all.ps1 -Mode front     # 只启 PC 后台 + 移动端 H5
```

脚本会为每个服务打开独立 PowerShell 窗口；前端目录缺少 `node_modules` 时自动执行 `npm install`；关闭对应窗口即停止该服务。

也可以按下面的方式手动逐个启动。

### 1. 启动服务端（必须先启动）

服务端默认监听 **8200** 端口，数据库 `API/data/mall.db`，首次启动会自动建表并灌入演示数据。

**方式 A：一键脚本（推荐）**

```powershell
cd C:\Users\Administrator\Desktop\小程序商城\API
.\start.ps1
```

**方式 B：手动启动**

```powershell
cd C:\Users\Administrator\Desktop\小程序商城\API
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8200 --reload
```

启动成功后访问：
- 健康检查：http://127.0.0.1:8200/health
- 接口文档（Swagger）：http://127.0.0.1:8200/docs
- 接口根：http://127.0.0.1:8200/api/v1

### 2. 启动 PC 中后台

```powershell
cd C:\Users\Administrator\Desktop\小程序商城\PC
npm install        # 首次运行需安装依赖
npm run dev
```

打开浏览器访问终端输出的本地地址（默认 http://localhost:5173）。

`PC/.env.development` 已配置服务端地址：

```
VITE_API_BASE=http://127.0.0.1:8200
```

### 3. 启动移动端（H5 模式）

```powershell
cd C:\Users\Administrator\Desktop\小程序商城\APP
npm install        # 首次运行需安装依赖
npm run dev:h5
```

打开浏览器访问终端输出的本地地址。

`APP/.env.development` 已配置服务端地址：

```
VITE_API_BASE=http://127.0.0.1:8200
```

> 移动端也可通过 HBuilderX 运行到微信小程序 / App，只要保证服务端可达即可。

---

## 四、测试账号

### PC 中后台

| 账号 | 密码 | 角色 |
|---|---|---|
| `admin` | `shiye2026` | 超级管理员 |
| `lin.xm` | `shiye2026` | 运营 |
| `zhou.ye` | `shiye2026` | 客服 |

登录页点击「填入演示账号」可快速填充 `admin / shiye2026`。

### 移动端

| 登录方式 | 操作 |
|---|---|
| 手机号登录 | 输入任意 11 位手机号，验证码填 `1234`；**首次登录会自动创建账号** |
| 邮箱登录 | 输入任意邮箱 + 6 位以上密码；首次登录会自动注册 |
| 第三方登录 | 点击「微信 / 支付宝 / 抖音」图标，模拟授权后直接登录 |

演示用户资料：
- 手机号 `13800001086`（已预置，密码任意）
- 昵称「山野来客」，等级 Lv.2，钱包余额 ¥328.5，1260 积分，5 笔订单

---

## 五、核心接口一览

所有接口前缀：`/api/v1`，统一响应体 `{ code, message, data }`，`code=0` 为成功。

### 移动端

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/auth/register` | 注册 |
| POST | `/auth/login` | 账号密码登录 |
| POST | `/auth/provider` | 第三方登录 |
| GET  | `/auth/me` | 当前用户信息 |
| GET  | `/mall/home` | 首页数据 |
| GET  | `/mall/categories` | 分类列表 |
| GET  | `/mall/goods` | 商品列表（支持 keyword/category/sort/price/services 筛选） |
| GET  | `/mall/goods/{id}` | 商品详情 |
| GET  | `/mall/goods/{id}/comments` | 商品评价 |
| GET  | `/mall/coupons` | 优惠券列表 |
| GET  | `/mall/orders` | 我的订单 |
| POST | `/mall/orders` | 提交订单 |
| POST | `/mall/orders/{id}/pay` | 模拟支付 |
| POST | `/mall/orders/{id}/cancel` | 取消订单 |
| POST | `/mall/orders/{id}/confirm` | 确认收货 |
| POST | `/mall/orders/{id}/refund` | 申请退款 |
| POST | `/mall/orders/{id}/review` | 评价订单 |
| GET  | `/mall/wallet` | 钱包 |
| GET  | `/mall/promotion` | 推广中心 |
| GET/POST/PATCH/DELETE | `/mall/cart` | 购物车增删改查 |
| GET/POST | `/mall/favorites` | 收藏列表 / 切换收藏 |

### PC 后台

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/admin/auth/login` | 后台登录 |
| GET  | `/admin/bootstrap` | 一次拉取全量后台数据 |
| GET  | `/admin/dashboard` | 经营看板（指标/趋势/品类占比/热销/待办） |
| POST | `/admin/goods` | 新增 / 保存商品 |
| POST | `/admin/goods/status` | 批量上下架 |
| DELETE | `/admin/goods?ids=...` | 批量删除商品 |
| POST | `/admin/categories` | 新增 / 保存分类 |
| DELETE | `/admin/categories/{id}` | 删除分类 |
| POST | `/admin/categories/{id}/move` | 分类排序 |
| POST | `/admin/orders/{id}/ship` | 订单发货 |
| POST | `/admin/orders/{id}/refund/approve` | 同意退款 |
| POST | `/admin/orders/{id}/refund/reject` | 驳回退款 |
| POST | `/admin/coupons` | 新增 / 保存优惠券 |
| POST | `/admin/coupons/{id}/toggle` | 启用 / 暂停优惠券 |
| DELETE | `/admin/coupons/{id}` | 删除优惠券 |
| POST | `/admin/reviews/{id}/reply` | 回复评价 |
| POST | `/admin/reviews/{id}/status` | 审核评价 |
| DELETE | `/admin/reviews/{id}` | 删除评价 |
| PUT  | `/admin/content` | 保存首页内容 |
| GET/PUT | `/admin/settings` | 店铺设置 / 后台账号管理 |
| POST | `/admin/reset-demo` | 重置演示数据 |

---

## 六、关键业务流程

### 下单闭环
移动端加购 → 购物车结算（选优惠券）→ 创建订单 → 模拟支付 → 待发货 → 后台发货 → 确认收货 → 评价

### 退款闭环
移动端申请退款 → 后台「退款审批」同意/驳回 → 订单状态流转为「已退款」或恢复「已完成」

### 后台数据同步
所有商品、分类、订单、会员、优惠券、评价、内容、设置的变更直接写入 SQLite，移动端与后台共享同一份数据，实时联动。

---

## 七、配置说明

服务端配置文件 `API/.env`：

| 变量 | 默认值 | 说明 |
|---|---|---|
| `HOST` | `0.0.0.0` | 监听地址 |
| `PORT` | `8200` | 监听端口 |
| `DATABASE_URL` | `sqlite:///./data/mall.db` | 数据库连接串，可改为 MySQL |
| `JWT_SECRET` | `shiye-local-dev-secret-please-change` | JWT 密钥，上线务必替换 |
| `JWT_EXPIRE_MINUTES` | `10080` | Token 有效期（分钟） |
| `CORS_ORIGINS` | `*` | 允许的跨域来源 |
| `AUTO_SEED` | `true` | 首次启动自动导入演示数据 |

> 切换数据库只需修改 `DATABASE_URL`，例如 MySQL：
> `mysql+pymysql://root:123456@127.0.0.1:3306/shiye?charset=utf8mb4`

---

## 八、常见问题

**Q：启动服务端报端口被占用？**
A：修改 `API/.env` 中的 `PORT`，同时修改 `APP/.env.development` 与 `PC/.env.development` 的 `VITE_API_BASE` 端口。

**Q：移动端提示「网络连接失败」？**
A：确认服务端已启动；真机调试时把 `127.0.0.1` 改为电脑局域网 IP（如 `192.168.x.x`）。

**Q：想清空所有数据重新开始？**
A：删除 `API/data/mall.db` 后重启服务端，或在 PC 后台「系统设置」点击「恢复演示数据」。

**Q：后台账号密码忘了？**
A：所有后台账号默认密码均为 `shiye2026`；可在「系统设置 → 成员管理」修改或删除账号。

**Q：移动端手机号登录收不到验证码？**
A：演示环境验证码固定为 `1234`，无需真实短信。

---

## 九、技术栈

- 服务端：FastAPI + SQLAlchemy 2.0 + Pydantic + PyJWT + SQLite
- PC 后台：Vue 3 + Vite + Pinia + Vue Router + Element Plus 风格组件
- 移动端：uni-app + Vue 3 + Pinia

