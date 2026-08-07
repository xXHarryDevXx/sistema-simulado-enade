<template>
  <div class="container-fluid p-0 min-vh-100 overflow-hidden">
    <div class="row g-0 min-vh-100">
      
      <!-- Lado Esquerdo: Hero Banner -->
      <div class="col-lg-6 d-none d-lg-flex hero-panel align-items-center justify-content-center p-5 text-white">
        <div class="hero-box">
          <h1 class="display-3 fw-bold mb-3">Simula<span class="text-info">ENADE</span></h1>
          <p class="fs-3 text-light-50 mb-4">
            Plataforma oficial de simulados do Enade de  Bacharelado em Sistemas de Informação - UFRA. Pratique com questões reais, acompanhe métricas de desempenho e prepare-se com eficiência.
          </p>
          
        </div>
      </div>

      <!-- Lado Direito: Formulário Ampliado -->
      <div class="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5 bg-body-tertiary">
        <div class="w-100 login-card-container">
          <div class="mb-5 text-center text-lg-start">
            <h2 class="fw-bold display-5 mb-2">Acessar Plataforma</h2>
            <p class="text-secondary fs-4">Informe suas credenciais para entrar no sistema.</p>
          </div>

          <form @submit.prevent="fazerLogin">
            <div class="mb-4">
              <label for="login-email" class="form-label fw-bold fs-4">E-mail Institucional</label>
              <input 
                type="email" 
                id="login-email" 
                v-model="email"
                class="form-control form-control-xl border-2" 
                placeholder="seu.email@ufra.edu.br" 
                required
              >
            </div>

            <div class="mb-4">
              <label for="login-senha" class="form-label fw-bold fs-4">Senha</label>
              <input 
                type="password" 
                id="login-senha" 
                v-model="senha"
                class="form-control form-control-xl border-2" 
                placeholder="••••••••" 
                required
              >
            </div>

            <button type="submit" class="btn btn-primary btn-xl w-100 fw-bold shadow-sm">
              Entrar na Conta
            </button>
          </form>

          <div class="mt-4 text-center text-lg-start">
            <p class="text-secondary fs-4">
              Não possui uma conta? 
              <router-link to="/cadastro" class="text-primary fw-bold text-decoration-none">
                Cadastre-se aqui
              </router-link>
            </p>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()
const email = ref('')
const senha = ref('')
const carregando = ref(false)

async function fazerLogin() {
  carregando.value = true
  try {
    const response = await api.login(email.value, senha.value)
    
    // Salva o JWT e dados do usuário recebidos do Node
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('usuario', JSON.stringify(response.data.usuario))
    
    router.push('/home')
  } catch (error) {
    alert(error.response?.data?.erro || 'Erro ao realizar login.')
  } finally {
    carregando.value = false
  }
}
</script>

<style scoped>
.hero-panel {
  background: linear-gradient(135deg, #002752 0%, #0056b3 60%, #001833 100%);
}

.hero-box {
  max-width: 580px;
}

.w-fit {
  width: fit-content;
}

.hero-badge {
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.login-card-container {
  max-width: 650px !important;
  padding: 20px;
}

.form-control-xl {
  padding: 18px 22px !important;
  font-size: 1.25rem !important;
  border-radius: 12px !important;
}

.btn-xl {
  padding: 20px !important;
  font-size: 1.3rem !important;
  border-radius: 12px !important;
}

.btn-primary {
  background-color: #0056b3;
  border-color: #0056b3;
}

.btn-primary:hover {
  background-color: #004085;
  border-color: #004085;
}
</style>