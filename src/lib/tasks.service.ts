// src/lib/tasks.service.ts
import { api } from './api';
import { Task, CreateTaskInput, UpdateTaskInput, TaskFilters, PaginatedResponse, ApiResponse } from '@/types';

export const tasksService = {
  async getAll(filters: TaskFilters = {}): Promise<PaginatedResponse<Task>> {
    const params = new URLSearchParams();
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.search) params.set('search', filters.search);
    const { data } = await api.get(`/tasks?${params.toString()}`);
    return data;
  },

  async getById(id: string): Promise<Task> {
    const { data } = await api.get<ApiResponse<Task>>(`/tasks/${id}`);
    return data.data;
  },

  async create(input: CreateTaskInput): Promise<Task> {
    const { data } = await api.post<ApiResponse<Task>>('/tasks', input);
    return data.data;
  },

  async update(id: string, input: UpdateTaskInput): Promise<Task> {
    const { data } = await api.patch<ApiResponse<Task>>(`/tasks/${id}`, input);
    return data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  async toggle(id: string): Promise<Task> {
    const { data } = await api.post<ApiResponse<Task>>(`/tasks/${id}/toggle`);
    return data.data;
  },
};
