
<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Comment, CreateComment } from '../../types/commet'

const props = defineProps<{
  initialData?: Comment | null
  loading?: boolean
}>()

const emit = defineEmits<{
  submit: [data: CreateComment]
  cancel: []
}>()

const form = reactive<CreateComment>({
  postId: 1,
  name: '',
  email: '',
  body: '',
})

watch(
  () => props.initialData,
  (comment) => {
    if (comment) {
      form.postId = comment.postId
      form.name = comment.name
      form.email = comment.email
      form.body = comment.body
    } else {
      form.postId = 1
      form.name = ''
      form.email = ''
      form.body = ''
    }
  },
  { immediate: true },
)

function handleSubmit() {
  emit('submit', { ...form })
}
</script>

<template>
  <form class="comment-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="postId">ID de la publicación</label>
      <input
        id="postId"
        v-model.number="form.postId"
        type="number"
        min="1"
        required
      />
    </div>

    <div class="form-group">
      <label for="name">Nombre</label>
      <input
        id="name"
        v-model.trim="form.name"
        type="text"
        maxlength="100"
        placeholder="Nombre del comentario"
        required
      />
    </div>

    <div class="form-group">
      <label for="email">Correo electrónico</label>
      <input
        id="email"
        v-model.trim="form.email"
        type="email"
        maxlength="100"
        placeholder="correo@ejemplo.com"
        required
      />
    </div>

    <div class="form-group">
      <label for="body">Comentario</label>
      <textarea
        id="body"
        v-model.trim="form.body"
        rows="5"
        maxlength="1000"
        placeholder="Escribe el comentario..."
        required
      ></textarea>
    </div>

    <div class="form-actions">
      <button
        type="button"
        class="btn-cancel"
        @click="emit('cancel')"
      >
        Cancelar
      </button>

      <button
        type="submit"
        class="btn-submit"
        :disabled="loading"
      >
        {{ loading ? 'Guardando...' : 'Guardar comentario' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.comment-form {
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
  font-weight: 600;
  color: #334155;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #dbe2ea;
  border-radius: 7px;
  font: inherit;
  font-size: 14px;
  outline: none;
  resize: vertical;
}

.form-group input:focus,
.form-group textarea:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgb(99 102 241 / 10%);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

.form-actions button {
  padding: 10px 16px;
  border: none;
  border-radius: 7px;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancel {
  background: #f1f5f9;
  color: #475569;
}

.btn-submit {
  background: #4f46e5;
  color: white;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
