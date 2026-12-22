
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useCrud } from '../Composables/usecrud'
import { userService } from '../services/user.service'
import type { User, CreateUser, UpdateUser } from '../types/user'
import BaseModal from '../components/common/BaseModal.vue'
import UserForm from '../components/forms/UserForm.vue'

const {
  items: users,
  loading,
  error,
  load,
  create,
  update,
  patch,
  remove,
} = useCrud<User, CreateUser, UpdateUser>(userService)

const search = ref('')
const currentPage = ref(1)
const pageSize = 10

const showForm = ref(false)
const showDetails = ref(false)
const editingUser = ref<User | null>(null)
const selectedUser = ref<User | null>(null)

const saving = ref(false)
const saveMethod = ref<'PUT' | 'PATCH'>('PUT')

const notification = ref('')
const notificationType = ref<'success' | 'error'>('success')

const filteredUsers = computed(() => {
  const term = search.value.toLowerCase().trim()

  if (!term) return users.value

  return users.value.filter((user) =>
    user.name.toLowerCase().includes(term) ||
    user.username.toLowerCase().includes(term) ||
    user.email.toLowerCase().includes(term) ||
    user.company.name.toLowerCase().includes(term) ||
    user.address.city.toLowerCase().includes(term)
  )
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredUsers.value.length / pageSize)),
)

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredUsers.value.slice(start, start + pageSize)
})

function notify(message: string, type: 'success' | 'error' = 'success') {
  notification.value = message
  notificationType.value = type
}

function openCreate() {
  editingUser.value = null
  saveMethod.value = 'PUT'
  showForm.value = true
}

function openEdit(user: User) {
  editingUser.value = { ...user }
  saveMethod.value = 'PUT'
  showForm.value = true
}

async function saveUser(data: CreateUser) {
  saving.value = true

  try {
    if (editingUser.value) {
      const id = editingUser.value.id

      if (saveMethod.value === 'PATCH') {
        await patch(id, data as UpdateUser)
      } else {
        await update(id, data)
      }

      notify('Usuario actualizado correctamente.')
    } else {
      await create(data)
      notify('Usuario creado correctamente.')
    }

    showForm.value = false
    currentPage.value = 1
  } catch {
    notify('No se pudo guardar el usuario.', 'error')
  } finally {
    saving.value = false
  }
}

async function deleteUser(user: User) {
  const confirmed = window.confirm(
    `¿Estás seguro de eliminar al usuario ${user.name}?`,
  )

  if (!confirmed) return

  try {
    await remove(user.id)
    notify('Usuario eliminado correctamente.')

    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }
  } catch {
    notify('No se pudo eliminar el usuario.', 'error')
  }
}

function openDetails(user: User) {
  selectedUser.value = user
  showDetails.value = true
}

function changeSearch() {
  currentPage.value = 1
}

onMounted(load)
</script>

<template>
  <div class="users-page">
    <div class="page-heading">
      <div>
        <h2>Usuarios</h2>
        <p>Administra los usuarios y consulta su información completa.</p>
      </div>

      <button class="btn-primary" @click="openCreate">
        + Nuevo usuario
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
          placeholder="Buscar por nombre, usuario, correo, ciudad o empresa..."
          @input="changeSearch"
        />
      </div>

      <div v-if="loading" class="state-message">
        Cargando usuarios...
      </div>

      <div v-else-if="error" class="state-message error-state">
        {{ error }}
        <button @click="load">Reintentar</button>
      </div>

      <div v-else-if="filteredUsers.length === 0" class="state-message">
        No se encontraron usuarios.
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Usuario</th>
              <th>Correo</th>
              <th>Ciudad</th>
              <th>Empresa</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="user in paginatedUsers" :key="user.id">
              <td>#{{ user.id }}</td>
              <td class="name-cell">{{ user.name }}</td>
              <td>@{{ user.username }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.address.city }}</td>
              <td>{{ user.company.name }}</td>
              <td>
                <div class="actions">
                  <button
                    class="btn-details"
                    title="Ver detalles"
                    @click="openDetails(user)"
                  >
                    Ver
                  </button>

                  <button
                    class="btn-edit"
                    title="Editar"
                    @click="openEdit(user)"
                  >
                    Editar
                  </button>

                  <button
                    class="btn-delete"
                    title="Eliminar"
                    @click="deleteUser(user)"
                  >
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="!loading && !error && filteredUsers.length > 0"
        class="pagination"
      >
        <span>
          Mostrando {{ paginatedUsers.length }} de
          {{ filteredUsers.length }} usuarios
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
      :title="editingUser ? 'Editar usuario' : 'Nuevo usuario'"
      @close="showForm = false"
    >
      <div v-if="editingUser" class="method-selector">
        <label for="method">Método de actualización:</label>

        <select id="method" v-model="saveMethod">
          <option value="PUT">PUT - Reemplazar</option>
          <option value="PATCH">PATCH - Modificar</option>
        </select>
      </div>

      <UserForm
        :initial-data="editingUser"
        :loading="saving"
        @submit="saveUser"
        @cancel="showForm = false"
      />
    </BaseModal>

    <BaseModal
      :show="showDetails"
      title="Información del usuario"
      @close="showDetails = false"
    >
      <div v-if="selectedUser" class="details-content">
        <section class="detail-section">
          <h3>Información personal</h3>
          <p><strong>ID:</strong> {{ selectedUser.id }}</p>
          <p><strong>Nombre:</strong> {{ selectedUser.name }}</p>
          <p><strong>Usuario:</strong> @{{ selectedUser.username }}</p>
          <p><strong>Correo:</strong> {{ selectedUser.email }}</p>
          <p><strong>Teléfono:</strong> {{ selectedUser.phone }}</p>
          <p><strong>Sitio web:</strong> {{ selectedUser.website }}</p>
        </section>

        <section class="detail-section">
          <h3>Dirección</h3>
          <p><strong>Calle:</strong> {{ selectedUser.address.street }}</p>
          <p><strong>Suite:</strong> {{ selectedUser.address.suite }}</p>
          <p><strong>Ciudad:</strong> {{ selectedUser.address.city }}</p>
          <p><strong>Código postal:</strong> {{ selectedUser.address.zipcode }}</p>
        </section>

        <section class="detail-section">
          <h3>Ubicación geográfica</h3>
          <p><strong>Latitud:</strong> {{ selectedUser.address.geo.lat }}</p>
          <p><strong>Longitud:</strong> {{ selectedUser.address.geo.lng }}</p>
        </section>

        <section class="detail-section">
          <h3>Empresa</h3>
          <p><strong>Nombre:</strong> {{ selectedUser.company.name }}</p>
          <p><strong>Frase:</strong> {{ selectedUser.company.catchPhrase }}</p>
          <p><strong>Actividad:</strong> {{ selectedUser.company.bs }}</p>
        </section>
      </div>
    </BaseModal>
  </div>
</template>

<style scoped>
.users-page {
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
  padding: 18px;
}

.toolbar input {
  width: 100%;
  padding: 11px 13px;
  border: 1px solid #dbe2ea;
  border-radius: 7px;
  outline: none;
  font: inherit;
  font-size: 13px;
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

.name-cell {
  font-weight: 600;
  color: #1e293b;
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
  gap: 16px;
  color: #475569;
  font-size: 13px;
}

.detail-section {
  padding: 14px;
  background: #f8fafc;
  border-radius: 7px;
}

.detail-section h3 {
  margin: 0 0 12px;
  color: #334155;
  font-size: 14px;
}

.detail-section p {
  margin: 7px 0;
  overflow-wrap: anywhere;
}

@media (max-width: 768px) {
  .page-heading,
  .pagination {
    flex-direction: column;
    align-items: stretch;
  }

  .pagination div {
    justify-content: space-between;
  }
}
</style>
