const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// 获取用户的所有项目
router.get('/', async (req, res) => {
  try {
    const userId = parseInt(req.query.userId) || 1; // TODO: 从 token 获取
    
    const projects = await prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(projects.map(p => ({
      id: p.id.toString(),
      name: p.name,
      description: p.description,
      ownerId: p.userId.toString(),
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString()
    })));
  } catch (error) {
    console.error('获取项目列表错误:', error);
    res.status(500).json({ error: '获取项目失败' });
  }
});

// 创建项目
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = parseInt(req.body.userId) || 1; // TODO: 从 token 获取
    
    const project = await prisma.project.create({
      data: {
        name,
        description,
        userId
      }
    });
    
    // 自动创建三个看板
    await prisma.board.createMany({
      data: [
        { name: '待办', projectId: project.id, position: 0 },
        { name: '进行中', projectId: project.id, position: 1 },
        { name: '已完成', projectId: project.id, position: 2 }
      ]
    });
    
    res.json({
      id: project.id.toString(),
      name: project.name,
      description: project.description,
      ownerId: project.userId.toString(),
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString()
    });
  } catch (error) {
    console.error('创建项目错误:', error);
    res.status(500).json({ error: '创建项目失败' });
  }
});

// 获取单个项目
router.get('/:id', async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    
    if (!project) {
      return res.status(404).json({ error: '项目不存在' });
    }
    
    res.json({
      id: project.id.toString(),
      name: project.name,
      description: project.description,
      ownerId: project.userId.toString(),
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: '获取项目失败' });
  }
});

// 更新项目
router.put('/:id', async (req, res) => {
  try {
    const { name, description } = req.body;
    
    const project = await prisma.project.update({
      where: { id: parseInt(req.params.id) },
      data: { name, description }
    });
    
    res.json({
      id: project.id.toString(),
      name: project.name,
      description: project.description,
      ownerId: project.userId.toString(),
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: '更新项目失败' });
  }
});

// 删除项目
router.delete('/:id', async (req, res) => {
  try {
    await prisma.project.delete({
      where: { id: parseInt(req.params.id) }
    });
    
    res.json({ message: '项目已删除' });
  } catch (error) {
    res.status(500).json({ error: '删除项目失败' });
  }
});

module.exports = router;