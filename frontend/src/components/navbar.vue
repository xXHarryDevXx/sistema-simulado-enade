<template>
  <header class="border-bottom bg-white py-3 px-4 px-lg-5 sticky-top">
    <div class="container-xxl d-flex align-items-center justify-content-between">
      
      <!-- Logo -->
      <router-link to="/home" class="navbar-brand fs-3 fw-bold tracking-tight mb-0 text-decoration-none text-dark">
        Simula<span class="text-primary-blue">Enade</span>
      </router-link>

      <!-- Menu de Navegação Horizontal com Vue Router -->
      <nav class="d-none d-md-flex align-items-center gap-4 gap-lg-5">
        <router-link to="/home" class="nav-item-btn d-flex align-items-center gap-2 fw-semibold text-decoration-none py-2 fs-5">
          <i class="bi bi-house-door"></i> Início
        </router-link>

        <router-link to="/home" class="nav-item-btn d-flex align-items-center gap-2 fw-semibold text-decoration-none py-2 fs-5">
          <i class="bi bi-graph-up-arrow"></i> Meus simulados
        </router-link>

        <router-link to="/home" class="nav-item-btn d-flex align-items-center gap-2 fw-semibold text-decoration-none py-2 fs-5">
          <i class="bi bi-person"></i> Minha conta
        </router-link>

        <router-link to="/home" class="nav-item-btn d-flex align-items-center gap-2 fw-semibold text-decoration-none py-2 fs-5">
          <i class="bi bi-info-circle"></i> Informações
        </router-link>
      </nav>

      <!-- Botão Sair -->
      <button @click="fazerLogout" class="btn text-danger fw-semibold d-flex align-items-center gap-2 fs-5 border-0 bg-transparent">
        <i class="bi bi-box-arrow-right fs-4"></i> Sair
      </button>

    </div>
  </header>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function fazerLogout() {
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
  router.push('/login')
}
</script>

<style scoped>
.text-primary-blue { color: #0066ff !important; }
.nav-item-btn { color: #6c757d; transition: color 0.2s ease; }
.nav-item-btn.router-link-active { color: #212529 !important; font-weight: bold; }
</style>