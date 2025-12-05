import axios from 'axios';
import type { User, Token, APIKey, Chat, APIKeyCreate, ChatCreate } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (username: string, email: string, password: string): Promise<User> => {
    const response = await api.post<User>('/api/auth/register', {
      username,
      email,
      password,
    });
    return response.data;
  },

  login: async (username: string, password: string): Promise<Token> => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    const response = await api.post<Token>('/api/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    if (response.data.access_token) {
      localStorage.setItem('access_token', response.data.access_token);
    }
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/api/auth/me');
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
  },
};

// API Keys API
export const apiKeysAPI = {
  getAll: async (): Promise<APIKey[]> => {
    const response = await api.get<APIKey[]>('/api/api-keys');
    return response.data;
  },

  create: async (data: APIKeyCreate): Promise<APIKey> => {
    const response = await api.post<APIKey>('/api/api-keys', data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/api-keys/${id}`);
  },
};

// Chats API
export const chatsAPI = {
  getAll: async (skip = 0, limit = 100): Promise<Chat[]> => {
    const response = await api.get<Chat[]>('/api/chats', {
      params: { skip, limit },
    });
    return response.data;
  },

  getById: async (id: number): Promise<Chat> => {
    const response = await api.get<Chat>(`/api/chats/${id}`);
    return response.data;
  },

  create: async (data: ChatCreate): Promise<Chat> => {
    const response = await api.post<Chat>('/api/chats', data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/chats/${id}`);
  },

  exportCSV: async (): Promise<Blob> => {
    const response = await api.get('/api/export/chats/csv', {
      responseType: 'blob',
    });
    return response.data;
  },
};

