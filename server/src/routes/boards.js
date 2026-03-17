const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// 获取项目的所有看板
router.get('/project/:projectId', async (req, res) => {
  try {
    const boards = await prisma.board.findMany({
      where: { projectId: parseInt(req.params.projectId) },
      orderBy: { position: 'asc' }
    });
    
    res.json(boards.map(b => ({
      id: b.id.toString(),
      name: b.name,
      projectId: b.projectId.toString(),
      createdAt: b.createdAt.toISOString(),
      updatedAt: b.updatedAt.toISOString()
    })));
  } catch (error) {
    console.error('获取看板错误:', error);
    res.status(500).json({ error: '获取看板失败' });
  }
});

// 创建看板
router.post('/project/:projectId', async (req, res) => {
  try {
    const { name } = req.body;
    const projectId = parseInt(req.params.projectId);
    
    // 获取最大 position
    const lastBoard = await prisma.board.findFirst({
      where: { projectId },
      orderBy: { position: 'desc' }
    });
    
    const board = await prisma.board.create({
      data: {
        name,
        projectId,
        position: lastBoard ? lastBoard.position + 1 : 0
      }
    });
    
    res.json({
      id: board.id.toString(),
      name: board.name,
      projectId: board.projectId.toString(),
      createdAt: board.createdAt.toISOString(),
      updatedAt: board.updatedAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: '创建看板失败' });
  }
});

// 获取单个看板
router.get('/:id', async (req, res) => {
  try {
    const board = await prisma.board.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    
    if (!board) {
      return res.status(404).json({ error: '看板不存在' });
    }
    
    res.json({
      id: board.id.toString(),
      name: board.name,
      projectId: board.projectId.toString(),
      createdAt: board.createdAt.toISOString(),
      updatedAt: board.updatedAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: '获取看板失败' });
  }
});

// 更新看板
router.put('/:id', async (req, res) => {
  try {
    const { name } = req.body;
    
    const board = await prisma.board.update({
      where: { id: parseInt(req.params.id) },
      data: { name }
    });
    
    res.json({
      id: board.id.toString(),
      name: board.name,
      projectId: board.projectId.toString(),
      createdAt: board.createdAt.toISOString(),
      updatedAt: board.updatedAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: '更新看板失败' });
  }
});

// 删除看板
router.delete('/:id', async (req, res) => {
  try {
    await prisma.board.delete({
      where: { id: parseInt(req.params.id) }
    });
    
    res.json({ message: '看板已删除' });
  } catch (error) {
    res.status(500).json({ error: '删除看板失败' });
  }
});

module.exports = router;