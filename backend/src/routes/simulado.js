import express from 'express';
import pool from '../config/db.js';
import { corrigirQuestaoDiscursiva } from '../config/gemini.js';
import { autenticarToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Função auxiliar para criar um intervalo de espera entre requisições da IA
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * POST /api/simulado/gerar
 * Recebe as modalidades escolhidas e sorteia até 20 questões aleatórias
 * garantindo no máximo 3 discursivas por simulado.
 */
router.post('/gerar', async (req, res) => {
  const { modalidades } = req.body;

  if (!modalidades || modalidades.length === 0) {
    return res.status(400).json({ erro: 'Selecione ao menos uma modalidade.' });
  }

  try {
    const modalidadesDiscursivas = modalidades.filter(m => m.includes('discursiva'));
    const modalidadesObjetivas = modalidades.filter(m => m.includes('objetiva'));

    let discursivas = [];
    let objetivas = [];

    // 1. Sorteia no máximo 3 questões discursivas (se selecionadas)
    if (modalidadesDiscursivas.length > 0) {
      const [resDiscursivas] = await pool.query(
        `SELECT id, modalidade, enunciado, opcoes, ano_enade 
         FROM questoes 
         WHERE modalidade IN (?) 
         ORDER BY RAND() 
         LIMIT 3`,
        [modalidadesDiscursivas]
      );
      discursivas = resDiscursivas;
    }

    // 2. Completa até 20 questões com as questões objetivas
    const qtdObjetivasNecessarias = 20 - discursivas.length;

    if (modalidadesObjetivas.length > 0 && qtdObjetivasNecessarias > 0) {
      const [resObjetivas] = await pool.query(
        `SELECT id, modalidade, enunciado, opcoes, ano_enade 
         FROM questoes 
         WHERE modalidade IN (?) 
         ORDER BY RAND() 
         LIMIT ?`,
        [modalidadesObjetivas, qtdObjetivasNecessarias]
      );
      objetivas = resObjetivas;
    }

    // 3. Mescla e embaralha a ordem final das questões
    const todasQuestoes = [...discursivas, ...objetivas].sort(() => Math.random() - 0.5);

    res.json({ total: todasQuestoes.length, questoes: todasQuestoes });
  } catch (error) {
    console.error('Erro ao gerar simulado:', error);
    res.status(500).json({ erro: 'Erro interno no servidor ao gerar simulado.' });
  }
});

/**
 * POST /api/simulado/finalizar
 * Recebe o tempo gasto, o ID do usuário e a lista de respostas.
 * Corrige objetivas no backend e discursivas via Gemini.
 */
router.post('/finalizar', async (req, res) => {
  const { usuarioId, modalidades, tempoSegundos, respostas } = req.body;

  if (!respostas || respostas.length === 0) {
    return res.status(400).json({ erro: 'Nenhuma resposta enviada.' });
  }

  try {
    let somaNotas = 0;
    const detalhamento = [];

    for (const item of respostas) {
      const [[questao]] = await pool.query('SELECT * FROM questoes WHERE id = ?', [item.questaoId]);

      if (!questao) continue;

      let ehCorreta = false;
      let feedback = null;
      let notaPercentual = 0;

      // Questão Objetiva
      if (questao.resposta_correta) {
        ehCorreta = item.resposta && item.resposta.toUpperCase() === questao.resposta_correta.toUpperCase();
        notaPercentual = ehCorreta ? 100 : 0;
        somaNotas += notaPercentual;

        detalhamento.push({
          questaoId: questao.id,
          modalidade: questao.modalidade,
          enunciado: questao.enunciado,
          opcoes: questao.opcoes,
          respostaUsuario: item.resposta || null,
          respostaCorreta: questao.resposta_correta,
          ehCorreta,
          feedbackIA: null,
          notaPercentual
        });
      } 
      // Questão Discursiva (Gemini IA)
      else if (questao.padrao_resposta) {
        await sleep(1500);

        const resultadoIa = await corrigirQuestaoDiscursiva(
          questao.enunciado,
          questao.padrao_resposta,
          item.resposta || 'Não respondeu.'
        );

        notaPercentual = resultadoIa.nota;
        feedback = resultadoIa.feedback;
        ehCorreta = notaPercentual >= 70; // Considera correto acertos >= 70%
        somaNotas += notaPercentual;

        detalhamento.push({
          questaoId: questao.id,
          modalidade: questao.modalidade,
          enunciado: questao.enunciado,
          respostaUsuario: item.resposta || null,
          padraoResposta: questao.padrao_resposta,
          ehCorreta,
          feedbackIA: feedback,
          notaPercentual
        });
      }
    }

    const aproveitamentoFinal = (somaNotas / respostas.length).toFixed(2);

    // Salva o simulado no MySQL
    const [resultSimulado] = await pool.query(
      `INSERT INTO simulados (usuario_id, modalidades_selecionadas, tempo_segundos, aproveitamento_percentual)
       VALUES (?, ?, ?, ?)`,
      [usuarioId || null, JSON.stringify(modalidades || []), tempoSegundos || 0, aproveitamentoFinal]
    );

    const simuladoId = resultSimulado.insertId;

    // Salva o histórico de cada resposta
    for (const d of detalhamento) {
      await pool.query(
        `INSERT INTO respostas_simulado (simulado_id, questao_id, resposta_usuario, eh_correta, feedback_ia, nota_percentual)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [simuladoId, d.questaoId, d.respostaUsuario, d.ehCorreta, d.feedbackIA, d.notaPercentual]
      );
    }

    res.json({
      simuladoId,
      aproveitamentoPercentual: Number(aproveitamentoFinal),
      tempoSegundos,
      detalhamento
    });

  } catch (error) {
    console.error('Erro ao finalizar simulado:', error);
    res.status(500).json({ erro: 'Erro ao processar respostas.' });
  }
});

/**
 * GET /api/simulado/historico
 * Retorna o histórico de simulados e métricas acumuladas do usuário logado
 */
router.get('/historico', autenticarToken, async (req, res) => {
  const usuarioId = req.usuario.id;

  try {
    const [simulados] = await pool.query(
      `SELECT id, tempo_segundos, aproveitamento_percentual, data_realizacao
       FROM simulados
       WHERE usuario_id = ?
       ORDER BY data_realizacao DESC`,
      [usuarioId]
    );

    if (simulados.length === 0) {
      return res.json({
        totalSimulados: 0,
        mediaAcertos: 0,
        melhorTempoSegundos: 0,
        ultimoSimulado: null,
        historico: []
      });
    }

    const totalSimulados = simulados.length;
    const somaPercentuais = simulados.reduce((acc, s) => acc + Number(s.aproveitamento_percentual), 0);
    const mediaAcertos = Math.round(somaPercentuais / totalSimulados);
    const melhorTempoSegundos = Math.min(...simulados.map(s => s.tempo_segundos));

    // Padroniza as chaves de todos os itens do histórico para evitar divergências no front-end
    const historicoFormatado = simulados.map(s => ({
      ...s,
      percentual_acertos: Number(s.aproveitamento_percentual),
      aproveitamentoPercentual: Number(s.aproveitamento_percentual)
    }));

    res.json({
      totalSimulados,
      mediaAcertos,
      melhorTempoSegundos,
      ultimoSimulado: historicoFormatado[0],
      historico: historicoFormatado
    });

  } catch (error) {
    console.error('Erro ao buscar histórico do Dashboard:', error);
    res.status(500).json({ erro: 'Erro ao carregar dados do Dashboard.' });
  }
});

/**
 * GET /api/simulado/:id
 * Busca os detalhes de um simulado específico para carregar no Gabarito
 */
router.get('/:id', autenticarToken, async (req, res) => {
  const { id } = req.params;
  const usuarioId = req.usuario.id;

  try {
    const [[simulado]] = await pool.query(
      `SELECT id, tempo_segundos, aproveitamento_percentual, data_realizacao
       FROM simulados
       WHERE id = ? AND (usuario_id = ? OR usuario_id IS NULL)`,
      [id, usuarioId]
    );

    if (!simulado) {
      return res.status(404).json({ erro: 'Simulado não encontrado.' });
    }

    const [detalhamento] = await pool.query(
      `SELECT 
        r.questao_id AS questaoId,
        r.resposta_usuario AS respostaUsuario,
        r.eh_correta AS ehCorreta,
        r.feedback_ia AS feedbackIA,
        r.nota_percentual AS notaPercentual,
        q.modalidade,
        q.enunciado,
        q.opcoes,
        q.resposta_correta AS respostaCorreta,
        q.padrao_resposta AS padraoResposta
       FROM respostas_simulado r
       JOIN questoes q ON r.questao_id = q.id
       WHERE r.simulado_id = ?`,
      [id]
    );

    res.json({
      simuladoId: simulado.id,
      aproveitamentoPercentual: Number(simulado.aproveitamento_percentual),
      tempoSegundos: simulado.tempo_segundos,
      data_realizacao: simulado.data_realizacao,
      detalhamento
    });

  } catch (error) {
    console.error('Erro ao buscar detalhamento do simulado:', error);
    res.status(500).json({ erro: 'Erro ao carregar gabarito do simulado.' });
  }
});

export default router;