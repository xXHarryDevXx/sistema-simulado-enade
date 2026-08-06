import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Inicializa a SDK do Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Envia a resposta do discente e o padrão de resposta oficial para o Gemini corrigir.
 */
export async function corrigirQuestaoDiscursiva(enunciado, padraoResposta, respostaUsuario) {
  const promptText = `
Você é uma banca avaliadora oficial do ENADE.
Avalie a resposta fornecida por um discente para a seguinte questão discursiva:

ENUNCIADO DA QUESTÃO:
${enunciado}

PADRÃO DE RESPOSTA OFICIAL (GABARITO DA BANCA):
${padraoResposta}

RESPOSTA DO DISCENTE:
${respostaUsuario}

INSTRUÇÕES DE AVALIAÇÃO:
1. Verifique se o aluno abordou os pontos exigidos no padrão de resposta oficial.
2. Atribua uma nota de 0 a 100%.
3. Dê um feedback conciso e claro indicando o que ele acertou e o que faltou melhorar.
`;

  // Define o Schema JSON esperado para a resposta
  const responseSchema = {
    type: "object",
    properties: {
      nota: { type: "integer", description: "Nota de 0 a 100 baseada no gabarito." },
      feedback: { type: "string", description: "Explicação detalhada sobre a resposta do aluno." }
    },
    required: ["nota", "feedback"]
  };

  try {
    // Nova sintaxe baseada na documentação (Interactions API com gemini-3.6-flash)
    const interaction = await ai.interactions.create({
      model: "gemini-3.6-flash",
      input: promptText,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: responseSchema
      }
    });

    // A nova biblioteca expõe a resposta tratada diretamente em output_text
    const resultadoJson = JSON.parse(interaction.output_text);

    return {
      nota: Number(resultadoJson.nota) || 0,
      feedback: resultadoJson.feedback || 'Avaliação concluída.'
    };

  } catch (error) {
    console.error('Erro detalhado na chamada do Gemini API:', error);
    return {
      nota: 0,
      feedback: `Erro ao processar a correção via inteligência artificial: ${error.message}`
    };
  }
}