const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 创建看板
router.post('/', async (req, res) => {
  try {
    const { name, position, projectId } = req.body;
    const board = await prisma.board.create({
      data: {
        name,
        position: position || 0,
        projectId: parseInt(projectId)
      }
    });
    res.json(board);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 获取所有看板
router.get('/', async (req, res) => {
  try {
    const { projectId } = req.query;
    const where = projectId ? { projectId: parseInt(projectId) } : {};
    const boards = await prisma.board.findMany({
      where,
      include: { tasks: true, project: true },
      orderBy: { position: 'asc' }
    });
    res.json(boards);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取单个看板
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const board = await prisma.board.findUnique({
      where: { id: parseInt(id) },
      include: { tasks: true, project: true }
    });
    if (!board) return res.status(404).json({ error: 'Board not found' });
    res.json(board);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 更新看板
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, position } = req.body;
    const board = await prisma.board.update({
      where: { id: parseInt(id) },
      data: { name, position }
    });
    res.json(board);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 删除看板
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.board.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Board deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;