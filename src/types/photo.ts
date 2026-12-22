
export interface Photo {
  albumId: number
  id: number
  title: string
  url: string
  thumbnailUrl: string
}

export interface CreatePhoto {
  albumId: number
  title: string
  url: string
  thumbnailUrl: string
}

export interface UpdatePhoto {
  albumId?: number
  title?: string
  url?: string
  thumbnailUrl?: string
}
