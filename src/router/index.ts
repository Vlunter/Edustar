import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/index/index.vue')
  },
  {
    path: '/chat',
    name: 'chat',
    component: () => import('@/pages/chat/chat.vue')
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/pages/settings/settings.vue')
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/pages/profile/profile.vue')
  },
  {
    path: '/ocr',
    name: 'ocr',
    component: () => import('@/pages/ocr/ocr.vue'),
    meta: { hideTab: true }
  },
  {
    path: '/report',
    name: 'report',
    component: () => import('@/pages/report/report.vue'),
    meta: { hideTab: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
