import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Register from '../pages/Register'

// Mock useAuth hook
vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    login: vi.fn(),
    register: vi.fn().mockResolvedValue({ token: 'mock-token', user: { id: '1', name: 'Test' } }),
    logout: vi.fn(),
    user: null,
    loading: false,
  }),
}))

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>)
}

describe('Register Component', () => {
  it('should have name input', () => {
    renderWithRouter(<Register />)
    expect(screen.getByLabelText(/姓名/)).toBeInTheDocument()
  })

  it('should have email input', () => {
    renderWithRouter(<Register />)
    expect(screen.getByLabelText(/邮箱/)).toBeInTheDocument()
  })

  it('should have password and confirm password inputs', () => {
    renderWithRouter(<Register />)
    const passwords = screen.getAllByLabelText(/密码/)
    expect(passwords).toHaveLength(2)
  })

  it('should have submit button', () => {
    renderWithRouter(<Register />)
    expect(screen.getByRole('button', { name: /注册$/ })).toBeInTheDocument()
  })

  it('should have link to login', () => {
    renderWithRouter(<Register />)
    expect(screen.getByRole('link', { name: /已有账号/ })).toHaveAttribute('href', '/login')
  })
})