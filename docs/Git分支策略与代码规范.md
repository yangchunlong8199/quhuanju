# 趣换居 - Git 分支策略与代码规范

> 阶段一产出

---

## 1. 分支策略（Git Flow 简化版）

```
main          ----●-----●-----●-----●-----  (生产)
                    \     \     /
release/x.x  --------●-----●-----●-----     (发布分支)
                      \   \   /
develop      ---------●---●---●---●---●---  (开发主分支)
                       \ / \ / \ /
feature/xxx  -----------●---●---●-----     (功能分支)
```

| 分支 | 说明 | 保护 |
|------|------|------|
| **main** | 生产环境，仅从 release 合并 | 禁止直接 push |
| **develop** | 开发主分支 | 需 PR |
| **release/x.x** | 发布分支，如 release/1.0 | 仅 Bug 修复 |
| **feature/xxx** | 功能分支，如 feature/auth | 从 develop 拉取，开发完成后 PR 回 develop |
| **fix/xxx** | 修复分支 | 从 develop 或 release 拉取 |

### 命名规范

- 功能：`feature/模块-简短描述`，如 `feature/auth-login`
- 修复：`fix/问题描述`，如 `fix/listing-calendar`
- 发布：`release/版本号`，如 `release/1.0`
- 紧急修复：`hotfix/问题描述`

---

## 2. 提交信息规范（Conventional Commits）

```
<type>(<scope>): <subject>

<body>（可选）

<footer>（可选）
```

**type**：
- `feat`: 新功能
- `fix`: 修复
- `docs`: 文档
- `style`: 格式（不影响逻辑）
- `refactor`: 重构
- `test`: 测试
- `chore`: 构建、配置等

**示例**：
```
feat(auth): 实现手机验证码登录
fix(listings): 修复日历选择器时区问题
docs(api): 更新 openapi 文档
```

---

## 3. 代码规范

### 3.1 通用

- 使用 TypeScript，严格模式
- 2 空格缩进
- 单引号
- 行宽建议 100，可配置 Prettier 自动格式化

### 3.2 前端（Next.js / React）

- 组件文件：PascalCase，如 `ListingCard.tsx`
- 工具/ hooks：camelCase，如 `useAuth.ts`
- 组件优先函数式 + Hooks
- Props 使用 interface 定义类型

### 3.3 后端（Node / Fastify）

- 路由文件：kebab-case，如 `swap-requests.ts`
- 服务/工具：camelCase
- 统一错误响应格式
- API 路由以 `/api/v1` 为前缀

### 3.4 数据库

- 表名：小写复数，如 `users`, `swap_requests`
- 字段：snake_case
- 主键统一为 `id`

---

## 4. PR 规范

- 标题遵循 Conventional Commits
- 描述中说明改动点、测试情况
- 需至少 1 人 Code Review
- CI 通过后可合并

---

## 5. 工具推荐

| 用途 | 工具 |
|------|------|
| 格式化 | Prettier |
| Lint | ESLint |
| 提交检查 | husky + lint-staged |
| Commit 检查 | commitlint |
