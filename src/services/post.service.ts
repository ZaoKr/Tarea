
import api from './api'
import type { Post, CreatePost, UpdatePost } from '../types/post'
import type { Comment } from '../types/commet'

export const postsService = {
  async getAll(): Promise<Post[]> {
    const response = await api.get<Post[]>('/posts')
    return response.data
  },

  async getById(id: number): Promise<Post> {
    const response = await api.get<Post>(`/posts/${id}`)
    return response.data
  },

  async create(data: CreatePost): Promise<Post> {
    const response = await api.post<Post>('/posts', data)
    return response.data
  },

  async update(id: number, data: UpdatePost): Promise<Post> {
    const response = await api.put<Post>(`/posts/${id}`, data)
    return response.data
  },

  async patch(id: number, data: UpdatePost): Promise<Post> {
    const response = await api.patch<Post>(`/posts/${id}`, data)
    return response.data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/posts/${id}`)
  },
  async getByPost(postId: number): Promise<Comment[]> {
    const response = await api.get<Comment[]>(`/posts/${postId}/comments`)
    return response.data
  },
}
