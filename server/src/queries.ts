import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// ============ 用户操作 ============

// 创建用户
async function createUser(email: string, password: string, name?: string) {
  return prisma.user.create({
    data: { email, password, name },
  });
}

// 用户登录
async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  });
}

// ============ 项目操作 ============

// 获取用户的所有项目（含成员资格）
async function getUserProjects(userId: string) {
  return prisma.project.findMany({
    where: {
      OR: [
        { ownerId: userId },
        { members: { some: { userId } } },
      ],
      isArchived: false,
    },
    include: {
      owner: { select: { id: true, name: true, avatar: true } },
      boards: { where: { isArchived: false }, select: { id: true, name: true } },
      _count: { select: { boards: true, tasks: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

// 创建项目
async function createProject(ownerId: string, name: string, description?: string) {
  return prisma.project.create({
    data: {
      name,
      description,
      ownerId,
      boards: {
        create: [{ name: '默认看板' }],
      },
    },
    include: { boards: true },
  });
}

// ============ 看板操作 ============

// 获取看板详情（含列和任务）
async function getBoardWithColumns(boardId: string) {
  return prisma.board.findUnique({
    where: { id: boardId },
    include: {
      columns: {
        where: { boardId },
        orderBy: { position: 'asc' },
        include: {
          tasks: {
            where: { isArchived: false },
            orderBy: { position: 'asc' },
            include: {
              assignee: { select: { id: true, name: true, avatar: true } },
              labels: { include: { label: true } },
              _count: { select: { comments: true, attachments: true } },
            },
          },
        },
      },
    },
  });
}

// ============ 任务操作 ============

// 创建任务
async function createTask(columnId: string, title: string, assigneeId?: string) {
  // 获取该列最大position
  const lastTask = await prisma.task.findFirst({
    where: { columnId },
    orderBy: { position: 'desc' },
    select: { position: true },
  });
  
  return prisma.task.create({
    data: {
      title,
      columnId,
      assigneeId,
      position: (lastTask?.position ?? -1) + 1,
    },
    include: {
      assignee: { select: { id: true, name: true, avatar: true } },
    },
  });
}

// 移动任务到其他列（带位置更新）
async function moveTask(taskId: string, targetColumnId: string, newPosition: number) {
  return prisma.$transaction(async (tx) => {
    // 获取任务当前信息
    const task = await tx.task.findUnique({ where: { id: taskId } });
    if (!task) throw new Error('Task not found');

    const sourceColumnId = task.columnId;

    // 如果在同一列内移动
    if (sourceColumnId === targetColumnId) {
      if (newPosition > task.position) {
        await tx.task.updateMany({
          where: {
            columnId: sourceColumnId,
            position: { gt: task.position, lte: newPosition },
          },
          data: { position: { decrement: 1 } },
        });
      } else if (newPosition < task.position) {
        await tx.task.updateMany({
          where: {
            columnId: sourceColumnId,
            position: { gte: newPosition, lt: task.position },
          },
          data: { position: { increment: 1 } },
        });
      }
    } else {
      // 跨列移动：源列位置调整 + 目标列位置调整
      await tx.task.updateMany({
        where: { columnId: sourceColumnId, position: { gt: task.position } },
        data: { position: { decrement: 1 } },
      });
      await tx.task.updateMany({
        where: { columnId: targetColumnId, position: { gte: newPosition } },
        data: { position: { increment: 1 } },
      });
    }

    return tx.task.update({
      where: { id: taskId },
      data: { columnId: targetColumnId, position: newPosition },
      include: { column: true },
    });
  });
}

// 完成任务
async function completeTask(taskId: string) {
  return prisma.task.update({
    where: { id: taskId },
    data: { completedAt: new Date() },
  });
}

// ============ 统计查询 ============

// 获取项目任务统计
async function getProjectStats(projectId: string) {
  const boards = await prisma.board.findMany({
    where: { projectId, isArchived: false },
    include: {
      columns: {
        include: {
          tasks: {
            where: { isArchived: false },
            select: {
              id: true,
              completedAt: true,
              dueDate: true,
              priority: true,
            },
          },
        },
      },
    },
  });

  let total = 0, completed = 0, overdue = 0, highPriority = 0;
  
  for (const board of boards) {
    for (const column of board.columns) {
      for (const task of column.tasks) {
        total++;
        if (task.completedAt) completed++;
        else if (task.dueDate && new Date(task.dueDate) < new Date()) overdue++;
        if (task.priority === 'HIGH' || task.priority === 'URGENT') highPriority++;
      }
    }
  }

  return { total, completed, overdue, highPriority, completionRate: total ? completed / total : 0 };
}

// ============ 批量操作 ============

// 批量更新任务位置
async function reorderTasks(tasks: { id: string; position: number }[]) {
  return prisma.$transaction(
    tasks.map((t) =>
      prisma.task.update({
        where: { id: t.id },
        data: { position: t.position },
      })
    )
  );
}

export {
  prisma,
  createUser,
  findUserByEmail,
  getUserProjects,
  createProject,
  getBoardWithColumns,
  createTask,
  moveTask,
  completeTask,
  getProjectStats,
  reorderTasks,
};