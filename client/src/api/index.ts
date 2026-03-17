import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// 请求拦截 - 添加 token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// Auth API
export const authApi = {
  login: (email: string, password: string) => 
    api.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
}

// Project API
export const projectApi = {
  list: () => api.get('/projects'),
  get: (id: number) => api.get(`/projects/${id}`),
  create: (data: any) => api.post('/projects', data),
  update: (id: number, data: any) => api.put(`/projects/${id}`, data),
  delete: (id: number) => api.delete(`/projects/${id}`),
}

// Board API
export const boardApi = {
  list: (projectId: number) => api.get(`/projects/${projectId}/boards`),
  create: (projectId: number, data: any) => api.post(`/projects/${projectId}/boards`, data),
  update: (id: number, data: any) => api.put(`/boards/${id}`, data),
  delete: (id: number) => api.delete(`/boards/${id}`),
}

// Task API
export const taskApi = {
  list: (boardId: number) => api.get(`/boards/${boardId}/tasks`),
  create: (data: any) => api.post('/tasks', data),
  update: (id: number, data: any) => api.put(`/tasks/${id}`, data),
  delete: (id: number) => api.delete(`/tasks/${id}`),
  move: (id: number, boardId: number, position: number) => 
    api.put(`/tasks/${id}/move`, { boardId, position }),
}

// User API
export const userApi = {
  list: (projectId: number) => api.get(`/projects/${projectId}/members`),
  add: (projectId: number, email: string, role: string) =>
    api.post(`/projects/${projectId}/members`, { email, role }),
  remove: (projectId: number, userId: number) =>
    api.delete(`/projects/${projectId}/members/${userId}`),
}