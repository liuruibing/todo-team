const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// 获取看板的所有任务
router.get('/board/:boardId', async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { boardId: parseInt(req.params.boardId) },
      orderBy: { position: 'asc' }
    });
    
    res.json(tasks.map(t => ({
      id: t.id.toString(),
      title: t.title,
      description: t.description,
      status: t.status,
      boardId: t.boardId.toString(),
      assigneeId: t.userId?.toString(),
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString()
    })));
  } catch (error) {
    console.error('获取任务错误:', error);
    res.status(500).json({ error: '获取任务失败' });
  }
});

// 创建任务
router.post('/board/:boardId', async (req, res) => {
  try {
    const { title, description } = req.body;
    const boardId = parseInt(req.params.boardId);
    const userId = parseInt(req.body.userId) || 1; // TODO: 从 token 获取
    
    // 获取 board 关联的 project
    const board = await prisma.board.findUnique({
      where: { id: boardId }
    });
    
    if (!board) {
      return res.status(404).json({ error: '看板不存在' });
    }
    
    // 获取最大 position
    const lastTask = await prisma.task.findFirst({
      where: { boardId },
      orderBy: { position: 'desc' }
    });
    
    const task = await prisma.task.create({
      data: {
        title,
        description,
        boardId,
        projectId: board.projectId,
        userId,
        position: lastTask ? lastTask.position + 1 : 0
      }
    });
    
    res.json({
      id: task.id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      boardId: task.boardId.toString(),
      assigneeId: task.userId.toString(),
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString()
    });
  } catch (error) {
    console.error('创建任务错误:', error);
    res.status(500).json({ error: '创建任务失败' });
  }
});

// 获取单个任务
router.get('/:id', async (req, res) => {
  try {
    const task = await prisma.task.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    
    if (!task) {
      return res.status(404).json({ error: '任务不存在' });
    }
    
    res.json({
      id: task.id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      boardId: task.boardId.toString(),
      assigneeId: task.userId.toString(),
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: '获取任务失败' });
  }
});

// 更新任务
router.put('/:id', async (req, res) => {
  try {
    const { title, description, status } = req.body;
    
    const task = await prisma.task.update({
      where: { id: parseInt(req.params.id) },
      data: { title, description, status }
    });
    
    res.json({
      id: task.id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      boardId: task.boardId.toString(),
      assigneeId: task.userId.toString(),
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: '更新任务失败' });
  }
});

// 删除任务
router.delete('/:id', async (req, res) => {
  try {
    await prisma.task.delete({
      where: { id: parseInt(req.params.id) }
    });
    
    res.json({ message: '任务已删除' });
  } catch (error) {
    res.status(500).json({ error: '删除任务失败' });
  }
});

module.exports = router;