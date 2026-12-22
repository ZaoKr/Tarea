import api from "./api";
import type { Album, CreateAlbum, UpdateAlbum } from "../types/album";

export const albumService = {
  async getAll(): Promise<Album[]> {
    const response = await api.get<Album[]>('/albums');
    return response.data
  },
  async getById(id:number): Promise<Album> {
    const response = await api.get<Album>(`/albums/${id}`);
    return response.data
  },
  async create(data: CreateAlbum): Promise<Album> {
    const response = await api.post<Album>('/albums', data);
    return response.data
  },
  async update(id:number,data: UpdateAlbum): Promise<Album> {
    const response = await api.put<Album>(`/albums/${id}`, data);
    return response.data
 },
 async patch(id:number,data: UpdateAlbum): Promise<Album> {
    const response = await api.patch<Album>(`/albums/${id}`, data);
    return response.data
  },
  async delete(id:number): Promise<void> {
    await api.delete(`/albums/${id}`);
  },
  async getPhotos(albumId:number): Promise<any[]> {
    const response = await api.get<any[]>(`/albums/${albumId}/photos`);
    return response.data
  }, 
    
}