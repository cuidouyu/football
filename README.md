# ⚽ 校园足球校队展示网站

一个酷炫的校园足球社区平台，展示各学校的校队主页、队员介绍和比赛动态。采用暗色绿茵主题、毛玻璃设计和丰富的动画效果，让你每天都有想上来看的冲动。

## ✨ 功能特色

### 🏠 酷炫首页
- **Hero 动画**：浮动光效 + 渐入标语，视觉冲击力强
- **数字滚动统计**：校队数、队员数、比赛数动态计数
- **明星校队展示**：卡片交错出现动画，悬浮发光效果
- **赛况速报**：比分数字放大入场，最新比赛一目了然

### 🔐 认证系统
- **三步注册**：输入邮箱 → 接收验证码 → 设置密码和昵称
- **密码登录**：注册后可直接用邮箱+密码登录
- **找回密码**：通过邮箱验证码重置密码
- **安全防护**：验证码 60 秒冷却、10 分钟过期、bcrypt 密码加密

### 👥 校队管理
- **创建校队**：填写队名、学校名、Logo 和简介
- **唯一约束**：每所学校只能创建一个校队，学校名不可重复
- **编辑信息**：随时修改校队资料

### 🏃 队员管理
- **添加队员**：姓名、位置（门将/后卫/中场/前锋）、号码、照片
- **位置分组**：校队主页按位置分组展示队员
- **号码唯一**：同队内号码不可重复

### 🏆 比赛动态
- **发布比赛**：支持多图上传、比分记录、视频链接、文字描述
- **比赛详情**：大比分展示、图片网格、比赛时间线
- **编辑/删除**：完整 CRUD 操作

### 🎨 视觉设计
- 暗色主题 + 绿色（pitch）强调色
- 毛玻璃效果（backdrop-blur）
- 渐变文字 + 发光边框悬浮效果
- 足球场纹理背景
- 完整响应式布局（移动端汉堡菜单）
- Framer Motion 动画驱动

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| **Next.js 14** | 全栈框架（App Router） |
| **TypeScript** | 类型安全 |
| **Tailwind CSS** | 样式系统 + 自定义主题 |
| **Framer Motion** | 动画库 |
| **Prisma** | ORM + SQLite 数据库 |
| **NextAuth.js** | JWT 认证 |
| **bcryptjs** | 密码哈希 |
| **Lucide React** | 图标库 |
| **React Hook Form + Zod** | 表单管理 + 校验 |

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm

### 安装步骤

```bash
# 1. 进入项目目录
cd football

# 2. 安装依赖
npm install

# 3. 初始化数据库（创建 SQLite 文件 + 表结构）
npx prisma db push

# 4.（可选）填充种子数据
npm run db:seed

# 5. 启动开发服务器
npm run dev
```

启动后访问 http://localhost:3000

### 环境变量

项目根目录需要 `.env` 文件：

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

## 📁 项目结构

```
football/
├── prisma/
│   ├── schema.prisma       # 数据库模型定义
│   └── seed.ts             # 种子数据
├── public/
│   └── uploads/            # 上传文件存储
├── src/
│   ├── app/
│   │   ├── (auth)/         # 认证相关页面（无导航栏）
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── forgot-password/
│   │   ├── (main)/         # 主要页面（带导航栏+页脚）
│   │   │   ├── teams/
│   │   │   ├── members/
│   │   │   └── matches/
│   │   ├── api/            # API 路由
│   │   │   ├── auth/
│   │   │   ├── teams/
│   │   │   ├── members/
│   │   │   ├── matches/
│   │   │   ├── send-code/
│   │   │   ├── verify-code/
│   │   │   ├── register/
│   │   │   ├── reset-password/
│   │   │   └── upload/
│   │   ├── layout.tsx      # 根布局
│   │   ├── page.tsx        # 首页
│   │   └── globals.css     # 全局样式
│   ├── components/
│   │   ├── layout/         # 布局组件（Navbar, Footer）
│   │   └── Providers.tsx   # 全局 Provider
│   ├── hooks/
│   │   └── useAuth.ts      # 认证 Hook
│   ├── lib/
│   │   ├── auth.ts         # NextAuth 配置
│   │   ├── prisma.ts       # Prisma 客户端
│   │   ├── utils.ts        # 工具函数
│   │   └── constants.ts    # 常量定义
│   └── types/
│       └── index.ts        # 类型定义
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## 🧪 测试账号

种子数据预设了 4 个测试账号，密码均为 `123456`：

| 邮箱 | 校队 | 学校 |
|------|------|------|
| zhangsan@school.com | 猛虎队 | 北京一中 |
| lisi@school.com | 飞龙队 | 上海实验中学 |
| wangwu@school.com | 旋风队 | 广州育才中学 |
| zhaoliu@school.com | 雄鹰队 | 深圳外国语学校 |

## 📊 数据库模型

- **User** — 用户（邮箱、密码哈希、昵称）
- **VerificationCode** — 验证码（6位码、10分钟有效）
- **Team** — 校队（队名、学校名`唯一`、Logo、简介、创建者`唯一`）
- **Member** — 队员（姓名、位置、号码`队内唯一`、照片、简介）
- **Match** — 比赛（标题、对手、比分、图片、视频、内容）

## 📝 可用脚本

```bash
npm run dev        # 启动开发服务器
npm run build      # 构建生产版本
npm run start      # 启动生产服务器
npm run lint       # 代码检查
npm run db:push    # 同步数据库结构
npm run db:seed    # 填充种子数据
npm run db:studio  # 打开 Prisma Studio 可视化管理数据库
```

## 📌 说明

- 邮箱验证码目前为**模拟模式**，验证码会打印在终端控制台中
- 上传的文件存储在 `public/uploads/` 目录
- 数据库使用 SQLite，无需额外安装数据库服务
