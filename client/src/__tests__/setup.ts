import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi, beforeAll } from 'vitest'

// Cleanup after each test
afterEach(() => {
  cleanup()
})

// Setup global objects for jsdom
beforeAll(() => {
  // Mock window
  global.window = global.window || {}
  global.window.location = {
    href: '',
    assign: vi.fn(),
    replace: vi.fn(),
    reload: vi.fn(),
    toString: () => '',
    protocol: 'http:',
    host: 'localhost:3000',
    pathname: '/',
  }
  
  // Mock localStorage
  const localStorageMock = (() => {
    let store: Record<string, string> = {}
    return {
      getItem: vi.fn((key: string) => store[key] || null),
      setItem: vi.fn((key: string, value: string) => { store[key] = value }),
      removeItem: vi.fn((key: string) => { delete store[key] }),
      clear: vi.fn(() => { store = {} }),
      get length() { return Object.keys(store).length },
      key: vi.fn((i: number) => Object.keys(store)[i] || null),
    }
  })()
  
  Object.defineProperty(global, 'localStorage', {
    value: localStorageMock,
    writable: true,
  })
})