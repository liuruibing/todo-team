import { describe, it, expect } from 'vitest'
import App from '../App'

// Simple smoke test that App module can be imported
describe('App Component', () => {
  it('should export App component', () => {
    expect(App).toBeDefined()
  })

  it('should be a valid React component', () => {
    // React components are functions
    expect(typeof App).toBe('function')
  })
})