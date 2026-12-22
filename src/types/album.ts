
export interface Album {
  userId: number
  id: number
  title: string
}

export interface CreateAlbum {
  userId: number
  title: string
}

export interface UpdateAlbum {
  userId?: number
  title?: string
}
