import api from "./api";
import type { Todo, CreateTodo, UpdateTodo } from "../types/todo";
export const todoService = {
  async getAll(): Promise<Todo[]> {
    const response = await api.get<Todo[]>('/todos');
    return response.data;
  },
    async getById(id: number): Promise<Todo> {
        const response = await api.get<Todo>(`/todos/${id}`);
        return response.data;
    },
    async create(data: CreateTodo): Promise<Todo> {
        const response = await api.post<Todo>('/todos', data);
        return response.data;
    },
    async update(id: number, data: UpdateTodo): Promise<Todo> {
        const response = await api.put<Todo>(`/todos/${id}`, data);
        return response.data;
    },
    async patch(id: number, data: UpdateTodo): Promise<Todo> {
        const response = await api.patch<Todo>(`/todos/${id}`, data);
        return response.data;
    },
    async delete(id: number): Promise<void> {
        await api.delete(`/todos/${id}`);
    },}