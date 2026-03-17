import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('API Module Structure', () => {
  describe('authApi', () => {
    it('should have login method defined in api module', async () => {
      const api = await import('../api')
      expect(api.authApi.login).toBeDefined()
      expect(typeof api.authApi.login).toBe('function')
    })

    it('should have register method defined in api module', async () => {
      const api = await import('../api')
      expect(api.authApi.register).toBeDefined()
      expect(typeof api.authApi.register).toBe('function')
    })

    it('should have logout method defined in api module', async () => {
      const api = await import('../api')
      expect(api.authApi.logout).toBeDefined()
      expect(typeof api.authApi.logout).toBe('function')
    })
  })

  describe('projectApi', () => {
    it('should have list method', async () => {
      const api = await import('../api')
      expect(api.projectApi.list).toBeDefined()
      expect(typeof api.projectApi.list).toBe('function')
    })

    it('should have create method', async () => {
      const api = await import('../api')
      expect(api.projectApi.create).toBeDefined()
      expect(typeof api.projectApi.create).toBe('function')
    })

    it('should have get method', async () => {
      const api = await import('../api')
      expect(api.projectApi.get).toBeDefined()
      expect(typeof api.projectApi.get).toBe('function')
    })

    it('should have update method', async () => {
      const api = await import('../api')
      expect(api.projectApi.update).toBeDefined()
      expect(typeof api.projectApi.update).toBe('function')
    })

    it('should have delete method', async () => {
      const api = await import('../api')
      expect(api.projectApi.delete).toBeDefined()
      expect(typeof api.projectApi.delete).toBe('function')
    })
  })

  describe('boardApi', () => {
    it('should have list method', async () => {
      const api = await import('../api')
      expect(api.boardApi.list).toBeDefined()
      expect(typeof api.boardApi.list).toBe('function')
    })

    it('should have create method', async () => {
      const api = await import('../api')
      expect(api.boardApi.create).toBeDefined()
      expect(typeof api.boardApi.create).toBe('function')
    })

    it('should have get method', async () => {
      const api = await import('../api')
      expect(api.boardApi.get).toBeDefined()
      expect(typeof api.boardApi.get).toBe('function')
    })

    it('should have update method', async () => {
      const api = await import('../api')
      expect(api.boardApi.update).toBeDefined()
      expect(typeof api.boardApi.update).toBe('function')
    })

    it('should have delete method', async () => {
      const api = await import('../api')
      expect(api.boardApi.delete).toBeDefined()
      expect(typeof api.boardApi.delete).toBe('function')
    })
  })

  describe('taskApi', () => {
    it('should have list method', async () => {
      const api = await import('../api')
      expect(api.taskApi.list).toBeDefined()
      expect(typeof api.taskApi.list).toBe('function')
    })

    it('should have create method', async () => {
      const api = await import('../api')
      expect(api.taskApi.create).toBeDefined()
      expect(typeof api.taskApi.create).toBe('function')
    })

    it('should have get method', async () => {
      const api = await import('../api')
      expect(api.taskApi.get).toBeDefined()
      expect(typeof api.taskApi.get).toBe('function')
    })

    it('should have update method', async () => {
      const api = await import('../api')
      expect(api.taskApi.update).toBeDefined()
      expect(typeof api.taskApi.update).toBe('function')
    })

    it('should have delete method', async () => {
      const api = await import('../api')
      expect(api.taskApi.delete).toBeDefined()
      expect(typeof api.taskApi.delete).toBe('function')
    })
  })
})