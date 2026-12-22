
<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Post, CreatePost } from '../../types/post'

const props = defineProps<{
  initialData?: Post | null
  loading?: boolean
}>()

const emit = defineEmits<{
  submit: [data: CreatePost]
  cancel: []
}>()

const form = reactive<CreatePost>({
  userId: 1,
  title: '',
  body: '',
})

watch(
  () => props.initialData,
  (post) => {
    form.userId = post?.userId ?? 1
    form.title = post?.title ?? ''
    form.body = post?.body ?? ''
  },
  { immediate: true }
)

function handleSubmit() {
  emit('submit', {
    userId: form.userId,
    title: form.title.trim(),
    body: form.body.trim(),
  })
}
</script>

<template>
  <form class="post-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="userId">ID del usuario</label>
      <input
        id="userId"
        v-model.number="form.userId"
        type="number"
        min="1"
        required
      />
    </div>

    <div class="form-group">
      <label for="title">Título</label>
      <input
        id="title"
        v-model="form.title"
        type="text"
        maxlength="100"
        placeholder="Escribe el título"
        required
      />
      <small>{{ form.title.length }}/100 caracteres</small>
    </div>

    <div class="form-group">
      <label for="body">Contenido</label>
      <textarea
        id="body"
        v-model="form.body"
        rows="5"
        maxlength="1000"
        placeholder="Escribe el contenido de la publicación"
        required
      />
      <small>{{ form.body.length }}/1000 caracteres</small>
    </div>

    <div class="form-error" v-if="form.userId < 1">
      El ID del usuario debe ser mayor que cero.
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" @click="emit('cancel')">
        Cancelar
      </button>

      <button
        type="submit"
        class="btn-primary"
        :disabled="loading || form.userId < 1 || !form.title.trim() || !form.body.trim()"
      >
        {{ loading ? 'Guardando...' : 'Guardar publicación' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.post-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.form-group label {
  font-size: 13px;
  font-weight: bold;
  color: #334155;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font: inherit;
  font-size: 13px;
  outline: none;
}

.form-group input:focus,
.form-group textarea:focus {
  border-color: #6366f1;
}

.form-group textarea {
  resize: vertical;
}

.form-group small {
  color: #64748b;
  font-size: 11px;
}

.form-error {
  color: #dc2626;
  font-size: 12px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-primary,
.btn-secondary {
  border: none;
  padding: 11px 16px;
  border-radius: 7px;
  cursor: pointer;
  font-size: 13px;
}

.btn-primary {
  background: #4f46e5;
  color: white;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: #e2e8f0;
  color: #334155;
}
</style>
