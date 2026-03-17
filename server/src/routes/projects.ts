import { Router, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { authMiddleware } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

// 获取项目列表
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { boards: true, members: true } }
      },
      orderBy: { createdAt: 'desc' }
    })
    res.json(projects)
  } catch (error) {
    console.error('Get projects error:', error)
    res.status(500).json({ error: '获取项目列表失败' })
  }
})

// 创建项目
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { name, description, key } = req.body

    if (!name || !key) {
      return res.status(400).json({ error: '请填写项目名称和 key' })
    }

    const existingKey = await prisma.project.findUnique({ where: { key } })
    if (existingKey) {
      return res.status(400).json({ error: '该项目 key 已存在' })
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        key: key.toUpperCase(),
        ownerId: userId,
        boards: {
          create: [
            { name: '待办', position: 0 },
            { name: '进行中', position: 1 },
            { name: '已完成', position: 2 }
          ]
        }
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        boards: true
      }
    })

    // 自动创建项目所有者为成员
    await prisma.projectMember.create({
      data: {
        userId,
        projectId: project.id,
        role: 'owner'
      }
    })

    res.json(project)
  } catch (error) {
    console.error('Create project error:', error)
    res.status(500).json({ error: '创建项目失败' })
  }
})

// 获取单个项目
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const projectId = parseInt(req.params.id)

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } }
        ]
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        boards: {
          orderBy: { position: 'asc' },
          include: {
            tasks: {
              orderBy: { position: 'asc' },
              include: {
                assignee: { select: { id: true, name: true, email: true, avatar: true } },
                creator: { select: { id: true, name: true, email: true } }
              }
            }
          }
        },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true } }
          }
        }
      }
    })

    if (!project) {
      return res.status(404).json({ error: '项目不存在' })
    }

    res.json(project)
  } catch (error) {
    console.error('Get project error:', error)
    res.status(500).json({ error: '获取项目失败' })
  }
})

// 更新项目
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const projectId = parseInt(req.params.id)
    const { name, description } = req.body

    const project = await prisma.project.findFirst({
      where: { id: projectId, ownerId: userId }
    })

    if (!project) {
      return res.status(403).json({ error: '无权限或项目不存在' })
    }

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: { name, description },
      include: {
        owner: { select: { id: true, name: true, email: true } }
      }
    })

    res.json(updated)
  } catch (error) {
    console.error('Update project error:', error)
    res.status(500).json({ error: '更新项目失败' })
  }
})

// 删除项目
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const projectId = parseInt(req.params.id)

    const project = await prisma.project.findFirst({
      where: { id: projectId, ownerId: userId }
    })

    if (!project) {
      return res.status(403).json({ error: '无权限或项目不存在' })
    }

    await prisma.project.delete({ where: { id: projectId } })
    res.json({ message: '项目已删除' })
  } catch (error) {
    console.error('Delete project error:', error)
    res.status(500).json({ error: '删除项目失败' })
  }
})

// 获取项目成员
router.get('/:id/members', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const projectId = parseInt(req.params.id)

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [{ ownerId: userId }, { members: { some: { userId } } }]
      }
    })

    if (!project) {
      return res.status(403).json({ error: '无权限' })
    }

    const members = await prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } }
      }
    })

    res.json(members)
  } catch (error) {
    console.error('Get members error:', error)
    res.status(500).json({ error: '获取成员失败' })
  }
})

export default router