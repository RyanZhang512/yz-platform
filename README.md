# 义诊平台（Web）

面向线下义诊场景的分诊、接诊、发药与管理系统。前端/后端统一在 Next.js 中实现，支持 PC Web 与 H5。

## 本地开发（无 Docker）

```bash
# 在项目目录下
npm install
npm run dev
```

访问 `http://localhost:3000` 预览。

> 若 `npm run dev` 报 `spawn EPERM`（系统阻止 fork），请改用：
> ```bash
> npm run dev:custom
> ```
> 该模式使用 `dev-server.js` 直接启动，不依赖 fork。

## Docker 一键启动（推荐）

```bash
docker compose up --build
```

- 应用: `http://localhost:3000`
- 数据库: `localhost:5432`

## 目录说明

- `src/app` 页面与 API
- `src/components` 共享组件
- `src/lib/db.ts` 数据库连接
- `db/init.sql` 初始化表结构
- `docker-compose.yml` 本地/线上一致部署

## 读卡器接入说明（Web 方式）

分诊台必须在 **装有读卡器服务的 PC** 上访问系统，通过 WebSocket 读取身份证/社保卡。

- 读卡服务地址：`ws://127.0.0.1:36669/`
- 身份证读取：bizcode=2001
- 社保卡读取：bizcode=1001

移动端 H5 不能直接访问本机读卡服务，仅用于扫码与查看。
