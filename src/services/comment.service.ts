import api from './api'
import type { Comment,CreateComment,UpdateComment } from '../types/commet'
export const commentsService = {
  async getAll(): Promise<Comment[]> {
    const response = await api.get<Comment[]>('/comments')
    return response.data
  },
  async getById(id:number): Promise<Comment> {
    const response= await api.get<Comment>(`/comments/${id}`)
    return response.data
  },
  async create(data: CreateComment): Promise<Comment> {
    const response = await api.post<Comment>('/comments', data)
    return response.data
  },
  async update(id: number, data: CreateComment): Promise<Comment> {
    const response = await api.put<Comment>(`/comments/${id}`, data)
    return response.data
  },
  async patch(id: number, data: UpdateComment): Promise<Comment> {
    const response = await api.patch<Comment>(`/comments/${id}`, data)
    return response.data
  },
  async delete(id: number): Promise<void> {
    await api.delete(`/comments/${id}`)
  }
}