
export interface Todo {
  userId: number
  id: number
  title: string
  completed: boolean
}

export interface CreateTodo {
  userId: number
  title: string
  completed: boolean
}

export interface UpdateTodo {
  userId?: number
  title?: string
  completed?: boolean
}
