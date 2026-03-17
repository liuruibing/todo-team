import axios from 'axios';
import type { AuthResponse, LoginRequest, RegisterRequest, Project, Board, Task } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data),
  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/auth/register', data),
  logout: () => {
    localStorage.removeItem('token');
  },
};

export const projectApi = {
  list: () => api.get<Project[]>('/projects'),
  create: (data: { name: string; description?: string }) =>
    api.post<Project>('/projects', data),
  get: (id: string) => api.get<Project>(`/projects/${id}`),
  update: (id: string, data: { name?: string; description?: string }) =>
    api.put<Project>(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
};

export const boardApi = {
  list: (projectId: string) => api.get<Board[]>(`/projects/${projectId}/boards`),
  create: (projectId: string, data: { name: string }) =>
    api.post<Board>(`/projects/${projectId}/boards`, data),
  get: (id: string) => api.get<Board>(`/boards/${id}`),
  update: (id: string, data: { name?: string }) =>
    api.put<Board>(`/boards/${id}`, data),
  delete: (id: string) => api.delete(`/boards/${id}`),
};

export const taskApi = {
  list: (boardId: string) => api.get<Task[]>(`/boards/${boardId}/tasks`),
  create: (boardId: string, data: { title: string; description?: string }) =>
    api.post<Task>(`/boards/${boardId}/tasks`, data),
  get: (id: string) => api.get<Task>(`/tasks/${id}`),
  update: (id: string, data: { title?: string; description?: string; status?: Task['status'] }) =>
    api.put<Task>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

export default api;