# 🌿 FinVibe | 现代极简个人资产管理与记账系统

FinVibe 是一款专为极简主义者设计的全栈个人资产管理与多维度记账系统。项目界面摒弃了传统财务软件的沉闷感，全面贯彻**大圆角卡片（16px）**、**柔和微阴影**以及**高质感鼠尾草绿（#5F8575）**的现代呼吸感视觉流。

通过高效的全栈分层架构，系统实现了用户数据完全隔离、高并发原子化记账对冲，以及多维度的资产走势数据可视化。

---

## 🛠️ 全栈技术蓝图

| 层级 | 技术栈 |
|------|--------|
| **前端 (Frontend)** | Vue 3 (Composition API) + Vite + Pinia + Element Plus (定制主题) + Axios + ECharts |
| **后端 (Backend)** | Node.js + Express (Controller-Model-Route 分层) + JWT 认证 |
| **数据库 (Database)** | MySQL 8.0 + Sequelize ORM（声明式事务控制） |

---

## 🗺️ 项目功能全景地图

### 1. 用户与安全中心
- [x] **用户注册**：使用 `bcryptjs` 进行 10 次盐拌哈希加密，密码安全不上线。
- [x] **用户登录**：签发 24 小时高安全性 JWT 访问凭证。
- [x] **状态持久化**：路由守卫（Router Guard）拦截未登录态，结合本地存储与 Pinia 动态唤醒用户 Profile。
- [x] **安全登出**：一键无状态清除凭证，安全防篡改。

### 2. 资产账户管理（核心卡片区）
- [x] **资产大盘**：动态聚合查询统计总资产、总负债及净资产。
- [x] **多钱包矩阵**：以流式 Grid 布局展示微信、支付宝、银行卡等资产卡片。
- [x] **视觉解耦定制**：支持自选账户类型，并能通过颜色选择器为每个账户卡片定制专属背景色。

### 3. 流式记账管理
- [x] **原子化记账**：引入 Sequelize 数据库事务。记支出自动扣减余额，记收入自动增加，若操作失败数据 100% 回滚。
- [x] **反向对冲撤销**：删除历史账单时，系统自动触发对冲机制，将对应的账户余额完美复原。
- [x] **多维流水表格**：多表联查分页列表，支持按月份、按交易类型高级筛选。
- [x] **自定义分类**：系统公共预置分类与用户私有分类相结合。

### 4. 数据分析看板（可视化区）
- [x] **本月收支漏斗**：结余率、预算消耗进度直观看板。
- [x] **消费结构分析**：基于 ECharts 渲染的消费分类南丁格尔玫瑰图。
- [x] **资产趋势折线图**：按时间轴动态展示净资产水位波动趋势面积图。
- [x] **大额消费排行榜**：TOP 5 消费杀手自动抓取。

---

## 📂 项目物理目录结构

```
FinVibe/
├── .gitignore             # Git 忽略配置（隔离 node_modules、.env、构建产物等）
├── README.md              # 项目主说明文档
│
├── DB/                    # ── 数据库脚本 ──
│   └── asset_management.sql  # 完整 DDL 建表脚本
│
├── backend/               # ── 后端服务模块 (Node.js + Express) ──
│   ├── .env               # 敏感环境变量（存放数据库密码、JWT 密钥，严禁提交）
│   ├── .env.example       # 环境变量示例模板
│   ├── server.js          # 后端服务主入口
│   ├── app.js             # Express 应用实例
│   ├── package.json       # 后端依赖与运行脚本
│   │
│   ├── config/
│   │   └── db.js          # Sequelize 初始化 + MySQL 连接池配置
│   │
│   ├── middleware/
│   │   └── auth.js        # JWT 权限拦截与 Token 解析校验中间件
│   │
│   ├── models/            # 数据模型层 (ORM)
│   │   ├── User.js        # 用户模型 (users 表)
│   │   ├── Account.js     # 资产账户模型 (accounts 表)
│   │   ├── Category.js    # 账单分类模型 (categories 表)
│   │   └── Transaction.js # 流水明细模型 (transactions 表)
│   │
│   ├── controllers/       # 控制器层（核心业务逻辑）
│   │   ├── authController.js         # 注册、登录、个人资料
│   │   ├── accountController.js      # 账户 CRUD + 资产汇总
│   │   ├── categoryController.js     # 分类管理
│   │   ├── transactionController.js  # 原子化记账 + 对冲撤销 + 分页查询
│   │   └── analyticsController.js    # 看板数据分析
│   │
│   ├── routes/            # 路由分发层 (RESTful API)
│   │   ├── auth.js         # /api/auth/*
│   │   ├── accounts.js     # /api/accounts/*
│   │   ├── categories.js   # /api/categories/*
│   │   ├── transactions.js # /api/transactions/*
│   │   └── analytics.js    # /api/analytics/*
│   │
│   └── services/
│       └── categoryService.js  # 默认分类预设服务
│
└── frontend/              # ── 前端模块 (Vue 3 + Vite) ──
    ├── .env.development   # 开发环境变量 (API 地址)
    ├── index.html         # SPA 入口 HTML
    ├── vite.config.js     # Vite 配置（别名、按需引入、SCSS 主题注入）
    ├── package.json       # 前端依赖与脚本
    │
    ├── dist/              # 生产构建产物
    └── src/
        ├── App.vue        # 根组件（路由视图 + 自动恢复登录态）
        ├── main.js        # 前端入口（挂载 Pinia/Router/Element Plus）
        │
        ├── api/           # 网络请求封装
        │   ├── auth.js
        │   ├── accounts.js
        │   ├── transactions.js
        │   ├── categories.js
        │   └── analytics.js
        │
        ├── components/
        │   └── CommonCard.vue  # 16px 圆角 + hover 浮起卡片组件
        │
        ├── router/
        │   └── index.js   # 路由表 + 登录守卫
        │
        ├── store/         # Pinia 状态管理
        │   ├── user.js    # 用户登录态 + Token
        │   └── finance.js # 财务数据状态
        │
        ├── styles/
        │   ├── global.scss   # 全局样式 Reset
        │   └── element.scss  # Element Plus 主题覆盖（鼠尾草绿）
        │
        ├── utils/
        │   └── request.js # Axios 实例封装（自动注入 Token，统一拦截错误）
        │
        └── views/
            ├── Login.vue      # 登录/注册页面
            └── Dashboard.vue  # 主控面板（资产汇总 + 收支分析 + 流水表格）
```

---

## 🗄️ 数据库表结构

| 表名 | 说明 | 核心字段 |
|------|------|----------|
| `users` | 用户表 | id, username, password, nickname, avatar |
| `accounts` | 资产账户表 | id, user_id, name, type(现金/银行/信用卡/投资/其他), balance, currency, color |
| `categories` | 账单分类表 | id, user_id, name, type(收入/支出), icon |
| `transactions` | 流水明细表 | id, user_id, account_id, category_id, type, amount, note, occurred_at |

> 完整建表 SQL 参见 `DB/asset_management.sql`。

---

## ⚡ 快速开始指南

### 前置环境要求

| 工具 | 最低版本 | 说明 |
|------|----------|------|
| **Node.js** | >= 18.0.0 | 后端运行环境 |
| **npm** | >= 9.0.0 | 包管理器 |
| **MySQL** | >= 8.0 | 数据库 |

---

### 第一步：克隆项目

```bash
git clone <your-repo-url>
cd FinVibe
```

---

### 第二步：初始化数据库

1. 启动 MySQL 服务，使用客户端（如 Navicat、DataGrip 或命令行）连接到 MySQL。
2. 创建数据库：

```sql
CREATE DATABASE IF NOT EXISTS asset_management DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. 导入表结构（可选，后端启动时会通过 Sequelize 自动建表）：

```bash
mysql -u root -p asset_management < DB/asset_management.sql
```

---

### 第三步：配置并启动后端

```bash
# 1. 进入后端目录
cd backend

# 2. 复制环境变量模板并填写你的配置
cp .env.example .env
# 编辑 .env，填入你的 MySQL 用户名、密码和自定义 JWT_SECRET

# 3. 安装依赖
npm install

# 4. 启动开发服务器（使用 nodemon 热重载，默认端口 3000）
npm run dev

# 生产环境启动
npm start
```

启动后控制台会输出：`✅ Server is running on port 3000`，并自动同步数据库表结构。

---

### 第四步：配置并启动前端

```bash
# 1. 打开新终端，进入前端目录
cd frontend

# 2. 安装依赖
npm install

# 3. 启动 Vite 开发服务器（默认端口 5173）
npm run dev
```

启动后浏览器访问 `http://localhost:5173` 即可看到登录页面。

> **注意**：前端的 API 请求默认代理到 `http://localhost:3000`，配置在 `frontend/.env.development` 中。如需修改后端地址，编辑该文件中的 `VITE_API_BASE_URL`。

---

### 第五步：开始使用

1. 在登录页切换到"注册"标签，创建一个新账号。
2. 登录后进入主控面板，系统已自动为你创建了 8 个默认分类（餐饮、购物、交通、居住、数码 / 薪资、副业、理财收益）。
3. 点击"+"添加你的资产账户（如微信零钱、招商银行储蓄卡等）。
4. 在记账区选择账户、分类、输入金额，即可完成一笔原子化流水记录。
5. 主控面板的图表区会实时展示消费分析、资产趋势与排行榜。

---

### 生产构建

```bash
# 进入前端目录
cd frontend

# 构建生产包
npm run build

# 构建产物位于 frontend/dist/，可直接部署到 Nginx 等静态服务器
```

---

## 🔐 安全注意事项

- **`.env` 文件绝不能提交到 Git**。`.gitignore` 已配置忽略该文件，`.env.example` 作为模板供团队参考。
- 生产环境请务必更换 `.env` 中的 `JWT_SECRET` 为强随机字符串。
- 数据库密码请勿使用弱密码，建议在生产环境使用专用数据库用户并限制权限。

---

## 📄 开源协议

MIT License
