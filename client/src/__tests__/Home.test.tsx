import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Home from '../pages/Home'

// Mock useAuth hook
const mockUser = { id: '1', email: 'test@test.com', name: 'Test User', createdAt: '2024-01-01' }

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    user: mockUser,
    loading: false,
  }),
}))

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>)
}

describe('Home Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
  })

  it('should render home page', () => {
    renderWithRouter(<Home />)
    expect(screen.getByRole('heading', { name: '我的项目' })).toBeInTheDocument()
  })

  it('should display welcome message', () => {
    renderWithRouter(<Home />)
    expect(screen.getByText(/Test User/)).toBeInTheDocument()
  })

  it('should have logout button', () => {
    renderWithRouter(<Home />)
    expect(screen.getByRole('button', { name: /退出登录/ })).toBeInTheDocument()
  })
})