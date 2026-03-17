# 🗂️ Todo Team - 团队协作任务管理系统

多人协作的待办/任务管理系统，支持任务看板、任务分配、用户管理等。

## 功能特性

- 👥 用户注册登录
- 📋 项目管理
- 📊 任务看板（Kanban）
- ✅ 任务分配
- 🔐 角色权限管理

## 技术栈

- **前端**: React + TypeScript + TailwindCSS
- **后端**: Node.js + Express
- **数据库**: PostgreSQL + Prisma
- **认证**: JWT

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 开发团队

- 尚书 (shangshu): 总调度
- 户部 (hubu): 前端
- 吏部 (libu): 后端
- 兵部 (bingbu): 数据库

---

## 📈 开发进度

| 模块 | 状态 | 说明 |
|------|------|------|
| 数据库设计 | ✅ 完成 | Prisma schema 已定义 User/Project/Board/Task 模型 |
| 前端开发 | ✅ 完成 | 登录/注册/首页/看板/任务管理全部完成 |
| 后端 API | ✅ 完成 | 认证/项目/看板/任务 API 全部实现 |
| 测试 | ⏳ 待开始 | 待开始 |

### 各组进度详情

#### 户部 (前端)
- [x] 项目初始化 (React + TypeScript + TailwindCSS)
- [x] 登录页面 Login.tsx
- [x] 注册页面 Register.tsx
- [x] 首页 Home.tsx (包含项目管理、看板视图、任务管理)
- [x] API 封装 api/index.ts
- [x] 认证 Hook useAuth.ts
- [x] 类型定义 types/index.ts
- [x] 任务看板组件 ✅
- [x] 项目管理页面 ✅

#### 吏部 (后端)
- [x] Express 基础框架搭建
- [x] 用户认证 API (注册/登录)
- [x] 项目管理 API
- [x] 看板管理 API
- [x] 任务管理 API

#### 兵部 (数据库)
- [x] 数据库建模
- [x] Prisma Schema 定义
- [x] 数据库迁移 (待配置 DATABASE_URL 后执行)
- [ ] 种子数据 (可选)

#### 测试
- [ ] 单元测试
- [ ] 集成测试
- [ ] E2E 测试