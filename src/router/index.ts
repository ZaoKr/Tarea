
import { createRouter, createWebHistory } from 'vue-router'

import DashboardView from '../views/DashboardView.vue'
import PostView from '../views/PostView.vue'
import CommentsView from '../views/CommentsView.vue'
import UsersView from '../views/UsersView.vue'
import AlbumsView from '../views/AlbumView.vue'
import PhotosView from '../views/PhotosView.vue'
import TodosView from '../views/TodosView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
    },
    {
      path: '/posts',
      name: 'posts',
      component: PostView,
    },
    {
      path: '/comments',
      name: 'comments',
      component: CommentsView,
    },
    {
      path: '/users',
      name: 'users',
      component: UsersView,
    },
    {
      path: '/albums',
      name: 'albums',
      component: AlbumsView,
    },
    {
      path: '/photos',
      name: 'photos',
      component: PhotosView,
    },
    {
      path: '/todos',
      name: 'todos',
      component: TodosView,
    },
  ],
})

export default router
