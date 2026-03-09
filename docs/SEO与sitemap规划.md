# 趣换居 - SEO 与 sitemap 规划

> 阶段一产出，供第二阶段实现参考

---

## 1. 页面 SEO 优先级

| 页面                | 路由           | SEO 优先级 | 备注                      |
| ------------------- | -------------- | ---------- | ------------------------- |
| 首页                | /              | 高         | 搜索入口、活动推荐        |
| 列表                | /listings      | 中         | 支持 city、dates 等 query |
| 房源详情            | /listings/[id] | 高         | 每房源独立 URL            |
| 活动列表            | /events        | 高         | 活动聚合                  |
| 活动详情            | /events/[id]   | 高         | 每活动独立 URL            |
| 个人主页            | /users/[id]    | 中         | 用户 UGC 展示             |
| 登录/注册/换房/消息 | -              | 否         | 需登录，不做 SEO          |

---

## 2. meta 规范

- **title**：`页面标题 - 趣换居`
- **description**：约 150 字内，含关键词
- **og:image**：分享图，建议 1200x630
- **canonical**：列表页带 query 时需规范 canonical

---

## 3. sitemap 规划

- **sitemap.xml**：`/sitemap.xml`
- 包含：首页、列表页、活动列表页、房源详情（批量）、活动详情（批量）、用户主页（可选）
- 更新频率：首页/列表每日；详情按更新频率

---

## 4. robots.txt

```
User-agent: *
Allow: /
Disallow: /account
Disallow: /messages
Disallow: /swap-requests
Disallow: /login
Disallow: /signup
Sitemap: https://quhuanju.com/sitemap.xml
```

---

## 5. 实现时机（第二阶段）

- 房源/活动详情页完成后，再实现 sitemap 动态生成
- 优先保证首页、列表、详情页的 meta 和 SSR
