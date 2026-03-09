# 趣换居 - 兴趣驱动换房旅居平台

> 基于《趣换居-网站开发PRD》开发

## 环境要求

- **Node.js** 20 LTS（推荐）
- **pnpm/npm** 任意
- **Docker**（本地开发数据库）

## 项目结构

```
quhuanju/
├── docs/               # 设计文档
│   ├── 用户流程图.md
│   ├── 信息架构与站点地图.md
│   ├── 技术架构文档.md
│   ├── 数据库设计.md
│   ├── openapi.yaml
│   ├── 第三方服务方案.md
│   └── Git分支策略与代码规范.md
├── frontend/           # Next.js 16 前端
├── backend/            # Fastify 5 后端 (ESM)
├── docker-compose.yml  # 本地开发环境
├── .github/workflows/  # CI
└── README.md
```

## 快速开始

### 1. 启动本地服务（PostgreSQL + Redis）

```bash
docker-compose up -d
```

### 2. 后端

```bash
cd backend
npm install
cp .env.example .env   # 按需编辑
npm run dev
```

默认: http://localhost:3001

### 3. 前端

```bash
cd frontend
npm install
cp .env.example .env.local   # 按需编辑，填入 NEXT_PUBLIC_API_BASE_URL
npm run dev
```

默认: http://localhost:3000

### 4. 环境变量

| 位置 | 说明 |
|------|------|
| `backend/.env` | 数据库、Redis、JWT、短信、高德 Key |
| `frontend/.env.local` | `NEXT_PUBLIC_API_BASE_URL`、`NEXT_PUBLIC_AMAP_KEY` |

复制 `backend/.env.example` 为 `backend/.env`，复制 `frontend/.env.example` 为 `frontend/.env.local`。

## 联调约定

- 前端通过 `NEXT_PUBLIC_API_BASE_URL` 调用后端 API（默认 `http://localhost:3001`）
- API BasePath 为 `/api/v1`
- 后端已配置 CORS，支持 `localhost:3000`

## 开发规范

- 提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/)
- 提交前自动运行 Prettier + lint-staged
- 根目录 `npm run format` 可格式化全项目

## 文档

- [用户流程图](docs/用户流程图.md)
- [信息架构](docs/信息架构与站点地图.md)
- [技术架构](docs/技术架构文档.md)
- [数据库设计](docs/数据库设计.md)
- [API 文档](docs/openapi.yaml)
- [SEO 与 sitemap 规划](docs/SEO与sitemap规划.md)
- [日志与监控规范](docs/日志与监控规范.md)
