<template>
  <div class="index-page">
    <!-- 顶部欢迎区 -->
    <div class="header">
      <div class="greeting">
        <span class="greeting-text">{{ greeting }}</span>
        <span class="sub-text">今天想学哪一科？</span>
      </div>
      <div class="avatar" @click="goProfile">
        <span class="avatar-text">{{ userStore.nickname?.[0] || '学' }}</span>
      </div>
    </div>

    <!-- 学科选择卡片 -->
    <div class="section-title">选择学科导师</div>
    <div class="subject-grid">
      <div
        v-for="sub in subjects"
        :key="sub.id"
        class="subject-card"
        :style="{ background: sub.gradient }"
        @click="openChat(sub)"
      >
        <div class="card-icon">{{ sub.icon }}</div>
        <span class="card-name">{{ sub.name }}</span>
        <span class="card-desc">{{ sub.desc }}</span>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="quick-actions">
      <div class="action-item" @click="goOcr">
        <span class="action-icon">📷</span>
        <span class="action-text">拍题</span>
      </div>
      <div class="action-item" @click="goSettings">
        <span class="action-icon">⚙️</span>
        <span class="action-text">设置</span>
      </div>
      <div class="action-item" @click="goProfile">
        <span class="action-icon">👤</span>
        <span class="action-text">我的</span>
      </div>
      <div class="action-item" @click="goReport">
        <span class="action-icon">📊</span>
        <span class="action-text">周报</span>
      </div>
    </div>

    <!-- 今日数据概览 -->
    <div class="today-stats" v-if="chatStore.todayCount > 0">
      <div class="stat-item">
        <span class="stat-num">{{ chatStore.todayCount }}</span>
        <span class="stat-label">今日对话</span>
      </div>
      <div class="stat-item">
        <span class="stat-num">{{ chatStore.totalErrors }}</span>
        <span class="stat-label">错题记录</span>
      </div>
      <div class="stat-item">
        <span class="stat-num">{{ chatStore.studyMinutes }}min</span>
        <span class="stat-label">学习时长</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const chatStore = useChatStore()
const userStore = useUserStore()

// 问候语
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，注意休息 🌙'
  if (hour < 12) return '早上好，新的一天 ☀️'
  if (hour < 14) return '中午好，继续加油 💪'
  if (hour < 18) return '下午好，保持状态 🔥'
  return '晚上好，复盘时间 📚'
})

// 学科列表
const subjects = ref([
  { id: 'science', name: '理科导师', icon: '🔬', desc: '数学·物理·化学·生物', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { id: 'liberal-arts', name: '文科导师', icon: '📜', desc: '政治·历史·地理', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { id: 'chinese', name: '语文导师', icon: '📖', desc: '阅读·古诗·文言文·作文', gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { id: 'english', name: '英语导师', icon: '🔤', desc: '阅读·完形·语法·写作', gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
  { id: 'general-tech', name: '通技导师', icon: '⚙️', desc: '设计·结构·流程·控制', gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }
])

function openChat(sub: typeof subjects.value[0]) {
  router.push({ path: '/chat', query: { subject: sub.id, name: sub.name } })
}
function goSettings() { router.push('/settings') }
function goProfile() { router.push('/profile') }
function goOcr() { router.push('/ocr') }
function goReport() { router.push('/report') }
</script>

<style lang="scss" scoped>
.index-page {
  min-height: 100vh;
  padding: 16px;
  padding-bottom: 80px; /* TabBar 空间 */
  background: #F5F7FA;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  margin-top: 8px;

  .greeting-text {
    font-size: 22px;
    font-weight: bold;
    color: #333;
    display: block;
  }
  .sub-text {
    font-size: 14px;
    color: #666;
    margin-top: 4px;
    display: block;
  }
  .avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: linear-gradient(135deg, #4A90D9, #6BA3E0);
    display: flex;
    align-items: center;
    justify-content: center;

    .avatar-text {
      color: white;
      font-size: 18px;
      font-weight: bold;
    }
  }
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.subject-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

.subject-card {
  border-radius: 10px;
  padding: 16px 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: transform 0.15s;
  &:active { transform: scale(0.97); }

  .card-icon { font-size: 28px; margin-bottom: 6px; display: block; }
  .card-name { font-size: 16px; font-weight: bold; color: white; display: block; }
  .card-desc { font-size: 11px; color: rgba(255, 255, 255, 0.85); margin-top: 3px; display: block; }
}

.quick-actions {
  display: flex;
  gap: 24px;
  padding: 12px 0;
  border-top: 1px solid #eee;

  .action-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    cursor: pointer;

    .action-icon { font-size: 22px; }
    .action-text { font-size: 12px; color: #666; }
  }
}

.today-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 16px;
  padding: 14px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);

  .stat-item {
    text-align: center;
    .stat-num { font-size: 20px; font-weight: bold; color: #4A90D9; display: block; }
    .stat-label { font-size: 11px; color: #999; margin-top: 2px; display: block; }
  }
}
</style>
