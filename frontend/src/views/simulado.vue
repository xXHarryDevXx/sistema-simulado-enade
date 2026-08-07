<template>
  <div class="min-vh-100 bg-light d-flex flex-column font-sans">
    
    <!-- Header com Cronômetro e Botão Cancelar -->
    <header class="navbar navbar-expand bg-white border-bottom sticky-top shadow-sm px-4 py-3">
      <div class="container-xxl d-flex justify-content-between align-items-center">
        <div>
          <span class="badge bg-primary-subtle text-primary fw-bold mb-1">Simulado ENADE SI</span>
          <h5 class="fw-bold mb-0 text-dark">Simulado em Andamento</h5>
        </div>

        <div class="d-flex align-items-center gap-3">
          <div class="bg-light border rounded-pill px-3 py-2 fs-6 fw-bold text-dark d-flex align-items-center gap-2">
            <i class="bi bi-clock-history text-primary"></i>
            Tempo: {{ tempoFormatado }}
          </div>

          <button @click="confirmarCancelamento" class="btn btn-outline-danger fw-bold px-4 rounded-pill">
            <i class="bi bi-x-circle me-1"></i> Cancelar
          </button>
        </div>
      </div>
    </header>

    <!-- Estado de Carregamento -->
    <div v-if="carregando" class="flex-grow-1 d-flex flex-column align-items-center justify-content-center py-5">
      <div class="spinner-border text-primary fs-3 mb-3" role="status"></div>
      <p class="text-secondary fs-5 fw-medium">Gerando e carregando questões do banco de dados...</p>
    </div>

    <!-- Conteúdo da Prova -->
    <main v-else-if="questoes.length > 0" class="container-xxl py-4 flex-grow-1">
      <div class="row g-4">
        
        <!-- Sidebar Esquerda: Grid de Questões -->
        <div class="col-lg-3">
          <div class="card border border-light-subtle shadow-sm rounded-4 p-3 bg-white sticky-lg-top" style="top: 90px;">
            <h6 class="fw-bold mb-3 text-secondary d-flex align-items-center gap-2">
              <i class="bi bi-grid-3x3-gap"></i> Questões ({{ questoes.length }})
            </h6>

            <div class="d-grid gap-2 grid-questoes mb-4">
              <button 
                v-for="(q, index) in questoes" 
                :key="q.id"
                class="btn rounded-3 fw-bold transition-all d-flex align-items-center justify-content-center"
                :class="{
                  'btn-primary': questaoAtualIndex === index,
                  'btn-success text-white': estaRespondida(q.id) && questaoAtualIndex !== index,
                  'btn-outline-secondary': !estaRespondida(q.id) && questaoAtualIndex !== index
                }"
                @click="questaoAtualIndex = index"
              >
                {{ index + 1 }}
              </button>
            </div>

            <button 
              @click="finalizarEEnviarProva" 
              class="btn btn-success w-100 fw-bold py-2 rounded-3"
              :disabled="enviando"
            >
              <span v-if="enviando" class="spinner-border spinner-border-sm me-1"></span>
              {{ enviando ? 'Enviando...' : 'Finalizar Prova' }}
            </button>
          </div>
        </div>

        <!-- Área Central: Questão Selecionada -->
        <div class="col-lg-9">
          <div class="card border border-light-subtle shadow-sm rounded-4 p-4 p-md-5 bg-white">
            
            <div class="d-flex justify-content-between align-items-center mb-3">
              <span class="badge bg-primary-subtle text-primary fs-6 px-3 py-2 rounded-pill">
                Questão {{ questaoAtualIndex + 1 }} de {{ questoes.length }}
              </span>
              <span class="badge bg-light text-secondary border fs-6 px-3 py-2 rounded-pill">
                {{ questaoAtiva.modalidade || 'ENADE' }}
              </span>
            </div>

            <!-- Enunciado -->
            <div class="enunciado-box mb-4">
              <h4 class="lh-base fw-semibold text-dark" style="white-space: pre-line;">
                {{ questaoAtiva.enunciado || questaoAtiva.textoDescricao }}
              </h4>
            </div>

            <hr class="my-4">

            <!-- CASO 1: Questão Objetiva -->
            <div v-if="questaoAtiva.opcoes" class="d-flex flex-column gap-3 mb-4">
              <div 
                v-for="op in alternativasFormatadas" 
                :key="op.letra"
                class="alternativa-card p-3 rounded-4 border-2 transition-all cursor-pointer"
                :class="{
                  'border-primary bg-primary bg-opacity-10': respostas[questaoAtiva.id]?.resposta === op.letra,
                  'border-light-subtle bg-light': respostas[questaoAtiva.id]?.resposta !== op.letra
                }"
                @click="selecionarRespostaObjetiva(questaoAtiva.id, op.letra)"
              >
                <div class="form-check d-flex align-items-center gap-3 mb-0">
                  <input 
                    type="radio" 
                    :name="'q_' + questaoAtiva.id" 
                    :id="'alt_' + op.letra"
                    :value="op.letra"
                    :checked="respostas[questaoAtiva.id]?.resposta === op.letra"
                    class="form-check-input fs-5 mt-0 cursor-pointer"
                  >
                  <label :for="'alt_' + op.letra" class="form-check-label fs-5 fw-medium cursor-pointer w-100 text-dark">
                    <span class="fw-bold me-2">{{ op.letra }})</span> {{ op.texto }}
                  </label>
                </div>
              </div>
            </div>

            <!-- CASO 2: Questão Discursiva (Com trava de segurança se o objeto de resposta ainda não existir) -->
            <div v-else-if="respostas[questaoAtiva.id]" class="mb-4">
              <label class="form-label fw-bold text-dark fs-5 mb-2">
                Sua Resposta Discursiva:
              </label>
              <textarea 
                v-model="respostas[questaoAtiva.id].resposta"
                class="form-control rounded-3 p-3 fs-6 border-secondary-subtle"
                rows="8"
                placeholder="Escreva sua resposta detalhada para análise da IA..."
              ></textarea>
            </div>

            <!-- Navegação de Páginas -->
            <div class="d-flex justify-content-between align-items-center pt-3 border-top">
              <button 
                class="btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold"
                :disabled="questaoAtualIndex === 0"
                @click="questaoAtualIndex--"
              >
                <i class="bi bi-arrow-left me-2"></i> Anterior
              </button>

              <button 
                v-if="questaoAtualIndex < questoes.length - 1"
                class="btn btn-primary rounded-pill px-4 py-2 fw-bold"
                @click="questaoAtualIndex++"
              >
                Próxima <i class="bi bi-arrow-right ms-2"></i>
              </button>

              <button 
                v-else
                class="btn btn-success rounded-pill px-4 py-2 fw-bold"
                :disabled="enviando"
                @click="finalizarEEnviarProva"
              >
                Concluir e Enviar <i class="bi bi-check-circle ms-2"></i>
              </button>
            </div>

          </div>
        </div>

      </div>
    </main>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'

const route = useRoute()
const router = useRouter()

const carregando = ref(true)
const enviando = ref(false)
const questaoAtualIndex = ref(0)
const questoes = ref([])
const respostas = ref({})

// Cronômetro
const tempoSegundos = ref(0)
let timerInterval = null

const tempoFormatado = computed(() => {
  const min = Math.floor(tempoSegundos.value / 60)
  const seg = tempoSegundos.value % 60
  return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`
})

const questaoAtiva = computed(() => questoes.value[questaoAtualIndex.value] || {})

const alternativasFormatadas = computed(() => {
  if (!questaoAtiva.value.opcoes) return []
  return typeof questaoAtiva.value.opcoes === 'string' 
    ? JSON.parse(questaoAtiva.value.opcoes) 
    : questaoAtiva.value.opcoes
})

function iniciarCronometro() {
  if (timerInterval) clearInterval(timerInterval)
  tempoSegundos.value = 0
  timerInterval = setInterval(() => {
    tempoSegundos.value++
  }, 1000)
}

function estaRespondida(questaoId) {
  const r = respostas.value[questaoId]
  return !!(r && r.resposta && r.resposta.trim().length > 0)
}

function selecionarRespostaObjetiva(questaoId, letra) {
  if (!respostas.value[questaoId]) {
    respostas.value[questaoId] = { questaoId, resposta: '' }
  }
  respostas.value[questaoId].resposta = letra
}

function confirmarCancelamento() {
  if (confirm('Deseja cancelar o simulado em andamento? As respostas não serão salvas.')) {
    if (timerInterval) clearInterval(timerInterval)
    router.push('/home')
  }
}

async function carregarSimuladoDoBanco() {
  carregando.value = true
  const modalidadesQuery = route.query.categorias || ''
  const modalidades = modalidadesQuery ? modalidadesQuery.split(',') : ['fg_objetiva']

  try {
    const { data } = await api.gerarSimulado(modalidades)
    
    if (!data || !data.questoes || data.questoes.length === 0) {
      alert('Nenhuma questão foi encontrada no banco para as modalidades selecionadas.')
      router.push('/home')
      return
    }

    // 1. Prepara o objeto de respostas primeiro para evitar erro de reatividade no template
    const respostasTemp = {}
    data.questoes.forEach(q => {
      respostasTemp[q.id] = { questaoId: q.id, resposta: '' }
    })

    respostas.value = respostasTemp
    questoes.value = data.questoes

    iniciarCronometro()
  } catch (error) {
    console.error('Erro ao gerar simulado:', error)
    alert(error.response?.data?.erro || 'Erro ao conectar ao servidor de simulados.')
    router.push('/home')
  } finally {
    carregando.value = false
  }
}

async function finalizarEEnviarProva() {
  if (timerInterval) clearInterval(timerInterval)
  enviando.value = true

  const usuarioLocal = localStorage.getItem('usuario')
  const usuario = usuarioLocal ? JSON.parse(usuarioLocal) : {}
  const usuarioId = usuario.id || usuario.usuario_id || null

  const respostasPayload = Object.keys(respostas.value).map(qId => ({
    questaoId: Number(qId),
    resposta: respostas.value[qId].resposta || ''
  }))

  try {
    const { data } = await api.finalizarSimulado({
      usuarioId: usuarioId,
      modalidades: route.query.categorias ? route.query.categorias.split(',') : ['fg_objetiva'],
      tempoSegundos: tempoSegundos.value,
      respostas: respostasPayload
    })

    // Salva o resultado no localStorage
    localStorage.setItem('ultimo_resultado', JSON.stringify(data))

    // ID do simulado gerado pelo MySQL ou fallback
    const idFinal = data.simuladoId || data.id

    if (!idFinal) {
      alert('Erro: ID do simulado não foi retornado pelo servidor.')
      router.push('/home')
      return
    }

    // Redireciona obrigatoriamente COM O ID na URL
    router.push(`/gabarito/${idFinal}`)

  } catch (error) {
    console.error('Erro ao finalizar prova:', error)
    alert(error.response?.data?.erro || 'Erro ao enviar respostas para o servidor.')
  } finally {
    enviando.value = false
  }
}

onMounted(() => {
  carregarSimuladoDoBanco()
})

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
})
</script>

<style scoped>
.grid-questoes { grid-template-columns: repeat(5, 1fr); }
.alternativa-card { border: 2px solid; }
.cursor-pointer { cursor: pointer; }
.transition-all { transition: all 0.2s ease-in-out; }
</style>