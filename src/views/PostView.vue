
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useCrud } from '../Composables/usecrud.ts'
import { postsService } from '../services/post.service.ts'
import type { Post, CreatePost, UpdatePost } from '../types/post'
import type { Comment } from '../types/commet'

import BaseModal from '../components/common/BaseModal.vue'
import PostForm from '../components/forms/PostForm.vue'

const {
  items: posts,
  loading,
  error,
  load,
  create,
  update,
  patch,
  remove,
} = useCrud<Post, CreatePost, UpdatePost>(postsService)

const search = ref('')
const currentPage = ref(1)
const pageSize = 10

const showForm = ref(false)
const showDetails = ref(false)
const editingPost = ref<Post | null>(null)
const selectedPost = ref<Post | null>(null)
const selectedComments = ref<Comment[]>([])
const commentsLoading = ref(false)
const saving = ref(false)
const saveMethod = ref<'PUT' | 'PATCH'>('PUT')
const notification = ref('')
const notificationType = ref<'success' | 'error'>('success')

const filteredPosts = computed(() => {
  const term = search.value.toLowerCase().trim()

  return posts.value.filter(post =>
    post.title.toLowerCase().includes(term) ||
    post.body.toLowerCase().includes(term)
  )
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredPosts.value.length / pageSize))
)

const paginatedPosts = computed(() => {
  const start = (currentPage.value - 1) * pageSize

  return filteredPosts.value.slice(start, start + pageSize)
})

function notify(message: string, type: 'success' | 'error' = 'success') {
  notification.value = message
  notificationType.value = type
}

function openCreate() {
  editingPost.value = null
  saveMethod.value = 'PUT'
  showForm.value = true
}

function openEdit(post: Post) {
  editingPost.value = post
  saveMethod.value = 'PUT'
  showForm.value = true
}

async function savePost(data: CreatePost) {
  saving.value = true

  try {
    if (editingPost.value) {
      if (saveMethod.value === 'PUT') {
        await update(editingPost.value.id, data)
      } else {
        await patch(editingPost.value.id, data)
      }

      notify('Publicación actualizada correctamente.')
    } else {
      await create(data)
      notify('Publicación creada correctamente.')
      currentPage.value = totalPages.value
    }

    showForm.value = false
    editingPost.value = null
  } catch {
    notify('No se pudo guardar la publicación.', 'error')
  } finally {
    saving.value = false
  }
}

async function deletePost(post: Post) {
  const confirmed = window.confirm(
    `¿Estás seguro de eliminar la publicación ${post.id}?`
  )

  if (!confirmed) return

  try {
    await remove(post.id)

    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }

    notify('Publicación eliminada correctamente.')
  } catch {
    notify('No se pudo eliminar la publicación.', 'error')
  }
}

async function openDetails(post: Post) {
  selectedPost.value = post
  selectedComments.value = []
  showDetails.value = true
  commentsLoading.value = true

  try {
    selectedComments.value = await postsService.getByPost(post.id)
  } catch {
    notify('No se pudieron cargar los comentarios.', 'error')
  } finally {
    commentsLoading.value = false
  }
}

function changeSearch() {
  currentPage.value = 1
}

onMounted(load)
</script>

<template>
  <div class="posts-page">

    <div class="page-heading">
      <div>
        <h2>Publicaciones</h2>
        <p>Administra las publicaciones de JSONPlaceholder.</p>
      </div>

      <button class="primary-button" @click="openCreate">
        + Nueva publicación
      </button>
    </div>

    <div v-if="notification" class="notification" :class="notificationType">
      <span>{{ notification }}</span>
      <button @click="notification = ''">×</button>
    </div>

    <div class="toolbar">
      <input
        v-model="search"
        @input="changeSearch"
        type="search"
        placeholder="Buscar por título o contenido..."
      />

      <span>{{ filteredPosts.length }} publicaciones</span>

      <button class="secondary-button" @click="load" :disabled="loading">
        {{ loading ? 'Cargando...' : 'Actualizar' }}
      </button>
    </div>

    <div v-if="loading" class="message">
      Cargando publicaciones...
    </div>

    <div v-else-if="error" class="error-message">
      {{ error }}
      <button @click="load">Reintentar</button>
    </div>

    <div v-else-if="paginatedPosts.length === 0" class="message">
      No se encontraron publicaciones.
    </div>

    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Usuario</th>
            <th>Título</th>
            <th>Contenido</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="post in paginatedPosts" :key="post.id">
            <td>{{ post.id }}</td>
            <td>{{ post.userId }}</td>
            <td class="post-title">{{ post.title }}</td>
            <td class="post-body">{{ post.body }}</td>

            <td>
              <div class="actions">
                <button class="detail-button" @click="openDetails(post)">
                  Ver
                </button>

                <button class="edit-button" @click="openEdit(post)">
                  Editar
                </button>

                <button class="delete-button" @click="deletePost(post)">
                  Eliminar
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!loading && filteredPosts.length > 0" class="pagination">
      <button
        @click="currentPage--"
        :disabled="currentPage === 1"
      >
        Anterior
      </button>

      <span>Página {{ currentPage }} de {{ totalPages }}</span>

      <button
        @click="currentPage++"
        :disabled="currentPage >= totalPages"
      >
        Siguiente
      </button>
    </div>

    <!-- FORMULARIO -->

    <BaseModal
      :show="showForm"
      :title="editingPost ? 'Editar publicación' : 'Nueva publicación'"
      @close="showForm = false"
    >
      <div class="method-selector" v-if="editingPost">
        <label for="method">Método HTTP:</label>

        <select id="method" v-model="saveMethod">
          <option value="PUT">PUT - Reemplazar</option>
          <option value="PATCH">PATCH - Actualizar parcialmente</option>
        </select>
      </div>

      <PostForm
        :initial-data="editingPost"
        :loading="saving"
        @submit="savePost"
        @cancel="showForm = false"
      />
    </BaseModal>

    <!-- DETALLES Y COMENTARIOS -->

    <BaseModal
      :show="showDetails"
      title="Detalles de la publicación"
      @close="showDetails = false"
    >
      <div v-if="selectedPost" class="post-details">
        <p><strong>ID:</strong> {{ selectedPost.id }}</p>
        <p><strong>Usuario:</strong> {{ selectedPost.userId }}</p>
        <h3>{{ selectedPost.title }}</h3>
        <p>{{ selectedPost.body }}</p>

        <hr />

        <h3>Comentarios relacionados</h3>

        <p v-if="commentsLoading">Cargando comentarios...</p>

        <p v-else-if="selectedComments.length === 0">
          No hay comentarios disponibles.
        </p>

        <div
          v-for="comment in selectedComments"
          :key="comment.id"
          class="comment-card"
        >
          <strong>{{ comment.name }}</strong>
          <small>{{ comment.email }}</small>
          <p>{{ comment.body }}</p>
        </div>
      </div>
    </BaseModal>

  </div>
</template>

<style scoped>
.posts-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.page-heading h2 {
  font-size: 23px;
  margin-bottom: 7px;
}

.page-heading p {
  color: #64748b;
  font-size: 13px;
}

.primary-button,
.secondary-button {
  padding: 11px 16px;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  font-size: 13px;
}

.primary-button {
  background: #4f46e5;
  color: white;
}

.secondary-button {
  background: #e2e8f0;
  color: #334155;
}

.secondary-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 15px;
  background: white;
  padding: 15px;
  border-radius: 9px;
  border: 1px solid #e2e8f0;
}

.toolbar input {
  flex: 1;
  min-width: 0;
  padding: 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  outline: none;
}

.toolbar span {
  color: #64748b;
  font-size: 12px;
  white-space: nowrap;
}

.table-container {
  overflow-x: auto;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 850px;
}

th {
  background: #f8fafc;
  color: #64748b;
  font-size: 11px;
  text-transform: uppercase;
  text-align: left;
}

th, td {
  padding: 14px;
  border-bottom: 1px solid #e2e8f0;
}

td {
  font-size: 12px;
  vertical-align: middle;
}

.post-title {
  max-width: 200px;
  font-weight: bold;
}

.post-body {
  max-width: 250px;
  color: #64748b;
}

.actions {
  display: flex;
  gap: 6px;
}

.actions button {
  border: none;
  border-radius: 5px;
  padding: 7px 9px;
  cursor: pointer;
  font-size: 11px;
}

.detail-button {
  background: #e0e7ff;
  color: #4338ca;
}

.edit-button {
  background: #fef3c7;
  color: #92400e;
}

.delete-button {
  background: #fee2e2;
  color: #b91c1c;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
}

.pagination button {
  padding: 9px 14px;
  background: white;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  cursor: pointer;
}

.pagination button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pagination span {
  font-size: 12px;
  color: #64748b;
}

.message {
  background: white;
  padding: 30px;
  text-align: center;
  border-radius: 9px;
  color: #64748b;
}

.error-message {
  background: #fee2e2;
  padding: 20px;
  border-radius: 8px;
  color: #b91c1c;
}

.error-message button {
  display: block;
  margin-top: 10px;
}

.notification {
  padding: 12px 15px;
  border-radius: 7px;
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.notification.success {
  background: #dcfce7;
  color: #166534;
}

.notification.error {
  background: #fee2e2;
  color: #991b1b;
}

.notification button {
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 18px;
}

.method-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  font-size: 13px;
}

.method-selector select {
  padding: 8px;
  border: 1px solid #cbd5e1;
  border-radius: 5px;
}

.post-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 13px;
  line-height: 1.6;
}

.post-details h3 {
  font-size: 16px;
}

.post-details hr {
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 10px 0;
}

.comment-card {
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
}

.comment-card strong,
.comment-card small {
  display: block;
}

.comment-card small {
  color: #6366f1;
  margin: 5px 0;
}

@media (max-width: 650px) {
  .page-heading {
    flex-direction: column;
    align-items: flex-start;
  }

  .toolbar {
    flex-wrap: wrap;
  }

  .toolbar input {
    flex-basis: 100%;
  }
}
</style>
