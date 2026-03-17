import { Router, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { authMiddleware } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

// 获取项目看板
router.get('/project/:projectId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const projectId = parseInt(req.params.projectId)

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [{ ownerId: userId }, { members: { some: { userId } } }]
      }
    })

    if (!project) {
      return res.status(403).json({ error: '无权限' })
    }

    const boards = await prisma.board.findMany({
      where: { projectId },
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
    })

    res.json(boards)
  } catch (error) {
    console.error('Get boards error:', error)
    res.status(500).json({ error: '获取看板失败' })
  }
})

// 创建看板
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { projectId, name } = req.body

    const project = await prisma.project.findFirst({
      where: { id: projectId, ownerId: userId }
    })

    if (!project) {
      return res.status(403).json({ error: '无权限或项目不存在' })
    }

    const maxPosition = await prisma.board.findFirst({
      where: { projectId },
      orderBy: { position: 'desc' }
    })

    const board = await prisma.board.create({
      data: {
        projectId,
        name,
        position: maxPosition ? maxPosition.position + 1 : 0
      }
    })

    res.json(board)
  } catch (error) {
    console.error('Create board error:', error)
    res.status(500).json({ error: '创建看板失败' })
  }
})

export default router
