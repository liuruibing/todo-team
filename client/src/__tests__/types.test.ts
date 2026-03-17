import { describe, it, expect } from 'vitest'
import type { User, Project, Board, Task, AuthResponse, LoginRequest, RegisterRequest } from '../types'

describe('Type Definitions', () => {
  describe('User', () => {
    it('should have correct shape', () => {
      const user: User = {
        id: '1',
        email: 'test@test.com',
        name: 'Test User',
        createdAt: '2024-01-01',
      }
      
      expect(user.id).toBe('1')
      expect(user.email).toBe('test@test.com')
      expect(user.name).toBe('Test User')
      expect(user.createdAt).toBe('2024-01-01')
    })
  })

  describe('Project', () => {
    it('should have correct shape', () => {
      const project: Project = {
        id: '1',
        name: 'Test Project',
        description: 'Test Description',
        ownerId: '1',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      }
      
      expect(project.id).toBe('1')
      expect(project.name).toBe('Test Project')
      expect(project.description).toBe('Test Description')
      expect(project.ownerId).toBe('1')
    })
  })

  describe('Board', () => {
    it('should have correct shape', () => {
      const board: Board = {
        id: '1',
        name: 'Test Board',
        projectId: '1',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      }
      
      expect(board.id).toBe('1')
      expect(board.name).toBe('Test Board')
      expect(board.projectId).toBe('1')
    })
  })

  describe('Task', () => {
    it('should have correct shape with todo status', () => {
      const task: Task = {
        id: '1',
        title: 'Test Task',
        description: 'Test Description',
        status: 'todo',
        boardId: '1',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      }
      
      expect(task.status).toBe('todo')
    })

    it('should have correct shape with in-progress status', () => {
      const task: Task = {
        id: '1',
        title: 'Test Task',
        status: 'in-progress',
        boardId: '1',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      }
      
      expect(task.status).toBe('in-progress')
    })

    it('should have correct shape with done status', () => {
      const task: Task = {
        id: '1',
        title: 'Test Task',
        status: 'done',
        boardId: '1',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      }
      
      expect(task.status).toBe('done')
    })
  })

  describe('AuthResponse', () => {
    it('should have correct shape', () => {
      const response: AuthResponse = {
        token: 'mock-token-123',
        user: {
          id: '1',
          email: 'test@test.com',
          name: 'Test',
          createdAt: '2024-01-01',
        },
      }
      
      expect(response.token).toBeDefined()
      expect(response.user).toBeDefined()
    })
  })

  describe('LoginRequest', () => {
    it('should have correct shape', () => {
      const request: LoginRequest = {
        email: 'test@test.com',
        password: 'password123',
      }
      
      expect(request.email).toBe('test@test.com')
      expect(request.password).toBe('password123')
    })
  })

  describe('RegisterRequest', () => {
    it('should have correct shape', () => {
      const request: RegisterRequest = {
        email: 'test@test.com',
        password: 'password123',
        name: 'Test User',
      }
      
      expect(request.email).toBe('test@test.com')
      expect(request.password).toBe('password123')
      expect(request.name).toBe('Test User')
    })
  })
})