const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// 注册
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: '邮箱已被注册' });
    }
    
    // 创建用户 (生产环境应加密密码)
    const user = await prisma.user.create({
      data: {
        email,
        password, // TODO: 使用 bcrypt 加密
        name: name || email.split('@')[0]
      }
    });
    
    // 生成简单的 token (生产环境应使用 JWT)
    const token = Buffer.from(`${user.id}:${user.email}`).toString('base64');
    
    res.json({
      token,
      user: {
        id: user.id.toString(),
        email: user.email,
        name: user.name,
        createdAt: user.createdAt.toISOString()
      }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ error: '注册失败' });
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: '邮箱或密码错误' });
    }
    
    const token = Buffer.from(`${user.id}:${user.email}`).toString('base64');
    
    res.json({
      token,
      user: {
        id: user.id.toString(),
        email: user.email,
        name: user.name,
        createdAt: user.createdAt.toISOString()
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '登录失败' });
  }
});

// 获取当前用户
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: '未授权' });
    }
    
    const token = authHeader.replace('Bearer ', '');
    const decoded = Buffer.from(token, 'base64').toString();
    const [userId] = decoded.split(':');
    
    const user = await prisma.user.findUnique({ where: { id: parseInt(userId) } });
    if (!user) {
      return res.status(401).json({ error: '用户不存在' });
    }
    
    res.json({
      id: user.id.toString(),
      email: user.email,
      name: user.name,
      createdAt: user.createdAt.toISOString()
    });
  } catch (error) {
    res.status(401).json({ error: '无效的 token' });
  }
});

module.exports = router;