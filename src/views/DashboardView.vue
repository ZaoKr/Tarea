
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {postsService} from '../services/post.service.ts'
import {commentsService} from '../services/comment.service.ts'
import {userService} from '../services/user.service.ts'
import {albumService} from '../services/album.service.ts'
import {photoService} from '../services/photo.service.ts'
import {todoService} from '../services/todo.service.ts'
interface Statistic {
  name: string
  count: number
  description: string
  path: string
  icon: string
}

const statistics = ref<Statistic[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

async function loadStatistics() {
  loading.value = true
  error.value = null

  try {
    const [
      posts,
      comments,
      users,
      albums,
      photos,
      todos,
    ] = await Promise.all([
      postsService.getAll(),
      commentsService.getAll(),
      userService.getAll(),
      albumService.getAll(),
      photoService.getAll(),
      todoService.getAll()
    ])

    statistics.value = [
      {
        name: 'Posts',
        count: posts.length,
        description: 'Publicaciones registradas',
        path: '/posts',
        icon: 'P',
      },
      {
        name: 'Comments',
        count: comments.length,
        description: 'Comentarios registrados',
        path: '/comments',
        icon: 'C',
      },
      {
        name: 'Users',
        count: users.length,
        description: 'Usuarios registrados',
        path: '/users',
        icon: 'U',
      },
      {
        name: 'Albums',
        count: albums.length,
        description: 'Álbumes registrados',
        path: '/albums',
        icon: 'A',
      },
      {
        name: 'Photos',
        count: photos.length,
        description: 'Fotografías registradas',
        path: '/photos',
        icon: 'F',
      },
      {
        name: 'Todos',
        count: todos.length,
        description: 'Tareas registradas',
        path: '/todos',
        icon: 'T',
      },
    ]
  } catch {
    error.value = 'No fue posible cargar las estadísticas. Comprueba tu conexión con JSONPlaceholder.'
  } finally {
    loading.value = false
  }
}

onMounted(loadStatistics)
</script>

<template>
  <div class="dashboard">

    <div class="welcome-section">
      <div>
        <h2>Bienvenido al Dashboard</h2>
        <p>Resumen general de los recursos disponibles en la API.</p>
      </div>

      <button
        class="refresh-button"
        @click="loadStatistics"
        :disabled="loading"
      >
        {{ loading ? 'Cargando...' : 'Actualizar datos' }}
      </button>
    </div>

    <div v-if="loading" class="dashboard-message">
      Cargando estadísticas...
    </div>

    <div v-else-if="error" class="dashboard-error">
      <p>{{ error }}</p>
      <button @click="loadStatistics">Reintentar</button>
    </div>

    <div v-else class="statistics-grid">
      <RouterLink
        v-for="stat in statistics"
        :key="stat.name"
        :to="stat.path"
        class="stat-card"
      >
        <div class="stat-header">
          <span class="stat-icon">{{ stat.icon }}</span>
          <span class="stat-label">{{ stat.name }}</span>
        </div>

        <h3>{{ stat.count }}</h3>

        <p>{{ stat.description }}</p>

        <span class="stat-link">Administrar recurso →</span>
      </RouterLink>
    </div>

    <div class="dashboard-info">
      <h3>Información del proyecto</h3>
      <p>
        Esta aplicación permite administrar los recursos de JSONPlaceholder
        mediante operaciones CRUD utilizando Vue 3, TypeScript y Axios.
      </p>
    </div>

  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.welcome-section h2 {
  font-size: 23px;
  margin-bottom: 8px;
}

.welcome-section p {
  color: #64748b;
  font-size: 14px;
}

.refresh-button,
.dashboard-error button {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 11px 17px;
  border-radius: 7px;
  cursor: pointer;
}

.refresh-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.statistics-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.stat-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 22px;
  color: #1e293b;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);
}

.stat-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stat-icon {
  width: 38px;
  height: 38px;
  background: #eef2ff;
  color: #4f46e5;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-weight: bold;
}

.stat-label {
  color: #64748b;
  font-size: 14px;
}

.stat-card h3 {
  font-size: 30px;
  margin: 20px 0 5px;
}

.stat-card p {
  color: #64748b;
  font-size: 12px;
}

.stat-link {
  display: block;
  margin-top: 20px;
  color: #4f46e5;
  font-size: 12px;
  font-weight: bold;
}

.dashboard-info {
  background: white;
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

.dashboard-info h3 {
  margin-bottom: 10px;
  font-size: 16px;
}

.dashboard-info p {
  color: #64748b;
  font-size: 13px;
  line-height: 1.7;
}

.dashboard-message {
  padding: 30px;
  text-align: center;
  background: white;
  border-radius: 10px;
  color: #64748b;
}

.dashboard-error {
  padding: 20px;
  background: #fef2f2;
  color: #b91c1c;
  border-radius: 10px;
}

.dashboard-error button {
  margin-top: 12px;
}

@media (max-width: 900px) {
  .statistics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 550px) {
  .statistics-grid {
    grid-template-columns: 1fr;
  }

  .welcome-section {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
