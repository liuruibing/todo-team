import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Login from '../pages/Login'

// Mock useAuth hook
vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    login: vi.fn().mockResolvedValue({ token: 'mock-token', user: { id: '1', name: 'Test' } }),
    register: vi.fn(),
    logout: vi.fn(),
    user: null,
    loading: false,
  }),
}))

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>)
}

describe('Login Component', () => {
  it('should have email input', () => {
    renderWithRouter(<Login />)
    expect(screen.getByLabelText(/邮箱/)).toBeInTheDocument()
  })

  it('should have password input', () => {
    renderWithRouter(<Login />)
    expect(screen.getByLabelText(/密码/)).toBeInTheDocument()
  })

  it('should have submit button', () => {
    renderWithRouter(<Login />)
    expect(screen.getByRole('button', { name: /登录$/ })).toBeInTheDocument()
  })

  it('should have link to register', () => {
    renderWithRouter(<Login />)
    expect(screen.getByRole('link', { name: /还没有账号/ })).toHaveAttribute('href', '/register')
  })
})