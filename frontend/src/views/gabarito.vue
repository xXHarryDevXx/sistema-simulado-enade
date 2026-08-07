<template>
  <div class="min-vh-100 bg-light d-flex flex-column font-sans">
    
    <!-- Barra Superior Fixa -->
    <header class="navbar navbar-expand bg-white border-bottom sticky-top shadow-sm px-4 py-3">
      <div class="container-xxl d-flex justify-content-between align-items-center">
        <div>
          <span class="badge bg-primary-subtle text-primary fw-bold mb-1">Simulado ENADE SI</span>
          <h5 class="fw-bold mb-0 text-dark">Gabarito Comentado</h5>
        </div>

        <div class="d-flex align-items-center gap-3">
          <div class="bg-light border rounded-pill px-3 py-2 fs-6 fw-bold text-dark d-flex align-items-center gap-2">
            <i class="bi bi-clock-history text-primary"></i>
            Tempo: {{ simuladoInfo.tempoFormatado }}
          </div>

          <button @click="voltarAoPainel" class="btn btn-primary-blue fw-bold px-4 rounded-pill">
            <i class="bi bi-arrow-left me-1"></i> Voltar ao Painel
          </button>
        </div>
      </div>
    </header>

    <!-- Estado de Carregamento -->
    <div v-if="carregando" class="flex-grow-1 d-flex flex-column align-items-center justify-content-center py-5">
      <div class="spinner-border text-primary fs-3 mb-3" role="status"></div>
      <p class="text-secondary fs-5 fw-medium">Carregando gabarito detalhado...</p>
    </div>

    <!-- Caso não haja questões -->
    <div v-else-if="questoes.length === 0" class="flex-grow-1 d-flex flex-column align-items-center justify-content-center py-5">
      <i class="bi bi-exclamation-circle text-warning display-3 mb-3"></i>
      <h4 class="fw-bold text-dark">Nenhum detalhe encontrado para este simulado</h4>
      <p class="text-secondary fs-5 mb-4">Não foi possível carregar as questões e respostas deste gabarito.</p>
      <button @click="voltarAoPainel" class="btn btn-primary-blue rounded-pill px-4 py-2 fw-bold">
        Voltar para o Painel
      </button>
    </div>

    <!-- Conteúdo do Gabarito -->
    <main v-else class="container-xxl py-4 flex-grow-1">
      
      <!-- Resumo de Desempenho -->
      <div class="card border border-light-subtle shadow-sm rounded-4 p-4 mb-4 bg-white">
        <div class="row align-items-center g-3 text-center text-md-start">
          <div class="col-md-3">
            <div class="text-secondary fw-medium fs-6">Data de Realização</div>
            <div class="fw-bold fs-5 text-dark mt-1">{{ simuladoInfo.data }}</div>
          </div>

          <div class="col-md-3">
            <div class="text-secondary fw-medium fs-6">Aproveitamento</div>
            <div class="fw-bold fs-3 text-primary-blue mt-1">{{ simuladoInfo.aproveitamento }}%</div>
          </div>

          <div class="col-md-3">
            <div class="text-secondary fw-medium fs-6">Total de Acertos (Objetivas)</div>
            <div class="fw-bold fs-3 text-success mt-1">{{ totalAcertos }} / {{ totalObjetivas }}</div>
          </div>

          <div class="col-md-3">
            <div class="text-secondary fw-medium fs-6">Status da Prova</div>
            <span class="badge bg-success-subtle text-success fs-6 px-3 py-2 rounded-pill mt-1 fw-bold">
              Finalizada & Corrigida
            </span>
          </div>
        </div>
      </div>

      <div class="row g-4">
        
        <!-- Sidebar Esquerda: Grid de Navegação -->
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
                  'btn-info text-white': q.isDiscursiva && questaoAtualIndex !== index,
                  'btn-success': !q.isDiscursiva && q.ehCorreta && questaoAtualIndex !== index,
                  'btn-danger': !q.isDiscursiva && !q.ehCorreta && questaoAtualIndex !== index,
                  'ring-ativa': questaoAtualIndex === index
                }"
                @click="questaoAtualIndex = index"
              >
                {{ index + 1 }}
              </button>
            </div>

            <!-- Legenda -->
            <div class="border-top pt-3 fs-6">
              <div class="d-flex align-items-center gap-2 mb-2">
                <span class="badge bg-success px-2"><i class="bi bi-check"></i></span>
                <small class="text-secondary">Objetiva Correta</small>
              </div>
              <div class="d-flex align-items-center gap-2 mb-2">
                <span class="badge bg-danger px-2"><i class="bi bi-x"></i></span>
                <small class="text-secondary">Objetiva Incorreta</small>
              </div>
              <div class="d-flex align-items-center gap-2 mb-2">
                <span class="badge bg-info text-white px-2"><i class="bi bi-pencil"></i></span>
                <small class="text-secondary">Questão Discursiva</small>
              </div>
              <div class="d-flex align-items-center gap-2">
                <span class="badge border border-primary text-primary px-2">1</span>
                <small class="text-secondary">Selecionada</small>
              </div>
            </div>
          </div>
        </div>

        <!-- Área Central: Questão Ativa -->
        <div class="col-lg-9">
          <div class="card border border-light-subtle shadow-sm rounded-4 p-4 p-md-5 bg-white">
            
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div class="d-flex align-items-center gap-2">
                <span class="badge bg-primary-subtle text-primary fs-6 px-3 py-2 rounded-pill">
                  Questão {{ questaoAtualIndex + 1 }} de {{ questoes.length }}
                </span>

                <!-- Badge Objetiva -->
                <span 
                  v-if="!questaoAtiva.isDiscursiva"
                  class="badge fs-6 px-3 py-2 rounded-pill fw-bold text-white"
                  :class="questaoAtiva.ehCorreta ? 'bg-success' : 'bg-danger'"
                >
                  <i :class="questaoAtiva.ehCorreta ? 'bi bi-check-circle-fill me-1' : 'bi bi-x-circle-fill me-1'"></i>
                  {{ questaoAtiva.ehCorreta ? 'VOCÊ ACERTOU' : 'VOCÊ ERROU' }}
                </span>

                <!-- Badge Discursiva -->
                <span v-else class="badge bg-info text-white fs-6 px-3 py-2 rounded-pill fw-bold">
                  <i class="bi bi-journal-text me-1"></i> AVALIAÇÃO DISCURSIVA (Nota: {{ questaoAtiva.notaPercentual }}%)
                </span>
              </div>

              <span class="badge bg-light text-secondary border fs-6 px-3 py-2 rounded-pill">
                {{ questaoAtiva.tipoComponente }}
              </span>
            </div>

            <!-- Enunciado -->
            <div class="enunciado-box mb-4">
              <h4 class="lh-base fw-semibold text-dark" style="white-space: pre-line;">
                {{ questaoAtiva.enunciado }}
              </h4>
            </div>

            <hr class="my-4">

            <!-- CASO 1: OBJETIVAS (Alternativas e Destaques) -->
            <div v-if="!questaoAtiva.isDiscursiva" class="d-flex flex-column gap-3 mb-4">
              <div 
                v-for="alt in questaoAtiva.opcoes" 
                :key="alt.letra"
                class="alternativa-card p-3 rounded-4 border-2 transition-all d-flex align-items-center justify-content-between"
                :class="obterEstiloAlternativa(questaoAtiva, alt.letra)"
              >
                <div class="d-flex align-items-center gap-3">
                  <span class="fw-bold fs-5 text-dark">{{ alt.letra }})</span>
                  <span class="fs-5 fw-medium text-dark">{{ alt.texto }}</span>
                </div>

                <div class="d-flex align-items-center gap-2">
                  <span 
                    v-if="alt.letra === questaoAtiva.gabarito && questaoAtiva.respostaAluno === alt.letra" 
                    class="badge bg-success text-white px-3 py-2 rounded-pill fs-6 fw-bold"
                  >
                    <i class="bi bi-check-lg me-1"></i> Sua Resposta (Correta)
                  </span>

                  <span 
                    v-if="alt.letra === questaoAtiva.respostaAluno && alt.letra !== questaoAtiva.gabarito" 
                    class="badge bg-danger text-white px-3 py-2 rounded-pill fs-6 fw-bold"
                  >
                    <i class="bi bi-x-lg me-1"></i> Sua Resposta (Incorreta)
                  </span>

                  <span 
                    v-if="alt.letra === questaoAtiva.gabarito && questaoAtiva.respostaAluno !== alt.letra" 
                    class="badge bg-warning text-dark px-3 py-2 rounded-pill fs-6 fw-bold"
                  >
                    <i class="bi bi-star-fill me-1"></i> Resposta Correta
                  </span>
                </div>
              </div>

              <!-- Comentário/Gabarito -->
              <div class="p-4 bg-light rounded-4 border border-secondary-subtle mt-3">
                <div class="fw-bold text-dark d-flex align-items-center gap-2 mb-2 fs-5">
                  <i class="bi bi-chat-left-text-fill text-primary"></i> Comentário do Gabarito:
                </div>
                <p class="text-secondary fs-6 mb-0 lh-lg" style="white-space: pre-line;">
                  {{ questaoAtiva.justificativa || ('A alternativa correta é a letra ' + questaoAtiva.gabarito + '.') }}
                </p>
              </div>
            </div>

            <!-- CASO 2: DISCURSIVAS (Gemini IA) -->
            <div v-else class="d-flex flex-column gap-4 mb-4">
              <div class="p-4 bg-light rounded-4 border">
                <div class="fw-bold text-dark fs-5 mb-2 d-flex align-items-center gap-2">
                  <i class="bi bi-person-workspace text-primary"></i> Sua Resposta Submetida:
                </div>
                <p class="text-dark fs-6 mb-0 lh-lg font-monospace bg-white p-3 rounded-3 border" style="white-space: pre-line;">
                  {{ questaoAtiva.respostaAluno || 'Nenhuma resposta enviada.' }}
                </p>
              </div>

              <div class="p-4 bg-warning-subtle bg-opacity-30 rounded-4 border border-warning-subtle">
                <div class="fw-bold text-dark fs-5 mb-2 d-flex align-items-center gap-2">
                  <i class="bi bi-robot text-warning fs-4"></i> Feedback da Inteligência Artificial:
                </div>
                <p class="text-dark fs-6 mb-0 lh-lg" style="white-space: pre-line;">
                  {{ questaoAtiva.feedbackIA || 'Feedback não disponível para esta questão.' }}
                </p>
              </div>
            </div>

            <!-- Navegação de Questões -->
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
                class="btn btn-primary-blue rounded-pill px-4 py-2 fw-bold"
                @click="questaoAtualIndex++"
              >
                Próxima <i class="bi bi-arrow-right ms-2"></i>
              </button>

              <button 
                v-else
                class="btn btn-success rounded-pill px-4 py-2 fw-bold"
                @click="voltarAoPainel"
              >
                Concluir Revisão <i class="bi bi-check-circle ms-2"></i>
              </button>
            </div>

          </div>
        </div>

      </div>
    </main>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api' // Importa o serviço de API

const route = useRoute()
const router = useRouter()

const carregando = ref(true)
const questaoAtualIndex = ref(0)
const simuladoInfo = ref({
  aproveitamento: 0,
  tempoFormatado: '00:00:00',
  data: ''
})
const questoes = ref([])

const totalObjetivas = computed(() => {
  return questoes.value.filter(q => !q.isDiscursiva).length
})

const totalAcertos = computed(() => {
  return questoes.value.filter(q => !q.isDiscursiva && q.ehCorreta).length
})

const questaoAtiva = computed(() => questoes.value[questaoAtualIndex.value] || {})

function formatarTempoExibicao(totalSegundos) {
  const segs = Number(totalSegundos) || 0
  const horas = Math.floor(segs / 3600)
  const minutos = Math.floor((segs % 3600) / 60)
  const segundos = segs % 60
  const pad = (num) => String(num).padStart(2, '0')
  return `${pad(horas)}:${pad(minutos)}:${pad(segundos)}`
}

function obterEstiloAlternativa(q, letra) {
  const ehMarcada = (letra === q.respostaAluno)
  const ehGabaritoOficial = (letra === q.gabarito)

  if (ehMarcada && q.ehCorreta) {
    return 'border-success bg-success bg-opacity-10'
  }
  if (ehMarcada && !q.ehCorreta) {
    return 'border-danger bg-danger bg-opacity-10'
  }
  if (!q.ehCorreta && ehGabaritoOficial) {
    return 'border-warning bg-warning bg-opacity-25'
  }
  return 'border-light-subtle bg-light opacity-75'
}

async function carregarGabarito() {
  carregando.value = true
  const simuladoId = route.params.id

  console.log('🔍 Tentando carregar gabarito para o ID:', simuladoId)

  let resultado = null

  // 1. Consulta o MySQL via API se houver ID na URL
  if (simuladoId) {
    try {
      const { data } = await api.getGabaritoSimulado(simuladoId)
      console.log('✅ Resposta recebida da API:', data)
      if (data && data.detalhamento && data.detalhamento.length > 0) {
        resultado = data
      }
    } catch (err) {
      console.warn('⚠️ Erro ao buscar gabarito na API:', err.response?.data || err.message)
    }
  }

  // 2. Fallback: Tenta carregar do localStorage ('ultimo_resultado')
  if (!resultado) {
    const ultimoStr = localStorage.getItem('ultimo_resultado')
    if (ultimoStr) {
      const parsed = JSON.parse(ultimoStr)
      console.log('📦 Buscando fallback no ultimo_resultado:', parsed)
      if (!simuladoId || String(parsed.simuladoId || parsed.id) === String(simuladoId)) {
        resultado = parsed
      }
    }
  }

  // 3. Fallback: Tenta no histórico local
  if (!resultado && simuladoId) {
    const historicoLocal = JSON.parse(localStorage.getItem('simulados_historico') || '[]')
    resultado = historicoLocal.find(s => 
      String(s.id) === String(simuladoId) || 
      String(s.simuladoId) === String(simuladoId)
    )
  }

  // Se mesmo assim não houver questões/detalhamento salvos
  if (!resultado || !resultado.detalhamento || resultado.detalhamento.length === 0) {
    console.error('❌ Nenhum detalhamento de questões foi encontrado para o simulado ID:', simuladoId)
    questoes.value = []
    carregando.value = false
    return
  }

  let ap = resultado.aproveitamentoPercentual ?? resultado.percentual_acertos ?? resultado.aproveitamento ?? 0
  ap = Number(ap)
  if (isNaN(ap)) ap = 0

  let segs = resultado.tempoSegundos ?? resultado.tempo_segundos ?? (resultado.tempo ? resultado.tempo * 60 : 0)
  segs = Number(segs)
  if (isNaN(segs)) segs = 0

  simuladoInfo.value = {
    aproveitamento: Number(ap.toFixed(1)),
    tempoFormatado: formatarTempoExibicao(segs),
    data: resultado.data_realizacao 
      ? new Date(resultado.data_realizacao).toLocaleDateString('pt-BR') 
      : (resultado.data || new Date().toLocaleDateString('pt-BR'))
  }

  const listaDetalhamento = resultado.detalhamento || resultado.questoes || []

  questoes.value = listaDetalhamento.map((d, index) => {
    let opcoesArray = null
    if (d.opcoes) {
      opcoesArray = typeof d.opcoes === 'string' ? JSON.parse(d.opcoes) : d.opcoes
    } else if (d.alternativas) {
      opcoesArray = d.alternativas
    }

    const isDiscursiva = !opcoesArray || opcoesArray.length === 0

    return {
      id: d.questaoId || d.id || index + 1,
      isDiscursiva,
      modalidade: d.modalidade,
      tipoComponente: d.modalidade ? d.modalidade.replace(/_/g, ' ').toUpperCase() : 'ENADE SI',
      enunciado: d.enunciado || d.textoDescricao || '',
      opcoes: opcoesArray || [],
      respostaAluno: d.respostaUsuario ?? d.respostaAluno ?? '',
      gabarito: d.respostaCorreta ?? d.gabarito ?? '',
      ehCorreta: d.ehCorreta ?? false,
      justificativa: d.justificativa || d.explicacaoGabarito || '',
      notaPercentual: d.notaPercentual ?? 0,
      feedbackIA: d.feedbackIA || ''
    }
  })

  carregando.value = false
}

function voltarAoPainel() {
  router.push('/home')
}

onMounted(() => {
  carregarGabarito()
})
</script>

<style scoped>
.text-primary-blue { color: #0066ff !important; }
.btn-primary-blue { background-color: #007bff; border-color: #007bff; color: #ffffff; }
.btn-primary-blue:hover { background-color: #0056b3; border-color: #0056b3; color: #ffffff; }
.grid-questoes { grid-template-columns: repeat(5, 1fr); }
.alternativa-card { border: 2px solid; }
.ring-ativa { box-shadow: 0 0 0 4px #007bff !important; transform: scale(1.05); }
.transition-all { transition: all 0.2s ease-in-out; }
</style>