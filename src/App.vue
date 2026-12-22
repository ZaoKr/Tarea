
<script setup lang="ts">
import { RouterView, RouterLink } from 'vue-router'
</script>

<template>
  <div class="app-layout">

    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon">J</div>
        <div>
          <h2>JSON Manager</h2>
          <span>Panel administrativo</span>
        </div>
      </div>

      <div class="sidebar-section">
        <span class="section-title">GENERAL</span>

        <RouterLink to="/" class="nav-link">
          <span class="nav-icon">⌂</span>
          Dashboard
        </RouterLink>
      </div>

      <div class="sidebar-section">
        <span class="section-title">GESTIÓN DE RECURSOS</span>

        <RouterLink to="/posts" class="nav-link">
          <span class="nav-icon">P</span>
          Posts
        </RouterLink>

        <RouterLink to="/comments" class="nav-link">
          <span class="nav-icon">C</span>
          Comments
        </RouterLink>

        <RouterLink to="/users" class="nav-link">
          <span class="nav-icon">U</span>
          Users
        </RouterLink>

        <RouterLink to="/albums" class="nav-link">
          <span class="nav-icon">A</span>
          Albums
        </RouterLink>

        <RouterLink to="/photos" class="nav-link">
          <span class="nav-icon">F</span>
          Photos
        </RouterLink>

        <RouterLink to="/todos" class="nav-link">
          <span class="nav-icon">T</span>
          Todos
        </RouterLink>
      </div>

      <div class="sidebar-footer">
        <span>API REST</span>
        <strong>JSONPlaceholder</strong>
      </div>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <div>
          <h1>Administrador</h1>
          <p>Gestión de recursos de JSONPlaceholder</p>
        </div>

        <div class="api-status">
          <span class="status-dot"></span>
          API configurada
        </div>
      </header>

      <section class="page-content">
        <RouterView />
      </section>
    </main>

  </div>
</template>
