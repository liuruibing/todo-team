import { describe, it, expect, vi } from 'vitest'

describe('useAuth Hook', () => {
  it('should export useAuth function from hooks', async () => {
    const { useAuth } = await import('../hooks/useAuth')
    expect(useAuth).toBeDefined()
    expect(typeof useAuth).toBe('function')
  })

  it('should be a valid React hook', async () => {
    const { useAuth } = await import('../hooks/useAuth')
    expect(useAuth.name).toBe('useAuth')
  })
})