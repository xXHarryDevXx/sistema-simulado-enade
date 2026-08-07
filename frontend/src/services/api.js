import axios from 'axios';

const API_URL = 'http://localhost:3000/api/simulado';
const AUTH_API_URL = 'http://localhost:3000/api/auth';

const api = axios.create();

// Interceptor para injetar o Token JWT salvo no localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default {
  // Autenticação
  login(email, senha) {
    return api.post(`${AUTH_API_URL}/login`, { email, senha });
  },
  cadastro(dados) {
    return api.post(`${AUTH_API_URL}/cadastro`, dados);
  },
  atualizarPerfil(dados) {
    return api.put(`${AUTH_API_URL}/perfil`, dados);
  },
  excluirConta() {
    return api.delete(`${AUTH_API_URL}/perfil`);
  },

  // Simulados
  gerarSimulado(modalidades) {
    return api.post(`${API_URL}/gerar`, { modalidades });
  },
  finalizarSimulado(payload) {
    return api.post(`${API_URL}/finalizar`, payload);
  },
  getHistorico() {
    return api.get(`${API_URL}/historico`);
  }, // <--- Vírgula adicionada aqui
  getGabaritoSimulado(id) {
    return api.get(`${API_URL}/${id}`);
  }
};