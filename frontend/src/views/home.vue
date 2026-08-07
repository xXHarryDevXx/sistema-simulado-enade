<template>
  <div class="min-vh-100 bg-light d-flex flex-column font-sans">
    
    <!-- Header / Navbar Superior -->
    <header class="border-bottom bg-white py-3 px-4 px-lg-5 sticky-top shadow-sm">
      <div class="container-xxl d-flex align-items-center justify-content-between">
        
        <!-- Logo -->
        <div class="navbar-brand fs-3 fw-bold tracking-tight mb-0 cursor-pointer" @click="abaAtiva = 'inicio'">
          Simula<span class="text-primary-blue">Enade</span>
        </div>

        <!-- Menu de Navegação Horizontal -->
        <nav class="d-none d-md-flex align-items-center gap-4 gap-lg-5">
          <button 
            class="nav-item-btn d-flex align-items-center gap-2 fw-semibold bg-transparent border-0 py-2 fs-5"
            :class="{ 'active': abaAtiva === 'inicio' }"
            @click="abaAtiva = 'inicio'"
          >
            <i class="bi bi-house-door"></i> Início
          </button>

          <button 
            class="nav-item-btn d-flex align-items-center gap-2 fw-semibold bg-transparent border-0 py-2 fs-5"
            :class="{ 'active': abaAtiva === 'simulados' }"
            @click="abaAtiva = 'simulados'"
          >
            <i class="bi bi-graph-up-arrow"></i> Meus simulados
          </button>

          <button 
            class="nav-item-btn d-flex align-items-center gap-2 fw-semibold bg-transparent border-0 py-2 fs-5"
            :class="{ 'active': abaAtiva === 'conta' }"
            @click="abaAtiva = 'conta'"
          >
            <i class="bi bi-person"></i> Minha conta
          </button>

          <button 
            class="nav-item-btn d-flex align-items-center gap-2 fw-semibold bg-transparent border-0 py-2 fs-5"
            :class="{ 'active': abaAtiva === 'informacoes' }"
            @click="abaAtiva = 'informacoes'"
          >
            <i class="bi bi-info-circle"></i> Informações
          </button>
        </nav>

        <!-- Botão Sair -->
        <button @click="fazerLogout" class="btn text-danger fw-semibold d-flex align-items-center gap-2 fs-5 border-0 bg-transparent">
          <i class="bi bi-box-arrow-right fs-4"></i> Sair
        </button>

      </div>
    </header>

    <!-- Conteúdo Principal -->
    <main class="container-xxl px-4 px-lg-5 py-4 flex-grow-1">
      
      <!-- ================= ABA 1: INÍCIO ================= -->
      <div v-if="abaAtiva === 'inicio'">
        
        <!-- 1. Cards de Resumo (KPIs) -->
        <div class="row g-4 mb-4">
          <div class="col-md-4">
            <div class="card border border-purple-subtle rounded-4 p-3 d-flex flex-row align-items-center gap-3 shadow-sm">
              <div class="kpi-icon-box bg-purple-light text-purple rounded-3 p-3 d-flex align-items-center justify-content-center">
                <i class="bi bi-file-earmark-text fs-2"></i>
              </div>
              <div>
                <div class="text-secondary fw-medium fs-6">Simulados realizados</div>
                <div class="fs-1 fw-bold text-dark lh-1 mt-1">{{ metricas.simuladosRealizados }}</div>
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="card border border-success-subtle rounded-4 p-3 d-flex flex-row align-items-center gap-3 shadow-sm">
              <div class="kpi-icon-box bg-success-light text-success rounded-3 p-3 d-flex align-items-center justify-content-center">
                <i class="bi bi-graph-up fs-2"></i>
              </div>
              <div>
                <div class="text-secondary fw-medium fs-6">Média de Acertos</div>
                <div class="fs-1 fw-bold text-dark lh-1 mt-1">{{ metricas.mediaAcertos }}%</div>
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="card border border-warning-subtle rounded-4 p-3 d-flex flex-row align-items-center gap-3 shadow-sm">
              <div class="kpi-icon-box bg-warning-light text-warning rounded-3 p-3 d-flex align-items-center justify-content-center">
                <i class="bi bi-clock fs-2"></i>
              </div>
              <div>
                <div class="text-secondary fw-medium fs-6">Melhor tempo</div>
                <div class="fs-1 fw-bold text-dark lh-1 mt-1">{{ metricas.melhorTempo }}m</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Último simulado realizado -->
        <div class="card border border-light-subtle rounded-4 p-4 mb-5 shadow-sm bg-white">
          <h5 class="fw-bold mb-4 fs-4 text-dark">Último simulado realizado</h5>
  
          <div class="row align-items-center g-3">
            <div class="col-12 col-sm-6 col-md-3">
              <span 
                v-if="ultimoSimulado && ultimoSimulado.tipoFormatado" 
                class="badge bg-primary-subtle text-primary fw-bold mb-2 text-wrap text-start"
              >
                {{ ultimoSimulado.tipoFormatado }}
              </span>
              <div class="text-secondary fw-medium fs-6">Data de Realização</div>
              <div class="fw-bold fs-5 text-dark mt-1">
                {{ ultimoSimulado ? ultimoSimulado.data : '---' }}
              </div>
            </div>

            <div class="col-12 col-sm-6 col-md-4">
              <div class="text-secondary fw-medium fs-6 mb-1">Aproveitamento</div>
              <div class="d-flex align-items-center gap-3">
                <span class="fw-bold fs-5 text-dark text-nowrap">
                  {{ ultimoSimulado ? ultimoSimulado.aproveitamento + '%' : '0%' }}
                </span>
                <div class="progress flex-grow-1 bg-secondary-subtle rounded-pill" style="height: 14px;">
                  <div 
                    class="progress-bar bg-primary-blue rounded-pill" 
                    :style="{ width: (ultimoSimulado ? ultimoSimulado.aproveitamento : 0) + '%' }"
                  ></div>
                </div>
              </div>
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <div class="text-secondary fw-medium fs-6">Tempo de realização</div>
              <div class="fw-bold fs-5 text-dark mt-1 text-nowrap">
                {{ ultimoSimulado ? (ultimoSimulado.tempo === 1 ? '1 minuto' : ultimoSimulado.tempo + ' minutos') : '---' }}
              </div>
            </div>

            <div class="col-12 col-sm-6 col-md-2 text-md-end">
              <button 
                @click="verGabarito(ultimoSimulado ? ultimoSimulado.id : null)" 
                class="btn btn-outline-primary-blue rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2"
                :disabled="!ultimoSimulado"
              >
                <i class="bi bi-file-earmark-text"></i> Gabarito
              </button>
            </div>
          </div>
        </div>

        <!-- Seção Inferior: Ilustração + Form de Gerar Simulado -->
        <div class="row align-items-center g-5">
          <div class="col-lg-6 text-center">
            <img 
              :src="ilustracaoImg" 
              alt="Ilustração Simulados" 
              class="img-fluid"
              style="max-height: 350px;"
            >
          </div>

          <div class="col-lg-6">
            <div class="card border border-light-subtle rounded-4 p-4 p-lg-5 shadow-sm bg-white position-relative">
              <h4 class="fw-bold mb-4 fs-3 text-dark">Iniciar um novo simulado</h4>

              <form @submit.prevent="gerarSimulado">
                <div class="mb-4">
                  <label class="form-label text-secondary fw-semibold fs-6">Opções de Prova</label>

                  <button 
                    type="button" 
                    class="form-select form-select-lg rounded-3 border-secondary-subtle fs-6 py-3 text-start d-flex justify-content-between align-items-center bg-white shadow-none"
                    @click="dropdownAberto = !dropdownAberto"
                  >
                    <span :class="{'text-secondary': opcoesSelecionadas.length === 0, 'text-dark fw-medium': opcoesSelecionadas.length > 0}">
                      {{ textoSelecao }}
                    </span>
                  </button>

                  <div 
                    v-if="dropdownAberto" 
                    class="border border-secondary-subtle rounded-3 p-3 mt-2 bg-light d-flex flex-column gap-2 transition-all"
                  >
                    <div 
                      v-for="opcao in listaOpcoesProva" 
                      :key="opcao.value"
                      class="form-check p-2 rounded-2 hover-bg-white mb-0 d-flex align-items-center gap-2 cursor-pointer"
                    >
                      <input 
                        type="checkbox" 
                        :id="'op_' + opcao.value" 
                        :value="opcao.value" 
                        v-model="opcoesSelecionadas"
                        class="form-check-input mt-0 fs-5 cursor-pointer"
                      >
                      <label :for="'op_' + opcao.value" class="form-check-label fs-6 fw-medium text-dark cursor-pointer w-100 select-none">
                        {{ opcao.label }}
                      </label>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  class="btn btn-primary-blue w-100 py-3 rounded-pill fw-bold fs-5 shadow-sm mt-2"
                  :disabled="gerando"
                >
                  <span v-if="gerando" class="spinner-border spinner-border-sm me-2"></span>
                  {{ gerando ? 'Gerando simulado...' : 'Gerar simulado' }}
                </button>
              </form>
            </div>
          </div>
        </div>

      </div>

      <!-- ================= ABA 2: MEUS SIMULADOS ================= -->
      <div v-else-if="abaAtiva === 'simulados'" class="py-2">
        <h3 class="fw-bold mb-2">Meus Simulados</h3>
        <p class="text-secondary mb-4 fs-5">Histórico completo de simulados gerados e finalizados.</p>

        <div v-if="historicoSimulados.length === 0" class="card border border-light-subtle rounded-4 p-5 text-center my-4 bg-white">
          <i class="bi bi-journal-x text-secondary display-3 mb-3"></i>
          <h4 class="fw-bold text-dark">Nenhum simulado realizado ainda</h4>
          <p class="text-secondary fs-5 mb-4">Você ainda não gerou ou concluiu nenhum simulado na plataforma.</p>
          <div>
            <button @click="abaAtiva = 'inicio'" class="btn btn-primary-blue rounded-pill px-4 py-3 fw-bold">
              Iniciar Meu Primeiro Simulado
            </button>
          </div>
        </div>

        <div v-else class="d-flex flex-column gap-3">
          <div 
            v-for="simulado in historicoSimulados" 
            :key="simulado.id" 
            class="card border border-light-subtle rounded-4 p-4 shadow-sm bg-white"
          >
            <div class="row align-items-center g-3">
              <div class="col-12 col-md-3">
                <span class="badge bg-primary-subtle text-primary fw-bold mb-1">{{ simulado.tipoFormatado || 'Simulado ENADE' }}</span>
                <div class="text-secondary fw-medium fs-6">Data de Realização</div>
                <div class="fw-bold fs-5 text-dark mt-1">{{ simulado.data }}</div>
              </div>

              <div class="col-12 col-md-4">
                <div class="text-secondary fw-medium fs-6 mb-1">Aproveitamento</div>
                <div class="d-flex align-items-center gap-3">
                  <span class="fw-bold fs-5 text-dark">{{ simulado.aproveitamento }}%</span>
                  <div class="progress flex-grow-1 bg-secondary-subtle rounded-pill" style="height: 14px;">
                    <div 
                      class="progress-bar bg-primary-blue rounded-pill" 
                      :style="{ width: simulado.aproveitamento + '%' }"
                    ></div>
                  </div>
                </div>
              </div>

              <div class="col-6 col-md-3">
                <div class="text-secondary fw-medium fs-6">Tempo de realização</div>
                <div class="fw-bold fs-5 text-dark mt-1">{{ simulado.tempo }} minutos</div>
              </div>

              <div class="col-6 col-md-2 text-md-end">
                <button @click="verGabarito(simulado.id)" class="btn btn-outline-primary-blue rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2">
                  <i class="bi bi-file-earmark-text"></i> Gabarito
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= ABA 3: MINHA CONTA ================= -->
      <div v-else-if="abaAtiva === 'conta'" class="py-2">
        <h3 class="fw-bold mb-2">Minha Conta</h3>
        <p class="text-secondary mb-4 fs-5">Gerencie seus dados cadastrais e preferências de acesso.</p>

        <div class="card border border-light-subtle rounded-4 p-4 p-md-5 shadow-sm bg-white max-w-800">
          <form @submit.prevent="salvarDadosConta">
            <div class="row g-3 mb-4">
              <div class="col-12">
                <label class="form-label fw-bold text-dark fs-6">Nome Completo</label>
                <input type="text" v-model="usuario.nome" class="form-control form-control-lg border-2 rounded-3" required>
              </div>

              <div class="col-md-6">
                <label class="form-label fw-bold text-dark fs-6">E-mail Institucional</label>
                <input type="email" v-model="usuario.email" class="form-control form-control-lg border-2 rounded-3" required>
              </div>

              <div class="col-md-6">
                <label class="form-label fw-bold text-dark fs-6">Perfil Institucional</label>
                <input type="text" :value="usuario.perfil || 'Discente (Aluno)'" class="form-control form-control-lg border-2 rounded-3" disabled>
              </div>
            </div>

            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-3 border-top">
              <button type="submit" class="btn btn-primary-blue rounded-pill px-5 py-3 fw-bold fs-5 shadow-sm" :disabled="salvandoConta">
                <span v-if="salvandoConta" class="spinner-border spinner-border-sm me-2"></span>
                Salvar Alterações
              </button>

              <button type="button" @click="mostrarModalExclusao = true" class="btn btn-outline-danger rounded-pill px-4 py-3 fw-semibold">
                <i class="bi bi-trash me-1"></i> Excluir Conta
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- ================= ABA 4: INFORMAÇÕES ================= -->
      <div v-else-if="abaAtiva === 'informacoes'" class="py-2">
        <div class="mb-4">
          <h3 class="fw-bold mb-2 text-dark">Informações & Guia da Plataforma</h3>
          <p class="text-secondary fs-5">Tudo o que você precisa saber sobre o exame ENADE, a nossa plataforma e como se preparar da melhor forma.</p>
        </div>

        <div class="d-flex flex-column gap-5">
          
          <!-- SEÇÃO 1: SOBRE O ENADE -->
          <section class="card border border-light-subtle rounded-4 p-4 p-md-5 shadow-sm bg-white">
            <div class="d-flex align-items-center gap-3 mb-4">
              <div class="p-3 bg-primary bg-opacity-10 text-primary rounded-3 fs-3 d-flex align-items-center justify-content-center" style="width: 56px; height: 56px;">
                <i class="bi bi-award-fill"></i>
              </div>
              <div>
                <h4 class="fw-bold text-dark mb-1">1. Sobre o Exame ENADE (Sistemas de Informação)</h4>
                <span class="text-secondary fs-6">Conceitos fundamentais e estrutura do exame oficial</span>
              </div>
            </div>

            <p class="text-secondary fs-5 lh-lg mb-4">
              O <strong>Exame Nacional de Desempenho dos Estudantes (ENADE)</strong> avalia o rendimento dos concluintes dos cursos de graduação em relação aos conteúdos programáticos, habilidades e competências adquiridas durante sua formação universitária.
            </p>

            <div class="row g-3">
              <div class="col-md-6">
                <div class="p-3 bg-light rounded-3 border h-100">
                  <h6 class="fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                    <i class="bi bi-journal-text text-primary"></i> Formação Geral (FG)
                  </h6>
                  <p class="text-secondary fs-6 mb-0">
                    Avalia aspectos éticos, sociais, políticos e de cidadania. Composta por questões objetivas e discursivas comuns a todos os cursos avaliados no ciclo.
                  </p>
                </div>
              </div>

              <div class="col-md-6">
                <div class="p-3 bg-light rounded-3 border h-100">
                  <h6 class="fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                    <i class="bi bi-code-slash text-primary"></i> Componente Específico (CE)
                  </h6>
                  <p class="text-secondary fs-6 mb-0">
                    Focado nos conteúdos do curso de Sistemas de Informação: engenharia de software, banco de dados, redes, algoritmos, governança de TI e arquitetura.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <!-- SEÇÃO 2: SOBRE O SISTEMA -->
          <section class="card border border-light-subtle rounded-4 p-4 p-md-5 shadow-sm bg-white">
            <div class="d-flex align-items-center gap-3 mb-4">
              <div class="p-3 bg-purple-light text-purple rounded-3 fs-3 d-flex align-items-center justify-content-center" style="width: 56px; height: 56px;">
                <i class="bi bi-cpu-fill"></i>
              </div>
              <div>
                <h4 class="fw-bold text-dark mb-1">2. Sobre a Plataforma SimulaENADE</h4>
                <span class="text-secondary fs-6">Como o nosso ambiente auxilia nos seus estudos</span>
              </div>
            </div>

            <p class="text-secondary fs-5 lh-lg mb-4">
              O <strong>SimulaENADE</strong> foi desenvolvido para oferecer uma experiência dinâmica, prática e focada no padrão real de cobrança do INEP para estudantes de Sistemas de Informação.
            </p>

            <div class="row g-4">
              <div class="col-md-4">
                <div class="d-flex flex-column gap-2">
                  <div class="fw-bold text-dark fs-6 d-flex align-items-center gap-2">
                    <i class="bi bi-shuffle text-purple fs-5"></i> Sorteio Inteligente
                  </div>
                  <p class="text-secondary fs-6">
                    As questões são sorteadas dinamicamente com base nas modalidades selecionadas, garantindo simulados sempre inéditos.
                  </p>
                </div>
              </div>

              <div class="col-md-4">
                <div class="d-flex flex-column gap-2">
                  <div class="fw-bold text-dark fs-6 d-flex align-items-center gap-2">
                    <i class="bi bi-robot text-purple fs-5"></i> Correção por IA
                  </div>
                  <p class="text-secondary fs-6">
                    Suas respostas discursivas são avaliadas pela Inteligência Artificial (Gemini) comparando com o padrão oficial de resposta da banca.
                  </p>
                </div>
              </div>

              <div class="col-md-4">
                <div class="d-flex flex-column gap-2">
                  <div class="fw-bold text-dark fs-6 d-flex align-items-center gap-2">
                    <i class="bi bi-bar-chart-line text-purple fs-5"></i> Métrica & Histórico
                  </div>
                  <p class="text-secondary fs-6">
                    Acompanhe a sua média de acertos, melhor tempo de realização e consulte os gabaritos das provas realizadas anteriormente.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <!-- SEÇÃO 3: TUTORIAL DE USO -->
          <section class="card border border-light-subtle rounded-4 p-4 p-md-5 shadow-sm bg-white">
            <div class="d-flex align-items-center gap-3 mb-4">
              <div class="p-3 bg-success bg-opacity-10 text-success rounded-3 fs-3 d-flex align-items-center justify-content-center" style="width: 56px; height: 56px;">
                <i class="bi bi-journal-check"></i>
              </div>
              <div>
                <h4 class="fw-bold text-dark mb-1">3. Tutorial de Uso do Sistema</h4>
                <span class="text-secondary fs-6">Guia passo a passo para gerar e realizar simulados</span>
              </div>
            </div>

            <div class="d-flex flex-column gap-4">
              
              <!-- Passo 1 -->
              <div class="d-flex gap-3 align-items-start">
                <span class="badge bg-primary rounded-circle p-3 fs-6 d-flex align-items-center justify-content-center" style="width: 38px; height: 38px;">1</span>
                <div>
                  <h6 class="fw-bold text-dark fs-5 mb-1">Seleção das Opções de Prova</h6>
                  <p class="text-secondary fs-6 mb-0">
                    Na aba <strong>Início</strong>, acesse o menu <em>"Opções de Prova"</em> e marque as modalidades que deseja praticar (Formação Geral Objetiva/Discursiva e/ou Componente Específico Objetivas/Discursivas). Em seguida, clique em <strong>Gerar simulado</strong>.
                  </p>
                </div>
              </div>

              <!-- Passo 2 -->
              <div class="d-flex gap-3 align-items-start">
                <span class="badge bg-primary rounded-circle p-3 fs-6 d-flex align-items-center justify-content-center" style="width: 38px; height: 38px;">2</span>
                <div>
                  <h6 class="fw-bold text-dark fs-5 mb-1">Resolução do Simulado</h6>
                  <p class="text-secondary fs-6 mb-0">
                    Ao iniciar, um cronômetro contabilizará o tempo. Você pode navegar livremente entre as questões no painel lateral esquerdo. Responda às objetivas selecionando a alternativa desejada e digite suas respostas para as discursivas na caixa de texto.
                  </p>
                </div>
              </div>

              <!-- Passo 3 -->
              <div class="d-flex gap-3 align-items-start">
                <span class="badge bg-primary rounded-circle p-3 fs-6 d-flex align-items-center justify-content-center" style="width: 38px; height: 38px;">3</span>
                <div>
                  <h6 class="fw-bold text-dark fs-5 mb-1">Finalização e Envio</h6>
                  <p class="text-secondary fs-6 mb-0">
                    Após responder às questões, clique em <strong>Finalizar Prova</strong> no menu lateral ou ao final da página. Aguarde o processamento do sistema e a correção inteligente das questões.
                  </p>
                </div>
              </div>

              <!-- Passo 4 -->
              <div class="d-flex gap-3 align-items-start">
                <span class="badge bg-primary rounded-circle p-3 fs-6 d-flex align-items-center justify-content-center" style="width: 38px; height: 38px;">4</span>
                <div>
                  <h6 class="fw-bold text-dark fs-5 mb-1">Consulta do Gabarito e Desempenho</h6>
                  <p class="text-secondary fs-6 mb-0">
                    Após o envio, você será direcionado ao <strong>Gabarito Comentado</strong>. Nele é possível conferir quais alternativas você acertou/errou, ler justificativas do gabarito e visualizar a nota com o feedback detalhado da IA para suas respostas discursivas. A qualquer momento, você pode rever esse resultado na aba <strong>Meus Simulados</strong>.
                  </p>
                </div>
              </div>

            </div>
          </section>

        </div>
      </div>

    </main>

    <!-- Modal de Confirmação de Exclusão de Conta -->
    <div v-if="mostrarModalExclusao" class="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
      <div class="card border-0 rounded-4 p-4 max-w-500 shadow-lg bg-white">
        <div class="text-center mb-3">
          <div class="p-3 bg-danger bg-opacity-10 text-danger rounded-circle d-inline-block fs-1 mb-2">
            <i class="bi bi-exclamation-triangle"></i>
          </div>
          <h4 class="fw-bold text-dark">Confirmar Exclusão de Conta</h4>
          <p class="text-secondary fs-6">
            Tem certeza de que deseja excluir sua conta? Esta ação é irreversível e apagará todo o seu histórico.
          </p>
        </div>

        <div class="d-flex gap-3 mt-3">
          <button @click="mostrarModalExclusao = false" class="btn btn-light border w-100 py-2 rounded-pill fw-semibold">
            Cancelar
          </button>
          <button @click="confirmarExclusaoConta" class="btn btn-danger w-100 py-2 rounded-pill fw-bold">
            Sim, Excluir
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import ilustracaoImg from '../assets/ilustracao.png'

const router = useRouter()
const abaAtiva = ref('inicio')
const mostrarModalExclusao = ref(false)
const dropdownAberto = ref(false)
const gerando = ref(false)
const salvandoConta = ref(false)

const opcoesSelecionadas = ref([])

const listaOpcoesProva = ref([
  { value: 'fg_objetiva', label: 'Formação Geral Objetiva' },
  { value: 'fg_discursiva', label: 'Formação Geral Discursiva' },
  { value: 'ce_objetiva', label: 'Componente Específico Objetivas' },
  { value: 'ce_discursiva', label: 'Componente Específico Discursivas' }
])

const textoSelecao = computed(() => {
  if (opcoesSelecionadas.value.length === 0) return 'Ex: Formação geral objetiva'
  if (opcoesSelecionadas.value.length === 1) {
    const item = listaOpcoesProva.value.find(o => o.value === opcoesSelecionadas.value[0])
    return item ? item.label : '1 opção selecionada'
  }
  return `${opcoesSelecionadas.value.length} opções selecionadas`
})

const metricas = ref({
  simuladosRealizados: 0,
  mediaAcertos: 0,
  melhorTempo: 0
})

const ultimoSimulado = ref(null)
const historicoSimulados = ref([])

const usuario = ref({
  id: null,
  nome: '',
  email: '',
  perfil: 'Discente (Aluno)'
})

// Normaliza qualquer objeto de simulado (seja do MySQL ou do LocalStorage)
function normalizarItemSimulado(s, detalhamentoFallback = null) {
  const id = s.id || s.simulado_id || s.simuladoId || Date.now()
  
  // Extrai percentual de acerto/aproveitamento
  let ap = s.aproveitamentoPercentual ?? s.percentual_acertos ?? s.percentual_acerto ?? s.aproveitamento ?? 0
  ap = Number(ap)
  if (isNaN(ap)) ap = 0

  // Extrai tempo em segundos
  let segs = s.tempoSegundos ?? s.tempo_segundos ?? (s.tempo ? s.tempo * 60 : 0)
  segs = Number(segs)
  if (isNaN(segs)) segs = 0

  const mins = segs > 0 ? Math.max(1, Math.round(segs / 60)) : (s.tempo || 1)

  let dataFmt = '---'
  if (s.data_realizacao) {
    dataFmt = new Date(s.data_realizacao).toLocaleDateString('pt-BR')
  } else if (s.data) {
    dataFmt = s.data
  } else {
    dataFmt = new Date().toLocaleDateString('pt-BR')
  }

  const detalhamento = (s.detalhamento && s.detalhamento.length > 0) 
    ? s.detalhamento 
    : (s.questoes && s.questoes.length > 0 ? s.questoes : detalhamentoFallback)

  return {
    id,
    simuladoId: id,
    data: dataFmt,
    aproveitamento: Number(ap.toFixed(1)),
    tempo: mins,
    tempoSegundos: segs,
    tipoFormatado: 'Simulado ENADE',
    detalhamento
  }
}

function gerarSimulado() {
  if (opcoesSelecionadas.value.length === 0) {
    alert('Por favor, selecione ao menos uma opção de prova no menu antes de gerar!')
    dropdownAberto.value = true
    return
  }

  dropdownAberto.value = false

  router.push({
    path: '/simulado',
    query: { categorias: opcoesSelecionadas.value.join(',') }
  })
}

async function carregarDadosDoPainel() {
  const userLocal = localStorage.getItem('usuario')
  if (userLocal) {
    usuario.value = JSON.parse(userLocal)
  }

  const historicoLocalRaw = JSON.parse(localStorage.getItem('simulados_historico') || '[]')
  const mapaLocal = new Map()
  historicoLocalRaw.forEach(item => {
    const norm = normalizarItemSimulado(item)
    mapaLocal.set(String(norm.id), norm)
  })

  try {
    const { data } = await api.getHistorico()

    const listaBackend = data.historico || data.simulados || (Array.isArray(data) ? data : [])
    const mapaFinal = new Map()

    // 1. Carrega o histórico local com detalhamento
    mapaLocal.forEach((v, k) => mapaFinal.set(k, v))

    // 2. Mescla com os dados do MySQL
    listaBackend.forEach(s => {
      const idStr = String(s.id || s.simulado_id || s.simuladoId)
      const localItem = mapaLocal.get(idStr)
      const normServer = normalizarItemSimulado(s, localItem ? localItem.detalhamento : null)
      mapaFinal.set(idStr, normServer)
    })

    const listaUnificada = Array.from(mapaFinal.values())
    historicoSimulados.value = listaUnificada

    // Atualiza KPIs
    const total = data.totalSimulados || listaUnificada.length || 0
    const media = data.mediaAcertos !== undefined 
      ? Number(data.mediaAcertos) 
      : (listaUnificada.length > 0 ? (listaUnificada.reduce((a, b) => a + b.aproveitamento, 0) / listaUnificada.length) : 0)
    
    let melTempo = 0
    if (data.melhorTempoSegundos) {
      melTempo = Math.floor(data.melhorTempoSegundos / 60)
    } else if (listaUnificada.length > 0) {
      melTempo = Math.min(...listaUnificada.map(i => i.tempo))
    }

    metricas.value = {
      simuladosRealizados: total,
      mediaAcertos: Math.round(media),
      melhorTempo: melTempo
    }

    if (data.ultimoSimulado) {
      const uIdStr = String(data.ultimoSimulado.id || data.ultimoSimulado.simulado_id || data.ultimoSimulado.simuladoId)
      const localItem = mapaLocal.get(uIdStr)
      ultimoSimulado.value = normalizarItemSimulado(data.ultimoSimulado, localItem ? localItem.detalhamento : null)
    } else if (listaUnificada.length > 0) {
      ultimoSimulado.value = listaUnificada[0]
    }

  } catch (error) {
    console.error('Erro ao conectar ao servidor:', error)
    carregarHistoricoLocal()
  }
}

function carregarHistoricoLocal() {
  const historicoSalvo = localStorage.getItem('simulados_historico')
  if (historicoSalvo) {
    const lista = JSON.parse(historicoSalvo)
    
    historicoSimulados.value = lista.map(item => normalizarItemSimulado(item))

    if (historicoSimulados.value.length > 0) {
      ultimoSimulado.value = historicoSimulados.value[0]
      metricas.value.simuladosRealizados = historicoSimulados.value.length
      const soma = historicoSimulados.value.reduce((a, b) => a + b.aproveitamento, 0)
      metricas.value.mediaAcertos = Math.round(soma / historicoSimulados.value.length)
    }
  }
}

function verGabarito(id) {
  if (!id) return

  const itemEncontrado = historicoSimulados.value.find(s => String(s.id) === String(id)) || 
                         (ultimoSimulado.value && String(ultimoSimulado.value.id) === String(id) ? ultimoSimulado.value : null)

  // Atualiza 'ultimo_resultado' APENAS se o item encontrado realmente tiver questões gravadas
  if (itemEncontrado && itemEncontrado.detalhamento && itemEncontrado.detalhamento.length > 0) {
    localStorage.setItem('ultimo_resultado', JSON.stringify({
      simuladoId: itemEncontrado.id,
      aproveitamentoPercentual: itemEncontrado.aproveitamento,
      tempoSegundos: itemEncontrado.tempoSegundos || (itemEncontrado.tempo * 60),
      detalhamento: itemEncontrado.detalhamento
    }))
  }

  // Redireciona limpo para a tela de gabarito para buscar do MySQL
  router.push(`/gabarito/${id}`)
}

async function salvarDadosConta() {
  salvandoConta.value = true
  try {
    const response = await api.atualizarPerfil({
      nome: usuario.value.nome,
      email: usuario.value.email
    })
    
    localStorage.setItem('usuario', JSON.stringify(response.data.usuario))
    alert('Dados cadastrais atualizados com sucesso!')
  } catch (error) {
    alert(error.response?.data?.erro || 'Erro ao atualizar conta.')
  } finally {
    salvandoConta.value = false
  }
}

async function confirmarExclusaoConta() {
  try {
    await api.excluirConta()
    mostrarModalExclusao.value = false
    localStorage.clear()
    alert('Sua conta foi excluída com sucesso.')
    router.push('/login')
  } catch (error) {
    alert(error.response?.data?.erro || 'Erro ao excluir conta.')
  }
}

function fazerLogout() {
  localStorage.clear()
  router.push('/login')
}

onMounted(() => {
  carregarDadosDoPainel()
})
</script>

<style scoped>
.text-primary-blue { color: #0066ff !important; }
.btn-primary-blue { background-color: #007bff; border-color: #007bff; color: #ffffff; }
.btn-primary-blue:hover { background-color: #0056b3; border-color: #0056b3; color: #ffffff; }
.btn-outline-primary-blue { color: #007bff; border-color: #007bff; }
.btn-outline-primary-blue:hover { background-color: #007bff; color: #ffffff; }
.nav-item-btn { color: #6c757d; position: relative; transition: color 0.2s ease; }
.nav-item-btn.active { color: #212529 !important; font-weight: bold; }
.border-purple-subtle { border-color: #e0d7fe !important; }
.bg-purple-light { background-color: #f0ebff; }
.text-purple { color: #6f42c1; }
.bg-success-light { background-color: #e6f9f0; }
.bg-warning-light { background-color: #fff9e6; }
.max-w-500 { max-width: 500px; }
.max-w-800 { max-width: 800px; }
.cursor-pointer { cursor: pointer; }
.select-none { user-select: none; }
.transition-all { transition: all 0.25s ease-in-out; }
.modal-backdrop-custom { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: rgba(0, 0, 0, 0.5); z-index: 1050; }
</style>