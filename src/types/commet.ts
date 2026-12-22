
export interface Comment {
  postId: number
  id: number
  name: string
  email: string
  body: string
}

export interface CreateComment {
  postId: number
  name: string
  email: string
  body: string
}

export interface UpdateComment {
  name?: string
  email?: string
  body?: string
  postId?: number
}
