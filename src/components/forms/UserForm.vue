<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { User, CreateUser } from '../../types/user'

const props = defineProps<{
  initialData?: User | null
  loading?: boolean
}>()

const emit = defineEmits<{
  submit: [data: CreateUser]
  cancel: []
}>()

function emptyForm(): CreateUser {
  return {
    name: '',
    username: '',
    email: '',
    address: {
      street: '',
      suite: '',
      city: '',
      zipcode: '',
      geo: {
        lat: '',
        lng: '',
      },
    },
    phone: '',
    website: '',
    company: {
      name: '',
      catchPhrase: '',
      bs: '',
    },
  }
}

const form = reactive<CreateUser>(emptyForm())

watch(
  () => props.initialData,
  (user) => {
    const data = user ?? emptyForm()

    form.name = data.name
    form.username = data.username
    form.email = data.email
    form.phone = data.phone
    form.website = data.website

    form.address.street = data.address.street
    form.address.suite = data.address.suite
    form.address.city = data.address.city
    form.address.zipcode = data.address.zipcode
    form.address.geo.lat = data.address.geo.lat
    form.address.geo.lng = data.address.geo.lng

    form.company.name = data.company.name
    form.company.catchPhrase = data.company.catchPhrase
    form.company.bs = data.company.bs
  },
  { immediate: true },
)

function handleSubmit() {
  emit('submit', {
    ...form,
    address: {
      ...form.address,
      geo: { ...form.address.geo },
    },
    company: { ...form.company },
  })
}
</script>

<template>
  <form class="user-form" @submit.prevent="handleSubmit">
    <section class="form-section">
      <h3>Información personal</h3>

      <div class="form-grid">
        <div class="form-group">
          <label for="name">Nombre completo</label>
          <input id="name" v-model.trim="form.name" required maxlength="100" />
        </div>

        <div class="form-group">
          <label for="username">Nombre de usuario</label>
          <input id="username" v-model.trim="form.username" required maxlength="50" />
        </div>

        <div class="form-group">
          <label for="email">Correo electrónico</label>
          <input id="email" v-model.trim="form.email" type="email" required />
        </div>

        <div class="form-group">
          <label for="phone">Teléfono</label>
          <input id="phone" v-model.trim="form.phone" required />
        </div>

        <div class="form-group full-width">
          <label for="website">Sitio web</label>
          <input id="website" v-model.trim="form.website" placeholder="www.ejemplo.com" />
        </div>
      </div>
    </section>

    <section class="form-section">
      <h3>Dirección</h3>

      <div class="form-grid">
        <div class="form-group">
          <label for="street">Calle</label>
          <input id="street" v-model.trim="form.address.street" required />
        </div>

        <div class="form-group">
          <label for="suite">Suite / Apartamento</label>
          <input id="suite" v-model.trim="form.address.suite" />
        </div>

        <div class="form-group">
          <label for="city">Ciudad</label>
          <input id="city" v-model.trim="form.address.city" required />
        </div>

        <div class="form-group">
          <label for="zipcode">Código postal</label>
          <input id="zipcode" v-model.trim="form.address.zipcode" required />
        </div>
      </div>
    </section>

    <section class="form-section">
      <h3>Ubicación geográfica</h3>

      <div class="form-grid">
        <div class="form-group">
          <label for="lat">Latitud</label>
          <input id="lat" v-model.trim="form.address.geo.lat" />
        </div>

        <div class="form-group">
          <label for="lng">Longitud</label>
          <input id="lng" v-model.trim="form.address.geo.lng" />
        </div>
      </div>
    </section>

    <section class="form-section">
      <h3>Empresa</h3>

      <div class="form-grid">
        <div class="form-group full-width">
          <label for="companyName">Nombre de la empresa</label>
          <input id="companyName" v-model.trim="form.company.name" required />
        </div>

        <div class="form-group full-width">
          <label for="catchPhrase">Frase representativa</label>
          <input id="catchPhrase" v-model.trim="form.company.catchPhrase" />
        </div>

        <div class="form-group full-width">
          <label for="bs">Actividad empresarial</label>
          <input id="bs" v-model.trim="form.company.bs" />
        </div>
      </div>
    </section>

    <div class="form-actions">
      <button type="button" class="btn-cancel" @click="emit('cancel')">
        Cancelar
      </button>

      <button type="submit" class="btn-submit" :disabled="loading">
        {{ loading ? 'Guardando...' : 'Guardar usuario' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.user-form {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-section h3 {
  margin: 0;
  padding-bottom: 9px;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
  font-size: 15px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.form-group label {
  color: #334155;
  font-size: 13px;
  font-weight: 600;
}

.form-group input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid #dbe2ea;
  border-radius: 7px;
  font: inherit;
  font-size: 13px;
  outline: none;
}

.form-group input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgb(99 102 241 / 10%);
}

.full-width {
  grid-column: 1 / -1;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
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

@media (max-width: 600px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }
}
</style>