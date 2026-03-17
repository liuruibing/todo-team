# 📋 Todo Team - 需求规格说明书

## 1. 项目概述

- **项目名称**: Todo Team - 团队协作任务管理系统
- **项目类型**: Web 应用 (SPA + REST API)
- **核心功能**: 多人协作的待办/任务管理，支持任务看板、任务分配、团队管理
- **目标用户**: 团队成员、项目经理、产品经理

---

## 2. 功能列表

### 2.1 用户模块
- [ ] 用户注册（邮箱、密码、姓名）
- [ ] 用户登录（JWT token 认证）
- [ ] 个人资料查看与修改
- [ ] 登出功能

### 2.2 项目模块
- [ ] 创建项目（名称、描述、Key）
- [ ] 项目列表（我参与的项目）
- [ ] 项目详情（看板、成员）
- [ ] 编辑项目信息
- [ ] 删除项目（仅所有者）
- [ ] 项目成员管理（添加/移除成员）

### 2.3 看板模块
- [ ] 查看项目看板
- [ ] 创建看板列
- [ ] 编辑看板列名称
- [ ] 删除看板列
- [ ] 看板列排序

### 2.4 任务模块
- [ ] 创建任务（标题、描述、优先级、截止日期）
- [ ] 任务列表（按看板分组）
- [ ] 任务详情弹窗
- [ ] 编辑任务
- [ ] 删除任务
- [ ] 任务分配成员
- [ ] 任务拖拽移动（看板间移动）
- [ ] 任务状态变更（待办/进行中/已完成）
- [ ] 任务优先级设置（低/中/高/紧急）

### 2.5 评论模块
- [ ] 任务评论
- [ ] 评论列表

---

## 3. 页面结构

```
/                     # 首页（未登录显示登录/注册入口，已登录显示项目列表）
/login                # 登录页
/register             # 注册页
/projects             # 项目列表页
/projects/:id         # 项目详情页（看板视图）
```

---

## 4. API 接口设计

### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户

### 项目
- `GET /api/projects` - 项目列表
- `POST /api/projects` - 创建项目
- `GET /api/projects/:id` - 项目详情
- `PUT /api/projects/:id` - 更新项目
- `DELETE /api/projects/:id` - 删除项目
- `GET /api/projects/:id/members` - 项目成员

### 任务
- `GET /api/tasks/board/:boardId` - 看板任务
- `POST /api/tasks` - 创建任务
- `GET /api/tasks/:id` - 任务详情
- `PUT /api/tasks/:id` - 更新任务
- `PUT /api/tasks/:id/move` - 移动任务
- `DELETE /api/tasks/:id` - 删除任务

---

## 5. 技术栈

- **前端**: React 18 + TypeScript + Vite + TailwindCSS + React Router + Axios
- **后端**: Node.js + Express + TypeScript
- **数据库**: PostgreSQL + Prisma ORM
- **认证**: JWT

---

## 6. 验收标准

1. ✅ 用户可以注册、登录、登出
2. ✅ 用户可以创建、查看、编辑、删除项目
3. ✅ 用户可以在看板中创建、查看、编辑、删除任务
4. ✅ 任务可以在不同看板列之间拖拽移动
5. ✅ 项目成员可以查看和操作共同项目
6. ✅ 前端页面响应流畅，UI 美观
7. ✅ API 接口返回正确的错误信息