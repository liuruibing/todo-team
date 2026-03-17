const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 创建任务
router.post('/', async (req, res) => {
  try {
    const { title, description, position, dueDate, priority, status, boardId, projectId, userId } = req.body;
    const task = await prisma.task.create({
      data: {
        title,
        description,
        position: position || 0,
        dueDate: dueDate ? new Date(dueDate) : null,
        priority: priority || 'medium',
        status: status || 'todo',
        boardId: parseInt(boardId),
        projectId: parseInt(projectId),
        userId: parseInt(userId)
      }
    });
    res.json(task);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 获取所有任务
router.get('/', async (req, res) => {
  try {
    const { boardId, projectId, userId } = req.query;
    const where = {};
    if (boardId) where.boardId = parseInt(boardId);
    if (projectId) where.projectId = parseInt(projectId);
    if (userId) where.userId = parseInt(userId);

    const tasks = await prisma.task.findMany({
      where,
      include: { board: true, project: true, user: true },
      orderBy: { position: 'asc' }
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取单个任务
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const task = await prisma.task.findUnique({
      where: { id: parseInt(id) },
      include: { board: true, project: true, user: true }
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 更新任务
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, position, dueDate, priority, status, boardId } = req.body;
    const data = {};
    if (title) data.title = title;
    if (description !== undefined) data.description = description;
    if (position !== undefined) data.position = position;
    if (dueDate) data.dueDate = new Date(dueDate);
    if (priority) data.priority = priority;
    if (status) data.status = status;
    if (boardId) data.boardId = parseInt(boardId);

    const task = await prisma.task.update({
      where: { id: parseInt(id) },
      data
    });
    res.json(task);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 删除任务
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.task.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;