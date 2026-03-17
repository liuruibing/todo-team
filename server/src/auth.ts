import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'todo-team-secret-key'

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  
  if (!token) {
    return res.status(401).json({ error: '请先登录' })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number }
    ;(req as any).userId = decoded.userId
    next()
  } catch (error) {
    return res.status(401).json({ error: '无效的 token' })
  }
}