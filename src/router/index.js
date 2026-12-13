import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GameView from '../views/GameView.vue'
import AtlasView from '../views/AtlasView.vue'
import StatsView from '../views/StatsView.vue'
import { gameById } from '../games/catalog'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },
    {
      path: '/game/:type',
      component: GameView,
      props: true,
      beforeEnter: (to) => Object.hasOwn(gameById, to.params.type) || '/'
    },
    { path: '/atlas', component: AtlasView },
    { path: '/stats', component: StatsView },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior: () => ({ top: 0 })
})

export default router
