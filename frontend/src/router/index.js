import { createRouter, createWebHistory } from 'vue-router'

// Importação das Views
import LoginView from '../views/login.vue'
import CadastroView from '../views/cadastro.vue'
import HomeView from '../views/home.vue'
import SimuladoView from '../views/simulado.vue'
import GabaritoView from '../views/gabarito.vue'

const routes = [
  { 
    path: '/', 
    redirect: '/login' 
  },
  { 
    path: '/login', 
    name: 'login', 
    component: LoginView 
  },
  { 
    path: '/cadastro', 
    name: 'cadastro', 
    component: CadastroView 
  },
  { 
    path: '/home', 
    name: 'home', 
    component: HomeView, 
    meta: { requererAuth: true } 
  },
  { 
    path: '/simulado', 
    name: 'simulado', 
    component: SimuladoView, 
    meta: { requererAuth: true } 
  },
  { 
    path: '/gabarito/:id?', 
    name: 'gabarito', 
    component: GabaritoView, 
    meta: { requererAuth: true } 
  },
  { 
    path: '/:pathMatch(.*)*', 
    redirect: '/home' 
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Guarda de Navegação Global (Sem o callback deprecated 'next')
router.beforeEach((to) => {
  const token = localStorage.getItem('token')

  // Se a rota exige autenticação e não há token salvo
  if (to.meta.requererAuth && !token) {
    return '/login' // Redireciona diretamente retornando a rota
  }

  // Se já estiver autenticado e tentar acessar login ou cadastro
  if ((to.path === '/login' || to.path === '/cadastro') && token) {
    return '/home'
  }

  // Retornar true (ou nada) autoriza a navegação
  return true
})

export default router