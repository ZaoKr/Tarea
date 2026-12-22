
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useCrud } from '../Composables/usecrud'
import { commentsService } from '../services/comment.service.ts'
import type { Comment, CreateComment, UpdateComment } from '../types/commet'
import type { Post } from '../types/post'
import { postsService } from '../services/post.service'
import BaseModal from '../components/common/BaseModal.vue'
import CommentForm from '../components/forms/CommentForm.vue'

const {
  items: comments,
  loading,
  error,
  load,
  create,
  update,
  patch,
  remove,
} = useCrud<Comment, CreateComment, UpdateComment>(commentsService)

const search = ref('')
const postFilter = ref('')
const currentPage = ref(1)
const pageSize = 10

const showForm = ref(false)
const showDetails = ref(false)
const editingComment = ref<Comment | null>(null)
const selectedComment = ref<Comment | null>(null)
const selectedPost = ref<Post | null>(null)

const saving = ref(false)
const detailsLoading = ref(false)
const saveMethod = ref<'PUT' | 'PATCH'>('PUT')

const notification = ref('')
const notificationType = ref<'success' | 'error'>('success')

const filteredComments = computed(() => {
  const term = search.value.toLowerCase().trim()

  return comments.value.filter((comment) => {
    const matchesSearch =
      !term ||
      comment.name.toLowerCase().includes(term) ||
      comment.email.toLowerCase().includes(term) ||
      comment.body.toLowerCase().includes(term)

    const matchesPost =
      !postFilter.value ||
      comment.postId === Number(postFilter.value)

    return matchesSearch && matchesPost
  })
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredComments.value.length / pageSize)),
)

const paginatedComments = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredComments.value.slice(start, start + pageSize)
})

function notify(message: string, type: 'success' | 'error' = 'success') {
  notification.value = message
  notificationType.value = type
}

function openCreate() {
  editingComment.value = null
  saveMethod.value = 'PUT'
  showForm.value = true
}

function openEdit(comment: Comment) {
  editingComment.value = { ...comment }
  saveMethod.value = 'PUT'
  showForm.value = true
}

async function saveComment(data: CreateComment) {
  saving.value = true

  try {
    if (editingComment.value) {
      const id = editingComment.value.id

      if (saveMethod.value === 'PATCH') {
        await patch(id, data as UpdateComment)
      } else {
        await update(id, data)
      }

      notify('Comentario actualizado correctamente.')
    } else {
      await create(data)
      notify('Comentario creado correctamente.')
    }

    showForm.value = false
    currentPage.value = 1
  } catch {
    notify('No se pudo guardar el comentario.', 'error')
  } finally {
    saving.value = false
  }
}

async function deleteComment(comment: Comment) {
  const confirmed = window.confirm(
    `¿Estás seguro de eliminar el comentario ${comment.id}?`,
  )

  if (!confirmed) return

  try {
    await remove(comment.id)
    notify('Comentario eliminado correctamente.')

    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }
  } catch {
    notify('No se pudo eliminar el comentario.', 'error')
  }
}

async function openDetails(comment: Comment) {
  selectedComment.value = comment
  selectedPost.value = null
  showDetails.value = true
  detailsLoading.value = true

  try {
    selectedPost.value = await postsService.getById(comment.postId)
  } catch {
    selectedPost.value = null
  } finally {
    detailsLoading.value = false
  }
}

function changeFilters() {
  currentPage.value = 1
}

onMounted(load)
</script>

<template>
  <div class="comments-page">
    <div class="page-heading">
      <div>
        <h2>Comentarios</h2>
        <p>Administra los comentarios de las publicaciones.</p>
      </div>

      <button class="btn-primary" @click="openCreate">
        + Nuevo comentario
      </button>
    </div>

    <div
      v-if="notification"
      class="notification"
      :class="notificationType"
    >
      {{ notification }}
      <button @click="notification = ''">×</button>
    </div>

    <section class="content-card">
      <div class="toolbar">
        <input
          v-model="search"
          type="search"
          placeholder="Buscar por nombre, correo o contenido..."
          @input="changeFilters"
        />

        <input
          v-model="postFilter"
          type="number"
          min="1"
          placeholder="Filtrar por ID de publicación"
          @input="changeFilters"
        />
      </div>

      <div v-if="loading" class="state-message">
        Cargando comentarios...
      </div>

      <div v-else-if="error" class="state-message error-state">
        {{ error }}
        <button @click="load">Reintentar</button>
      </div>

      <div v-else-if="filteredComments.length === 0" class="state-message">
        No se encontraron comentarios.
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Publicación</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Comentario</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="comment in paginatedComments" :key="comment.id">
              <td>#{{ comment.id }}</td>
              <td>
                <span class="post-badge">Post #{{ comment.postId }}</span>
              </td>
              <td>{{ comment.name }}</td>
              <td>{{ comment.email }}</td>
              <td class="body-cell">{{ comment.body }}</td>
              <td>
                <div class="actions">
                  <button
                    class="btn-details"
                    title="Ver publicación"
                    @click="openDetails(comment)"
                  >
                    Ver
                  </button>

                  <button
                    class="btn-edit"
                    title="Editar"
                    @click="openEdit(comment)"
                  >
                    Editar
                  </button>

                  <button
                    class="btn-delete"
                    title="Eliminar"
                    @click="deleteComment(comment)"
                  >
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && !error && filteredComments.length > 0" class="pagination">
        <span>
          Mostrando {{ paginatedComments.length }} de
          {{ filteredComments.length }} comentarios
        </span>

        <div>
          <button
            :disabled="currentPage <= 1"
            @click="currentPage--"
          >
            Anterior
          </button>

          <span>{{ currentPage }} / {{ totalPages }}</span>

          <button
            :disabled="currentPage >= totalPages"
            @click="currentPage++"
          >
            Siguiente
          </button>
        </div>
      </div>
    </section>

    <BaseModal
      :show="showForm"
      :title="editingComment ? 'Editar comentario' : 'Nuevo comentario'"
      @close="showForm = false"
    >
      <div v-if="editingComment" class="method-selector">
        <label for="method">Método de actualización:</label>
        <select id="method" v-model="saveMethod">
          <option value="PUT">PUT - Reemplazar</option>
          <option value="PATCH">PATCH - Modificar</option>
        </select>
      </div>

      <CommentForm
        :initial-data="editingComment"
        :loading="saving"
        @submit="saveComment"
        @cancel="showForm = false"
      />
    </BaseModal>

    <BaseModal
      :show="showDetails"
      title="Detalle del comentario"
      @close="showDetails = false"
    >
      <div v-if="selectedComment" class="details-content">
        <h3>{{ selectedComment.name }}</h3>
        <p><strong>Correo:</strong> {{ selectedComment.email }}</p>
        <p><strong>Publicación:</strong> #{{ selectedComment.postId }}</p>
        <p><strong>Comentario:</strong></p>
        <blockquote>{{ selectedComment.body }}</blockquote>

        <div class="related-post">
          <h4>Publicación relacionada</h4>

          <p v-if="detailsLoading">Cargando publicación...</p>

          <template v-else-if="selectedPost">
            <strong>{{ selectedPost.title }}</strong>
            <p>{{ selectedPost.body }}</p>
          </template>

          <p v-else>No se pudo cargar la publicación relacionada.</p>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<style scoped>
.comments-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.page-heading h2 {
  margin: 0 0 6px;
  font-size: 23px;
  color: #1e293b;
}

.page-heading p {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

button {
  cursor: pointer;
}

.btn-primary {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 11px 16px;
  border-radius: 7px;
  font-weight: 600;
}

.content-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.toolbar {
  display: flex;
  gap: 12px;
  padding: 18px;
}

.toolbar input {
  padding: 11px 13px;
  border: 1px solid #dbe2ea;
  border-radius: 7px;
  outline: none;
  font: inherit;
  font-size: 13px;
}

.toolbar input[type="search"] {
  flex: 1;
}

.toolbar input[type="number"] {
  width: 220px;
}

.toolbar input:focus {
  border-color: #6366f1;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th {
  background: #f8fafc;
  color: #64748b;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

th, td {
  padding: 14px 16px;
  border-top: 1px solid #edf0f4;
}

td {
  font-size: 13px;
  color: #475569;
}

.body-cell {
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.post-badge {
  background: #eef2ff;
  color: #4f46e5;
  padding: 5px 8px;
  border-radius: 5px;
  font-size: 12px;
}

.actions {
  display: flex;
  gap: 6px;
}

.actions button {
  padding: 6px 9px;
  border: none;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 600;
}

.btn-details {
  background: #e0f2fe;
  color: #0369a1;
}

.btn-edit {
  background: #fef3c7;
  color: #92400e;
}

.btn-delete {
  background: #fee2e2;
  color: #b91c1c;
}

.state-message {
  padding: 45px 20px;
  text-align: center;
  color: #64748b;
}

.error-state {
  color: #dc2626;
}

.error-state button {
  display: block;
  margin: 12px auto 0;
  border: none;
  background: #4f46e5;
  color: white;
  padding: 8px 14px;
  border-radius: 6px;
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
  font-size: 18px;
  color: inherit;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 18px;
  border-top: 1px solid #edf0f4;
  color: #64748b;
  font-size: 12px;
}

.pagination div {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination button {
  border: 1px solid #dbe2ea;
  background: white;
  padding: 7px 11px;
  border-radius: 5px;
  color: #475569;
}

.pagination button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.method-selector {
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.method-selector select {
  padding: 8px;
  border: 1px solid #dbe2ea;
  border-radius: 6px;
}

.details-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: #475569;
  font-size: 14px;
}

.details-content h3 {
  margin: 0;
  color: #1e293b;
}

.details-content p {
  margin: 0;
}

.details-content blockquote {
  margin: 0;
  padding: 12px;
  background: #f8fafc;
  border-left: 3px solid #6366f1;
  border-radius: 4px;
}

.related-post {
  margin-top: 12px;
  padding: 15px;
  background: #f1f5f9;
  border-radius: 7px;
}

.related-post h4 {
  margin: 0 0 10px;
  color: #334155;
}

.related-post strong {
  display: block;
  margin-bottom: 8px;
  color: #1e293b;
}

@media (max-width: 768px) {
  .page-heading,
  .toolbar,
  .pagination {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar input[type="number"] {
    width: 100%;
  }

  .pagination div {
    justify-content: space-between;
  }
}
</style>
