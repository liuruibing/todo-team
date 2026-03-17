require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()
const app = express()

app.use(cors())
app.use(express.json())

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body
    
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ error: 'Email already in use' })
    }
    
    const bcrypt = require('bcrypt')
    const hashedPassword = await bcrypt.hash(password, 10)
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    })
    
    const jwt = require('jsonwebtoken')
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' })
    
    res.json({ token, user: { id: user.id.toString(), email: user.email, name: user.name, createdAt: user.createdAt.toISOString() } })
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    const bcrypt = require('bcrypt')
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    const jwt = require('jsonwebtoken')
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' })
    
    res.json({ token, user: { id: user.id.toString(), email: user.email, name: user.name, createdAt: user.createdAt.toISOString() } })
  } catch (error) {
    res.status(500).json({ error: 'Login failed' })
  }
})

// Project routes
app.get('/api/projects', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    
    const jwt = require('jsonwebtoken')
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret')
    
    const projects = await prisma.project.findMany({
      where: { userId: decoded.userId },
    })
    
    res.json(projects.map(p => ({ ...p, id: p.id.toString(), ownerId: p.userId.toString() })))
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized' })
  }
})

app.post('/api/projects', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    
    const jwt = require('jsonwebtoken')
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret')
    
    const { name, description } = req.body
    
    const project = await prisma.project.create({
      data: {
        name,
        description,
        userId: decoded.userId,
      },
    })
    
    res.json({ ...project, id: project.id.toString(), ownerId: project.userId.toString() })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project' })
  }
})

// Board routes
app.get('/api/projects/:projectId/boards', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    
    const jwt = require('jsonwebtoken')
    jwt.verify(token, process.env.JWT_SECRET || 'secret')
    
    const boards = await prisma.board.findMany({
      where: { projectId: parseInt(req.params.projectId) },
    })
    
    res.json(boards.map(b => ({ ...b, id: b.id.toString(), projectId: b.projectId.toString() })))
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized' })
  }
})

app.post('/api/projects/:projectId/boards', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    
    const jwt = require('jsonwebtoken')
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret')
    
    const { name } = req.body
    
    const board = await prisma.board.create({
      data: {
        name,
        projectId: parseInt(req.params.projectId),
      },
    })
    
    res.json({ ...board, id: board.id.toString(), projectId: board.projectId.toString() })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create board' })
  }
})

// Task routes
app.get('/api/boards/:boardId/tasks', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    
    const jwt = require('jsonwebtoken')
    jwt.verify(token, process.env.JWT_SECRET || 'secret')
    
    const tasks = await prisma.task.findMany({
      where: { boardId: parseInt(req.params.boardId) },
    })
    
    res.json(tasks.map(t => ({ ...t, id: t.id.toString(), boardId: t.boardId.toString() })))
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized' })
  }
})

app.post('/api/boards/:boardId/tasks', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    
    const jwt = require('jsonwebtoken')
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret')
    
    const { title, description } = req.body
    
    const board = await prisma.board.findUnique({
      where: { id: parseInt(req.params.boardId) },
    })
    
    if (!board) return res.status(404).json({ error: 'Board not found' })
    
    const task = await prisma.task.create({
      data: {
        title,
        description,
        boardId: parseInt(req.params.boardId),
        projectId: board.projectId,
        userId: decoded.userId,
      },
    })
    
    res.json({ ...task, id: task.id.toString(), boardId: task.boardId.toString() })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' })
  }
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Something went wrong!' })
})

const PORT = process.env.PORT || 3001

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

module.exports = app