import { Router, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { authMiddleware } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

// 创建任务
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { boardId, title, description, priority, assigneeId, dueDate } = req.body

    if (!boardId || !title) {
      return res.status(400).json({ error: '请填写任务标题' })
    }

    // 获取 board 所属的项目，验证用户权限
    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: { project: { include: { members: true } } }
    })

    if (!board) {
      return res.status(404).json({ error: '看板不存在' })
    }

    const isMember = board.project.members.some((m: any) => m.userId === userId) ||
                     board.project.ownerId === userId
    if (!isMember) {
      return res.status(403).json({ error: '无权限' })
    }

    // 获取该看板的最大 position
    const maxPositionTask = await prisma.task.findFirst({
      where: { boardId },
      orderBy: { position: 'desc' }
    })

    const task = await prisma.task.create({
      data: {
        boardId,
        title,
        description,
        priority: priority || 'medium',
        assigneeId,
        creatorId: userId,
        dueDate: dueDate ? new Date(dueDate) : null,
        position: maxPositionTask ? maxPositionTask.position + 1 : 0
      },
      include: {
        assignee: { select: { id: true, name: true, email: true, avatar: true } },
        creator: { select: { id: true, name: true, email: true } }
      }
    })

    res.json(task)
  } catch (error) {
    console.error('Create task error:', error)
    res.status(500).json({ error: '创建任务失败' })
  }
})

// 获取任务列表
router.get('/board/:boardId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const boardId = parseInt(req.params.boardId)

    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: { project: { include: { members: true } } }
    })

    if (!board) {
      return res.status(404).json({ error: '看板不存在' })
    }

    const isMember = board.project.members.some((m: any) => m.userId === userId) ||
                     board.project.ownerId === userId
    if (!isMember) {
      return res.status(403).json({ error: '无权限' })
    }

    const tasks = await prisma.task.findMany({
      where: { boardId },
      orderBy: { position: 'asc' },
      include: {
        assignee: { select: { id: true, name: true, email: true, avatar: true } },
        creator: { select: { id: true, name: true, email: true } },
        _count: { select: { comments: true } }
      }
    })

    res.json(tasks)
  } catch (error) {
    console.error('Get tasks error:', error)
    res.status(500).json({ error: '获取任务列表失败' })
  }
})

// 获取单个任务
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const taskId = parseInt(req.params.id)

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        assignee: { select: { id: true, name: true, email: true, avatar: true } },
        creator: { select: { id: true, name: true, email: true } },
        board: { include: { project: { include: { members: true } } } },
        comments: {
          include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
          orderBy: { createdAt: 'asc' }
        }
      }
    })

    if (!task) {
      return res.status(404).json({ error: '任务不存在' })
    }

    const isMember = task.board.project.members.some((m: any) => m.userId === userId) ||
                     task.board.project.ownerId === userId
    if (!isMember) {
      return res.status(403).json({ error: '无权限' })
    }

    res.json(task)
  } catch (error) {
    console.error('Get task error:', error)
    res.status(500).json({ error: '获取任务失败' })
  }
})

// 更新任务
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const taskId = parseInt(req.params.id)
    const { title, description, priority, status, assigneeId, dueDate, boardId, position } = req.body

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { board: { include: { project: { include: { members: true } } } } }
    })

    if (!task) {
      return res.status(404).json({ error: '任务不存在' })
    }

    const isMember = task.board.project.members.some((m: any) => m.userId === userId) ||
                     task.board.project.ownerId === userId
    if (!isMember) {
      return res.status(403).json({ error: '无权限' })
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: {
        title,
        description,
        priority,
        status,
        assigneeId,
        dueDate: dueDate ? new Date(dueDate) : null,
        boardId,
        position
      },
      include: {
        assignee: { select: { id: true, name: true, email: true, avatar: true } },
        creator: { select: { id: true, name: true, email: true } }
      }
    })

    res.json(updated)
  } catch (error) {
    console.error('Update task error:', error)
    res.status(500).json({ error: '更新任务失败' })
  }
})

// 移动任务
router.put('/:id/move', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const taskId = parseInt(req.params.id)
    const { boardId, position } = req.body

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { board: { include: { project: { include: { members: true } } } } }
    })

    if (!task) {
      return res.status(404).json({ error: '任务不存在' })
    }

    const isMember = task.board.project.members.some((m: any) => m.userId === userId) ||
                     task.board.project.ownerId === userId
    if (!isMember) {
      return res.status(403).json({ error: '无权限' })
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: { boardId, position },
      include: {
        assignee: { select: { id: true, name: true, email: true, avatar: true } },
        creator: { select: { id: true, name: true, email: true } }
      }
    })

    res.json(updated)
  } catch (error) {
    console.error('Move task error:', error)
    res.status(500).json({ error: '移动任务失败' })
  }
})

// 删除任务
router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const taskId = parseInt(req.params.id)

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { board: { include: { project: { include: { members: true } } } } }
    })

    if (!task) {
      return res.status(404).json({ error: '任务不存在' })
    }

    const isMember = task.board.project.members.some((m: any) => m.userId === userId) ||
                     task.board.project.ownerId === userId
    if (!isMember) {
      return res.status(403).json({ error: '无权限' })
    }

    await prisma.task.delete({ where: { id: taskId } })
    res.json({ message: '任务已删除' })
  } catch (error) {
    console.error('Delete task error:', error)
    res.status(500).json({ error: '删除任务失败' })
  }
})

export default router