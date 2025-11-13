import axios from 'axios'
import type { Book, Asset, User, PaginatedResponse } from '@/types'

const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Books API
export const booksApi = {
  getAll: async (page = 1, pageSize = 20): Promise<PaginatedResponse<Book>> => {
    const { data } = await api.get('/books', { params: { page, pageSize } })
    return data
  },

  getById: async (id: string): Promise<Book> => {
    const { data } = await api.get(`/books/${id}`)
    return data
  },

  create: async (book: Partial<Book>): Promise<Book> => {
    const { data } = await api.post('/books', book)
    return data
  },

  update: async (id: string, updates: Partial<Book>): Promise<Book> => {
    const { data } = await api.put(`/books/${id}`, updates)
    return data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/books/${id}`)
  },

  export: async (id: string): Promise<Blob> => {
    const { data } = await api.get(`/books/${id}/export`, {
      responseType: 'blob',
    })
    return data
  },
}

// Assets API
export const assetsApi = {
  getAll: async (page = 1, pageSize = 50): Promise<PaginatedResponse<Asset>> => {
    const { data } = await api.get('/assets', { params: { page, pageSize } })
    return data
  },

  getById: async (id: string): Promise<Asset> => {
    const { data } = await api.get(`/assets/${id}`)
    return data
  },

  upload: async (file: File, metadata?: Record<string, any>): Promise<Asset> => {
    const formData = new FormData()
    formData.append('file', file)
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata))
    }

    const { data } = await api.post('/assets', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/assets/${id}`)
  },
}

// Users / Auth API
export const authApi = {
  login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('auth_token', data.token)
    return data
  },

  register: async (username: string, email: string, password: string): Promise<{ token: string; user: User }> => {
    const { data } = await api.post('/auth/register', { username, email, password })
    localStorage.setItem('auth_token', data.token)
    return data
  },

  logout: () => {
    localStorage.removeItem('auth_token')
  },

  getCurrentUser: async (): Promise<User> => {
    const { data } = await api.get('/auth/me')
    return data
  },
}

export default api
