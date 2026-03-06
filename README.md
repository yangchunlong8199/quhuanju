# 趣换居 - 兴趣驱动换房旅居平台

> 基于《趣换居-网站开发PRD》开发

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
├── frontend/           # Next.js 前端
├── backend/            # Fastify 后端
├── docker-compose.yml  # 本地开发环境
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
npm run dev
```

默认: http://localhost:3001

### 3. 前端

```bash
cd frontend
npm install
npm run dev
```

默认: http://localhost:3000

### 4. 环境变量

复制 `backend/.env.example` 为 `backend/.env`，填写必要配置。

## 文档

- [用户流程图](docs/用户流程图.md)
- [信息架构](docs/信息架构与站点地图.md)
- [技术架构](docs/技术架构文档.md)
- [数据库设计](docs/数据库设计.md)
- [API 文档](docs/openapi.yaml)
