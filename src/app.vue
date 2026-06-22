<template>
  <div id="app">
    <!-- 顶部导航栏 -->
    <nav class="navbar" v-if="showNav">
      <span class="nav-back" v-if="canGoBack" @click="goBack">←</span>
      <span class="nav-title">{{ pageTitle }}</span>
      <span class="nav-placeholder"></span>
    </nav>

    <!-- 路由视图 -->
    <router-view v-slot="{ Component }">
      <transition name="slide" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>

    <!-- 底部 TabBar -->
    <tab-bar v-if="showTabBar" :active="activeTab" @change="onTabChange" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TabBar from '@/components/TabBar.vue'

const route = useRoute()
const router = useRouter()

const showNav = computed(() => (route.meta as any)?.hideNav !== true)
const showTabBar = computed(() => (route.meta as any)?.hideTab !== true)
const canGoBack = computed(() => route.path !== '/' && route.path !== '/profile')
const activeTab = computed(() => {
  if (route.path === '/') return 'home'
  if (route.path === '/chat') return 'chat'
  if (route.path === '/profile') return 'profile'
  return ''
})

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    '/': '启智·星图',
    '/chat': 'AI导师对话',
    '/settings': '设置',
    '/profile': '我的学情',
    '/ocr': '错题拍照',
    '/report': '学情周报'
  }
  return map[route.path] || '启智·星图'
})

function goBack() { router.back() }
function onTabChange(tab: string) {
  const m: Record<string, string> = { home: '/', ocr: '/ocr', chat: '/chat', report: '/report', profile: '/profile' }
  router.push(m[tab] || '/')
}
</script>

<style lang="scss">
* { margin: 0; padding: 0; box-sizing: border-box; }

html, body {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
    'Helvetica Neue', Arial, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', sans-serif;
  font-size: 16px;
  color: #333;
  background: #F5F7FA;
  -webkit-font-smoothing: antialiased;
}

#app {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  position: relative;
}

.navbar {
  position: sticky;
  top: 0; z-index: 100;
  display: flex; align-items: center; justify-content: space-between;
  height: 50px; padding: 0 16px;
  background: #4A90D9; color: white;

  .nav-back { font-size: 20px; cursor: pointer; width: 40px; }
  .nav-title { font-size: 17px; font-weight: 600; flex: 1; text-align: center; }
  .nav-placeholder { width: 40px; }
}

.slide-enter-active, .slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.slide-enter-from { opacity: 0; transform: translateX(20px); }
.slide-leave-to { opacity: 0; transform: translateX(-20px); }

/* TabBar 组件样式 */
.tab-bar {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 480px;
  display: flex; justify-content: space-around;
  background: white; border-top: 1px solid #eee;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 99;

  .tab-item {
    flex: 1; display: flex; flex-direction: column; align-items: center;
    padding: 6px 0; cursor: pointer; color: #999;

    &.active { color: #4A90D9; }
    .tab-icon { font-size: 22px; }
    .tab-text { font-size: 11px; margin-top: 2px; }
  }
}
</style>
