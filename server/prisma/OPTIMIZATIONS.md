# SQL 优化指南

## 索引策略

### 已创建的索引
- `User(email)` - 唯一索引，用于登录查询
- `Project(ownerId)` - 项目所有者查询
- `ProjectMember(projectId, userId)` - 复合唯一索引
- `Board(projectId)` - 看板列表查询
- `Column(boardId)` - 列查询
- `Task(columnId)` - 任务列表查询
- `Task(assigneeId)` - 任务分配查询
- `Task(dueDate)` - 截止日期查询
- `Comment(taskId)` - 评论查询
- `Attachment(taskId)` - 附件查询

### 建议的额外索引
```sql
-- 按优先级和状态查询任务
CREATE INDEX "Task_priority_createdAt_idx" ON "Task"("priority", "createdAt" DESC);

-- 按项目查询任务（带过滤）
CREATE INDEX "Task_project_archived_idx" ON "Task"("projectId", "isArchived") WHERE "isArchived" = false;

-- 用户活动查询
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");
```

## 常用查询优化

### 1. 获取项目及其看板（使用 JOIN 优化）
```sql
SELECT p.*, json_agg(json_build_object(
  'id', b.id,
  'name', b.name,
  'position', b.position
)) as boards
FROM "Project" p
LEFT JOIN "Board" b ON b."projectId" = p.id AND b."isArchived" = false
WHERE p.id = $1 AND p."isArchived" = false
GROUP BY p.id;
```

### 2. 获取看板及其列和任务（避免 N+1）
```sql
SELECT 
  b.id as board_id, b.name as board_name,
  c.id as column_id, c.name as column_name, c.position as column_position,
  t.id as task_id, t.title, t.priority, t."dueDate", t.position as task_position,
  u.id as assignee_id, u.name as assignee_name, u.avatar as assignee_avatar
FROM "Board" b
JOIN "Column" c ON c."boardId" = b.id
LEFT JOIN "Task" t ON t."columnId" = c.id AND t."isArchived" = false
LEFT JOIN "User" u ON u.id = t."assigneeId"
WHERE b.id = $1 AND b."isArchived" = false
ORDER BY c.position, t.position;
```

### 3. 任务统计查询（使用聚合）
```sql
SELECT 
  c.id as column_id,
  c.name as column_name,
  COUNT(t.id) as task_count,
  COUNT(t.id) FILTER (WHERE t."completedAt" IS NOT NULL) as completed_count,
  COUNT(t.id) FILTER (WHERE t."dueDate" < NOW() AND t."completedAt" IS NULL) as overdue_count
FROM "Column" c
LEFT JOIN "Task" t ON t."columnId" = c.id AND t."isArchived" = false
WHERE c."boardId" = $1
GROUP BY c.id
ORDER BY c.position;
```

### 4. 用户任务概览
```sql
SELECT 
  COUNT(*) as total_tasks,
  COUNT(*) FILTER (WHERE "completedAt" IS NOT NULL) as completed,
  COUNT(*) FILTER (WHERE "completedAt" IS NULL AND "dueDate" < NOW()) as overdue,
  COUNT(*) FILTER (WHERE "completedAt" IS NULL AND "dueDate" >= NOW() AND "dueDate" <= NOW() + INTERVAL '3 days') as due_soon
FROM "Task"
WHERE "assigneeId" = $1 AND "isArchived" = false;
```

### 5. 批量更新任务位置（避免多次查询）
```sql
-- 使用数组进行批量更新
UPDATE "Task"
SET position = pos
FROM unnest($1::uuid[], $2::int[]) AS t(id, pos)
WHERE "Task".id = t.id;
```

## 性能建议

1. **使用连接池**: 配置 Prisma 的 connection pool
2. **选择字段**: 使用 `select` 或 `include` 只获取需要的字段
3. **分页**: 对大列表使用游标分页而非 offset
4. **缓存**: 对不常变化的数据（如项目列表）实施缓存
5. **异步操作**: 评论、附件等使用后台队列处理