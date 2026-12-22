import api from "./api";
import type { Photo, CreatePhoto, UpdatePhoto } from "../types/photo";
export const photoService = {
  async getAll(): Promise<Photo[]> {
    const response = await api.get<Photo[]>('/photos');
    return response.data;
  },
  async getById(id: number): Promise<Photo> {
    const response = await api.get<Photo>(`/photos/${id}`);
    return response.data;
  },
  async create(data: CreatePhoto): Promise<Photo> {
    const response = await api.post<Photo>('/photos', data);
    return response.data;
  },
  async update(id: number, data: UpdatePhoto): Promise<Photo> {
    const response = await api.put<Photo>(`/photos/${id}`, data);
    return response.data;
  },
  async patch(id: number, data: UpdatePhoto): Promise<Photo> {
    const response = await api.patch<Photo>(`/photos/${id}`, data);
    return response.data;
  },
  async delete(id: number): Promise<void> {
    await api.delete(`/photos/${id}`);
  },
  async getByAlbumId(albumId: number): Promise<Photo[]> {
    const response = await api.get<Photo[]>(`/albums/${albumId}/photos`);
    return response.data;
  },
};