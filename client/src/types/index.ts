export interface User {
  id: number
  email: string
  name: string
  role: string
  avatar?: string
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: number
  name: string
  description?: string
  key: string
  ownerId: number
  createdAt: string
  updatedAt: string
}

export interface Board {
  id: number
  projectId: number
  name: string
  position: number
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: number
  boardId: number
  title: string
  description?: string
  position: number
  priority: 'low' | 'medium' | 'high' | 'urgent'
  dueDate?: string
  status: 'todo' | 'in_progress' | 'done'
  assigneeId?: number
  assignee?: User
  creatorId: number
  creator?: User
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: number
  taskId: number
  userId: number
  user?: User
  content: string
  createdAt: string
  updatedAt: string
}

export interface Tag {
  id: number
  name: string
  color: string
}

export interface ProjectMember {
  id: number
  userId: number
  projectId: number
  role: 'owner' | 'admin' | 'member'
  user?: User
}