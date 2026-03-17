const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 创建项目
router.post('/', async (req, res) => {
  try {
    const { name, description, userId } = req.body;
    const project = await prisma.project.create({
      data: {
        name,
        description,
        userId: parseInt(userId)
      }
    });
    res.json(project);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 获取所有项目
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    const where = userId ? { userId: parseInt(userId) } : {};
    const projects = await prisma.project.findMany({
      where,
      include: { boards: true, user: true }
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取单个项目
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const project = await prisma.project.findUnique({
      where: { id: parseInt(id) },
      include: { boards: { include: { tasks: true } }, user: true }
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 更新项目
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const project = await prisma.project.update({
      where: { id: parseInt(id) },
      data: { name, description }
    });
    res.json(project);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 删除项目
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.project.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;