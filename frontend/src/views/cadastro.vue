<template>
  <div class="container-fluid p-0 min-vh-100 overflow-hidden">
    <div class="row g-0 min-vh-100">
      
      <!-- Lado Esquerdo: Hero Banner -->
      <div class="col-lg-5 d-none d-lg-flex hero-panel align-items-center justify-content-center p-5 text-white">
        <div class="hero-box">
          <h1 class="display-4 fw-bold mb-3">Simula<span style="color: #ffffff !important;">Enade</span></h1>
          <p class="fs-4 text-light-50 mb-4">
            Crie sua conta para acompanhar seu desempenho em simulados, histórico de acertos por área e evoluir na sua preparação acadêmica.
          </p>
        </div>
      </div>

      <!-- Lado Direito: Formulário de Cadastro Exclusivo para Alunos -->
      <div class="col-lg-7 d-flex align-items-center justify-content-center p-4 p-md-5 bg-body-tertiary">
        <div class="w-100 cadastro-card-container">
          
          <div class="mb-4 text-center text-lg-start">
            <h2 class="fw-bold display-5 mb-2">Criar Nova Conta</h2>
            <p class="text-secondary fs-4">Preencha seus dados para se cadastrar na plataforma.</p>
          </div>

          <form @submit.prevent="solicitarCadastro">
            <div class="row g-3">
              
              <!-- Nome Completo -->
              <div class="col-12 mb-2">
                <label for="cad-nome" class="form-label fw-bold fs-5">Nome Completo</label>
                <input 
                  type="text" 
                  id="cad-nome" 
                  v-model="nome" 
                  class="form-control form-control-xl border-2" 
                  placeholder="Ex: Gabriela Mayer" 
                  required
                >
              </div>

              <!-- E-mail Institucional -->
              <div class="col-md-6 mb-2">
                <label for="cad-email" class="form-label fw-bold fs-5">E-mail Institucional</label>
                <input 
                  type="email" 
                  id="cad-email" 
                  v-model="email" 
                  class="form-control form-control-xl border-2" 
                  placeholder="seu.email@ufra.edu.br" 
                  required
                >
              </div>

              <!-- Telefone -->
              <div class="col-md-6 mb-2">
                <label for="cad-telefone" class="form-label fw-bold fs-5">Telefone</label>
                <input 
                  type="tel" 
                  id="cad-telefone" 
                  v-model="telefone" 
                  class="form-control form-control-xl border-2" 
                  placeholder="(91) 98888-8888" 
                  required
                >
              </div>

              <!-- Matrícula Institucional (Fixo) -->
              <div class="col-md-6 mb-2">
                <label for="cad-identificacao" class="form-label fw-bold fs-5">Matrícula Institucional</label>
                <input 
                  type="text" 
                  id="cad-identificacao" 
                  v-model="identificacao" 
                  class="form-control form-control-xl border-2" 
                  placeholder="Ex: 202312345" 
                  required
                >
              </div>

              <!-- Senha -->
              <div class="col-md-6 mb-2">
                <label for="cad-senha" class="form-label fw-bold fs-5">Senha</label>
                <input 
                  type="password" 
                  id="cad-senha" 
                  v-model="senha" 
                  class="form-control form-control-xl border-2" 
                  placeholder="••••••••" 
                  required
                >
              </div>

            </div>

            <button 
              type="submit" 
              class="btn btn-success btn-xl w-100 fw-bold shadow-sm mt-4"
              :disabled="carregando"
            >
              <span v-if="carregando" class="spinner-border spinner-border-sm me-2"></span>
              {{ carregando ? 'Cadastrando...' : 'Finalizar Cadastro' }}
            </button>
          </form>

          <div class="mt-4 text-center text-lg-start">
            <p class="text-secondary fs-5">
              Já possui uma conta cadastrada? 
              <router-link to="/login" class="text-primary fw-bold text-decoration-none">
                Fazer Login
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

const nome = ref('')
const email = ref('')
const telefone = ref('')
const identificacao = ref('')
const senha = ref('')
const carregando = ref(false)

async function solicitarCadastro() {
  carregando.value = true
  try {
    const response = await api.cadastro({
      nome: nome.value,
      email: email.value,
      telefone: telefone.value,
      identificacao: identificacao.value,
      senha: senha.value,
      perfil: 'DISCENTE' // Define perfil fixo como discente para o servidor
    })

    if (response.data.token) {
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('usuario', JSON.stringify(response.data.usuario))
    }

    alert('Cadastro realizado com sucesso!')
    router.push('/home')
  } catch (error) {
    alert(error.response?.data?.erro || 'Erro ao realizar cadastro.')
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
  max-width: 520px;
}

.cadastro-card-container {
  max-width: 780px !important;
  padding: 20px;
}

.form-control-xl, .form-select {
  padding: 16px 20px !important;
  font-size: 1.15rem !important;
  border-radius: 12px !important;
}

.btn-xl {
  padding: 18px !important;
  font-size: 1.25rem !important;
  border-radius: 12px !important;
}

.btn-success {
  background-color: #28a745;
  border-color: #28a745;
}

.btn-success:hover {
  background-color: #218838;
  border-color: #1e7e34;
}
</style>