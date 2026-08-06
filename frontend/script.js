// ==========================================================================
// CONFIGURAÇÕES E ESTADO DA APLICAÇÃO
// ==========================================================================
const API_URL = 'http://localhost:3000/api/simulado';
const AUTH_API_URL = 'http://localhost:3000/api/auth';

let simuladoAtual = {
  questoes: [],
  modalidades: [],
  tempoSegundos: 0,
  timerInterval: null
};

let usuarioLogado = null;

// Executa assim que a página carrega
document.addEventListener('DOMContentLoaded', () => {
  verificarSessao();
});

// ==========================================================================
// GERENCIAMENTO DE SESSÃO / TOKEN JWT
// ==========================================================================
function verificarSessao() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('usuario');

  // Elementos do HTML
  const navGuestActions = document.getElementById('nav-guest-actions');
  const navUserInfo = document.getElementById('nav-user-info');
  const userDisplayName = document.getElementById('user-display-name');

  if (token && user) {
    usuarioLogado = JSON.parse(user);
    
    // Oculta os botões Entrar/Cadastrar e exibe o Menu do Usuário
    if (navGuestActions) navGuestActions.classList.add('hidden');
    if (navUserInfo) navUserInfo.classList.remove('hidden');
    if (userDisplayName) userDisplayName.innerText = `Olá, ${usuarioLogado.nome.split(' ')[0]}`;

    // Preenche os campos da aba "Minha Conta" se existirem
    const inputNome = document.getElementById('user-nome');
    const inputEmail = document.getElementById('user-email');
    if (inputNome) inputNome.value = usuarioLogado.nome;
    if (inputEmail) inputEmail.value = usuarioLogado.email;
  } else {
    usuarioLogado = null;
    
    // Exibe os botões Entrar/Cadastrar e oculta o Menu do Usuário
    if (navGuestActions) navGuestActions.classList.remove('hidden');
    if (navUserInfo) navUserInfo.classList.add('hidden');
  }
}

function abrirAuth(aba) {
  navegarPara('auth');
  alternarAbaAuth(aba || 'login');
}

function alternarAbaAuth(aba) {
  const formLogin = document.getElementById('form-login');
  const formCad = document.getElementById('form-cadastro');
  const tabLogin = document.getElementById('tab-login');
  const tabCad = document.getElementById('tab-cadastro');
  const errorMsg = document.getElementById('auth-error-msg');

  // Esconde mensagem de erro ao trocar de aba
  if (errorMsg) errorMsg.classList.add('hidden');

  if (aba === 'login') {
    if (formLogin) formLogin.classList.remove('hidden');
    if (formCad) formCad.classList.add('hidden');

    if (tabLogin) tabLogin.classList.add('active');
    if (tabCad) tabCad.classList.remove('active');
  } else if (aba === 'cadastro') {
    if (formCad) formCad.classList.remove('hidden');
    if (formLogin) formLogin.classList.add('hidden');

    if (tabCad) tabCad.classList.add('active');
    if (tabLogin) tabLogin.classList.remove('active');
  }
}

async function fazerLogin(event) {
  if (event) event.preventDefault();

  const emailInput = document.getElementById('login-email');
  const senhaInput = document.getElementById('login-senha');
  const errorMsg = document.getElementById('auth-error-msg');

  if (!emailInput || !senhaInput) {
    console.error('Campos de login não foram encontrados no DOM!');
    return;
  }

  const email = emailInput.value.trim().toLowerCase();
  const senha = senhaInput.value.trim();

  console.log('>>> [FRONTEND LOGIN] Enviando dados:', { email, senhaComprimento: senha.length });

  if (!email || !senha) {
    if (errorMsg) {
      errorMsg.innerText = 'Preencha o e-mail e a senha para entrar.';
      errorMsg.classList.remove('hidden');
    }
    return;
  }

  try {
    const res = await fetch(`${AUTH_API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    });

    const data = await res.json();

    if (!res.ok) {
      console.warn('>>> [FRONTEND LOGIN] Falha na API:', data);
      if (errorMsg) {
        errorMsg.innerText = data.erro || 'Falha ao realizar login.';
        errorMsg.classList.remove('hidden');
      }
      return;
    }

    console.log('>>> [FRONTEND LOGIN] Sucesso! Token recebido:', data.token ? 'SIM' : 'NÃO');

    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));

    verificarSessao();
    navegarPara('setup');

  } catch (err) {
    console.error('>>> [FRONTEND LOGIN] Erro de rede:', err);
    if (errorMsg) {
      errorMsg.innerText = 'Erro ao conectar ao servidor.';
      errorMsg.classList.remove('hidden');
    }
  }
}

async function fazerCadastro(event) {
  if (event) event.preventDefault();

  const nomeInput = document.getElementById('cad-nome');
  const emailInput = document.getElementById('cad-email');
  const senhaInput = document.getElementById('cad-senha');
  const errorMsg = document.getElementById('auth-error-msg');

  if (!nomeInput || !emailInput || !senhaInput) {
    console.error('Campos de cadastro não foram encontrados no DOM!');
    return;
  }

  const nome = nomeInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const senha = senhaInput.value.trim();

  console.log('>>> [FRONTEND CADASTRO] Enviando dados:', { nome, email, senhaComprimento: senha.length });

  if (!nome || !email || !senha) {
    if (errorMsg) {
      errorMsg.innerText = 'Preencha todos os campos do cadastro.';
      errorMsg.classList.remove('hidden');
    }
    return;
  }

  try {
    const res = await fetch(`${AUTH_API_URL}/cadastro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email, senha })
    });

    const data = await res.json();

    if (!res.ok) {
      console.warn('>>> [FRONTEND CADASTRO] Falha na API:', data);
      if (errorMsg) {
        errorMsg.innerText = data.erro || 'Falha ao realizar cadastro.';
        errorMsg.classList.remove('hidden');
      }
      return;
    }

    console.log('>>> [FRONTEND CADASTRO] Sucesso! Registrado no MySQL');

    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));

    verificarSessao();
    navegarPara('setup');

  } catch (err) {
    console.error('>>> [FRONTEND CADASTRO] Erro de rede:', err);
    if (errorMsg) {
      errorMsg.innerText = 'Erro ao conectar ao servidor.';
      errorMsg.classList.remove('hidden');
    }
  }
}

function fazerLogout() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  verificarSessao();
  navegarPara('setup');
}

// ==========================================================================
// 1. NAVEGAÇÃO ENTRE TELAS (SINGLE PAGE APPLICATION - SPA)
// ==========================================================================
function navegarPara(telaId) {
  // Esconde todas as telas
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  // Exibe a tela alvo
  const telaAlvo = document.getElementById(`screen-${telaId}`);
  if (telaAlvo) {
    telaAlvo.classList.remove('hidden');
  }

  // Atualiza a aba ativa no menu superior
  const btnAtivo = Array.from(document.querySelectorAll('.nav-btn')).find(b => 
    b.getAttribute('onclick')?.includes(telaId)
  );
  if (btnAtivo) btnAtivo.classList.add('active');

  // Se for para o Dashboard, atualiza as estatísticas
  if (telaId === 'dashboard') {
    carregarDashboard();
  }
}

// ==========================================================================
// 2. LÓGICA DO CRONÔMETRO
// ==========================================================================
function iniciarCronometro() {
  simuladoAtual.tempoSegundos = 0;
  clearInterval(simuladoAtual.timerInterval);

  simuladoAtual.timerInterval = setInterval(() => {
    simuladoAtual.tempoSegundos++;
    document.getElementById('timer-display').innerText = formatarTempo(simuladoAtual.tempoSegundos);
  }, 1000);
}

function pararCronometro() {
  clearInterval(simuladoAtual.timerInterval);
}

function formatarTempo(totalSegundos) {
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;

  const pad = (num) => String(num).padStart(2, '0');
  return `${pad(horas)}:${pad(minutos)}:${pad(segundos)}`;
}

// ==========================================================================
// 3. INICIAR E CARREGAR O SIMULADO
// ==========================================================================
async function iniciarSimulado(event) {
  event.preventDefault();

  const checkboxes = document.querySelectorAll('input[name="modalidades"]:checked');
  const modalidades = Array.from(checkboxes).map(cb => cb.value);

  if (modalidades.length === 0) {
    alert('Selecione pelo menos uma modalidade para realizar a prova!');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/gerar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modalidades })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.erro || 'Erro ao carregar o simulado.');
      return;
    }

    if (!data.questoes || data.questoes.length === 0) {
      alert('Nenhuma questão foi encontrada para as modalidades selecionadas no banco de dados.');
      return;
    }

    simuladoAtual.questoes = data.questoes;
    simuladoAtual.modalidades = modalidades;

    renderizarQuestoes(data.questoes);
    document.getElementById('total-questoes').innerText = data.questoes.length;
    
    iniciarCronometro();
    navegarPara('quiz');

  } catch (error) {
    console.error('Erro de comunicação com a API:', error);
    alert('Não foi possível conectar ao servidor backend (http://localhost:3000). Verifique se ele está rodando!');
  }
}

// ==========================================================================
// 4. RENDERIZAR AS QUESTÕES NA TELA DE PROVA
// ==========================================================================
function renderizarQuestoes(questoes) {
  const container = document.getElementById('questoes-container');
  container.innerHTML = '';

  questoes.forEach((q, index) => {
    const card = document.createElement('div');
    card.className = 'questao-card';

    let conteudoResposta = '';

    // Se for Questão Objetiva
    if (q.opcoes) {
      const opcoesArray = typeof q.opcoes === 'string' ? JSON.parse(q.opcoes) : q.opcoes;
      
      conteudoResposta = `
        <div class="opcoes-list">
          ${opcoesArray.map(op => `
            <label class="opcao-item">
              <input type="radio" name="questao_${q.id}" value="${op.letra}" required>
              <strong>${op.letra})</strong> ${op.texto}
            </label>
          `).join('')}
        </div>
      `;
    } 
    // Se for Questão Discursiva
    else {
      conteudoResposta = `
        <textarea name="questao_${q.id}" class="resposta-textarea" 
          placeholder="Digite sua resposta discursiva aqui..." required></textarea>
      `;
    }

    card.innerHTML = `
      <div class="questao-header">Questão ${index + 1} de ${questoes.length} • Modalidade: ${q.modalidade}</div>
      <div class="enunciado">${q.enunciado}</div>
      ${conteudoResposta}
    `;

    container.appendChild(card);
  });
}

// ==========================================================================
// 5. FINALIZAR PROVA E ENVIAR RESPOSTAS PARA O BACKEND / GEMINI
// ==========================================================================
async function finalizarSimulado(event) {
  event.preventDefault();
  pararCronometro();

  const btnFinalizar = document.getElementById('btn-finalizar');
  btnFinalizar.disabled = true;
  btnFinalizar.innerText = 'Processando respostas e avaliando com Gemini IA...';

  const respostas = [];
  const formQuiz = document.getElementById('form-quiz');
  const formData = new FormData(formQuiz);

  simuladoAtual.questoes.forEach(q => {
    const resp = formData.get(`questao_${q.id}`);
    respostas.push({
      questaoId: q.id,
      resposta: resp || ''
    });
  });

  try {
    const response = await fetch(`${API_URL}/finalizar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuarioId: usuarioLogado ? usuarioLogado.id : null,
        modalidades: simuladoAtual.modalidades,
        tempoSegundos: simuladoAtual.tempoSegundos,
        respostas
      })
    });

    const resultado = await response.json();

    if (!response.ok) {
      alert(resultado.erro || 'Erro ao processar o resultado da prova.');
      btnFinalizar.disabled = false;
      btnFinalizar.innerText = 'Finalizar e Enviar Respostas';
      return;
    }

    exibirResultadoEGabarito(resultado);
    navegarPara('resultado');

  } catch (error) {
    console.error('Erro ao enviar prova:', error);
    alert('Erro ao conectar com o backend para realizar a correção.');
  } finally {
    btnFinalizar.disabled = false;
    btnFinalizar.innerText = 'Finalizar e Enviar Respostas';
  }
}

// ==========================================================================
// 6. MONTAGEM DO GABARITO (DESTAQUES VERDE, VERMELHO, AMARELO E IA)
// ==========================================================================
function exibirResultadoEGabarito(resultado) {
  document.getElementById('res-aproveitamento').innerText = `${resultado.aproveitamentoPercentual}%`;
  document.getElementById('res-tempo').innerText = formatarTempo(resultado.tempoSegundos);

  const containerGabarito = document.getElementById('gabarito-detalhes');
  containerGabarito.innerHTML = '';

  resultado.detalhamento.forEach((d, index) => {
    const card = document.createElement('div');
    card.className = 'questao-card';

    let htmlConteudo = `<div class="questao-header">Questão ${index + 1} • ${d.modalidade}</div>`;
    htmlConteudo += `<div class="enunciado">${d.enunciado}</div>`;

    // Renderização do Gabarito Objetiva
    if (d.opcoes) {
      const opcoesArray = typeof d.opcoes === 'string' ? JSON.parse(d.opcoes) : d.opcoes;

      htmlConteudo += `<div class="opcoes-list">`;
      opcoesArray.forEach(op => {
        let classeDestaque = '';
        const ehMarcadaPeloAluno = (op.letra === d.respostaUsuario);
        const ehRespostaCorretaOficial = (op.letra === d.respostaCorreta);

        if (ehMarcadaPeloAluno && d.ehCorreta) {
          classeDestaque = 'correta-aluno';
        } else if (ehMarcadaPeloAluno && !d.ehCorreta) {
          classeDestaque = 'incorreta-aluno';
        } else if (!d.ehCorreta && ehRespostaCorretaOficial) {
          classeDestaque = 'gabarito-oficial-destaque';
        }

        htmlConteudo += `
          <div class="opcao-item ${classeDestaque}">
            <strong>${op.letra})</strong> ${op.texto}
            ${ehMarcadaPeloAluno ? ' <em>(Sua resposta)</em>' : ''}
            ${(!d.ehCorreta && ehRespostaCorretaOficial) ? ' <em>(Gabarito Oficial)</em>' : ''}
          </div>
        `;
      });
      htmlConteudo += `</div>`;
    } 
    // Renderização do Feedback Discursiva via IA
    else {
      htmlConteudo += `
        <div class="card mt-10">
          <strong>Sua Resposta:</strong>
          <p class="text-muted">${d.respostaUsuario || 'Sem resposta enviada.'}</p>
        </div>
        <div class="feedback-ia-card">
          <h4>Feedback da Inteligência Artificial (Nota: ${d.notaPercentual}%)</h4>
          <p>${d.feedbackIA}</p>
        </div>
      `;
    }

    card.innerHTML = htmlConteudo;
    containerGabarito.appendChild(card);
  });
}

// ==========================================================================
// 7. FUNÇÕES AUXILIARES E DASHBOARD
// ==========================================================================
async function carregarDashboard() {
  const token = localStorage.getItem('token');
  const dashTotal = document.getElementById('dash-total-simulados');
  const dashMedia = document.getElementById('dash-media-acertos');
  const dashTempo = document.getElementById('dash-melhor-tempo');
  const dashUltimoInfo = document.getElementById('dash-ultimo-simulado-info');

  if (!token) {
    dashTotal.innerText = '0';
    dashMedia.innerText = '0%';
    dashTempo.innerText = '--:--';
    dashUltimoInfo.innerHTML = '<p class="text-muted">Faça login para visualizar seu histórico de simulados.</p>';
    return;
  }

  try {
    const res = await fetch(`${API_URL}/historico`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      dashUltimoInfo.innerHTML = `<p class="text-muted">${data.erro || 'Erro ao carregar dados.'}</p>`;
      return;
    }

    if (data.totalSimulados === 0) {
      dashTotal.innerText = '0';
      dashMedia.innerText = '0%';
      dashTempo.innerText = '--:--';
      dashUltimoInfo.innerHTML = '<p class="text-muted">Nenhum simulado realizado até o momento.</p>';
      return;
    }

    dashTotal.innerText = data.totalSimulados;
    dashMedia.innerText = `${data.mediaAcertos}%`;
    dashTempo.innerText = formatarTempo(data.melhorTempoSegundos);

    const ultimo = data.ultimoSimulado;
    const dataFormatada = new Date(ultimo.data_realizacao).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    dashUltimoInfo.innerHTML = `
      <div class="metrics-grid mt-10">
        <div class="metric-box">
          <span class="metric-title">Data de Realização</span>
          <span class="metric-value font-sm">${dataFormatada}</span>
        </div>
        <div class="metric-box">
          <span class="metric-title">Aproveitamento</span>
          <span class="metric-value">${ultimo.percentual_acertos}%</span>
        </div>
        <div class="metric-box">
          <span class="metric-title">Tempo Gasto</span>
          <span class="metric-value">${formatarTempo(ultimo.tempo_segundos)}</span>
        </div>
      </div>
    `;

  } catch (error) {
    console.error('Erro ao buscar histórico:', error);
    dashUltimoInfo.innerHTML = '<p class="text-muted">Erro de conexão com o servidor.</p>';
  }
}

// ==========================================================================
// GERENCIAMENTO DA CONTA (ATUALIZAR E EXCLUIR)
// ==========================================================================

async function atualizarConta(event) {
  event.preventDefault();
  
  const token = localStorage.getItem('token');
  if (!token) {
    alert('Você precisa estar logado para realizar esta ação.');
    return;
  }

  const nome = document.getElementById('user-nome').value.trim();
  const email = document.getElementById('user-email').value.trim().toLowerCase();

  try {
    const res = await fetch(`${AUTH_API_URL}/perfil`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ nome, email })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.erro || 'Erro ao atualizar os dados.');
      return;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));

    verificarSessao();
    alert('Dados da conta atualizados com sucesso!');

  } catch (error) {
    console.error('Erro na atualização:', error);
    alert('Erro de comunicação com o servidor.');
  }
}

async function excluirConta() {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('Sessão expirada. Faça login novamente.');
    return;
  }

  if (confirm('Tem certeza de que deseja excluir sua conta? Esta ação é irreversível.')) {
    try {
      const res = await fetch(`${AUTH_API_URL}/perfil`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.erro || 'Erro ao excluir conta.');
        return;
      }

      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      alert('Sua conta foi excluída com sucesso.');
      location.reload();

    } catch (error) {
      console.error('Erro ao excluir conta:', error);
      alert('Erro de comunicação com o servidor.');
    }
  }
}