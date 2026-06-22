<template>
  <div class="profile-page">
    <!-- 学生信息卡片 -->
    <div class="info-card">
      <div class="avatar-large">
        <span class="avatar-text">{{ userStore.nickname?.[0] || '学' }}</span>
      </div>
      <span class="name">{{ userStore.nickname || '同学' }}</span>
      <div class="tags">
        <span class="tag">{{ userStore.profile.grade }}</span>
        <span class="tag" v-if="userStore.profile.targetScore">
          目标 {{ userStore.profile.targetScore }}分
        </span>
      </div>
    </div>

    <!-- 学习统计 -->
    <div class="section">
      <div class="section-title">本周学习</div>
      <div class="stats-grid">
        <div class="stat-box">
          <span class="stat-num primary">{{ chatStore.todayCount }}</span>
          <span class="stat-label">今日对话</span>
        </div>
        <div class="stat-box">
          <span class="stat-num warning">{{ chatStore.totalErrors }}</span>
          <span class="stat-label">错题记录</span>
        </div>
        <div class="stat-box">
          <span class="stat-num success">{{ chatStore.studyMinutes }}</span>
          <span class="stat-label">学习(分钟)</span>
        </div>
        <div class="stat-box">
          <span class="stat-num info">{{ chatStore.sessions.length }}</span>
          <span class="stat-label">会话数</span>
        </div>
      </div>
    </div>

    <!-- 学科概览 -->
    <div class="section">
      <div class="section-title">学科概览</div>
      <div class="subject-list">
        <div v-for="sub in subjectStats" :key="sub.id" class="subject-stat">
          <div class="sub-header">
            <span class="sub-icon">{{ sub.icon }}</span>
            <span class="sub-name">{{ sub.name }}</span>
            <span class="sub-level" :style="{ color: sub.color }">{{ sub.level }}</span>
          </div>
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: sub.progress + '%', background: sub.gradient }"
            ></div>
          </div>
          <span class="sub-hint">{{ sub.hint }}</span>
        </div>
      </div>
    </div>

    <!-- 心理状态 -->
    <div class="section">
      <div class="section-title">心理状态</div>
      <div class="mood-card" :class="moodClass">
        <span class="mood-emoji">{{ moodEmoji }}</span>
        <div class="mood-info">
          <span class="mood-text">{{ moodText }}</span>
          <span class="mood-advice">{{ moodAdvice }}</span>
        </div>
      </div>
    </div>

    <!-- 快捷操作 -->
    <div class="actions">
      <div class="action-btn" @click="goReport">
        <span>📊 学情周报</span>
      </div>
      <div class="action-btn" @click="goSettings">
        <span>⚙️ 设置</span>
      </div>
      <div class="action-btn" @click="clearData">
        <span>🗑️ 清除数据</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const chatStore = useChatStore()
const userStore = useUserStore()

// 学科统计（模拟数据）
const subjectStats = computed(() => [
  { id: 'math', name: '数学', icon: '📐', level: '良好', progress: 72, color: '#667eea', gradient: 'linear-gradient(90deg, #667eea, #764ba2)', hint: '导数模块有进步' },
  { id: 'physics', name: '物理', icon: '⚡', level: '待加强', progress: 45, color: '#f5576c', gradient: 'linear-gradient(90deg, #f093fb, #f5576c)', hint: '力学分析需多练' },
  { id: 'chemistry', name: '化学', icon: '🧪', level: '一般', progress: 58, color: '#fa709a', gradient: 'linear-gradient(90deg, #fa709a, #fee140)', hint: '有机推断是难点' },
  { id: 'chinese', name: '语文', icon: '📖', level: '优秀', progress: 85, color: '#4facfe', gradient: 'linear-gradient(90deg, #4facfe, #00f2fe)', hint: '作文审题很稳' },
  { id: 'english', name: '英语', icon: '🔤', level: '良好', progress: 70, color: '#43e97b', gradient: 'linear-gradient(90deg, #43e97b, #38f9d7)', hint: '完形填空在提升' }
])

// 心理状态映射
const stateMap: Record<string, { emoji: string; text: string; advice: string; cls: string }> = {
  stable: { emoji: '😊', text: '状态稳定', advice: '保持当前节奏，你做得很好！', cls: 'mood-good' },
  anxious: { emoji: '😰', text: '有些焦虑', advice: '深呼吸，把大目标拆成小步骤，一步一步来。', cls: 'mood-warn' },
  frustrated: { emoji: '😔', text: '感到挫败', advice: '挫折是成长的信号。休息一下，明天又是新的开始。', cls: 'mood-warn' },
  motivated: { emoji: '🔥', text: '动力满满', advice: '趁热打铁！今天可以挑战一道难题。', cls: 'mood-good' }
}

const currentMood = computed(() => stateMap[userStore.profile.psychologicalState] || stateMap.stable)
const moodEmoji = computed(() => currentMood.value.emoji)
const moodText = computed(() => currentMood.value.text)
const moodAdvice = computed(() => currentMood.value.advice)
const moodClass = computed(() => currentMood.value.cls)

function goSettings() { router.push('/settings') }
function goReport() { router.push('/report') }

function clearData() {
  if (confirm('确认清除？将清除所有对话记录和学情数据')) {
    chatStore.clearCurrentSession()
    alert('已清除')
  }
}
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  background: #F5F7FA;
  padding: 12px;
  padding-bottom: 80px;
}

.info-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 14px;
  background: linear-gradient(135deg, #4A90D9, #6BA3E0);
  border-radius: 10px;
  margin-bottom: 12px;

  .avatar-large {
    width: 60px; height: 60px;
    border-radius: 50%;
    background: rgba(255,255,255,0.25);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 8px;
    .avatar-text { color: white; font-size: 24px; font-weight: bold; }
  }
  .name { color: white; font-size: 18px; font-weight: bold; }
  .tags {
    display: flex; gap: 6px; margin-top: 6px;
    .tag {
      font-size: 11px; color: rgba(255,255,255,0.9);
      background: rgba(255,255,255,0.2); padding: 2px 8px; border-radius: 10px;
    }
  }
}

.section {
  background: white;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 10px;
  box-shadow: 0 1px 6px rgba(0,0,0,0.04);
}

.section-title { font-size: 15px; font-weight: bold; color: #333; margin-bottom: 10px; }

.stats-grid {
  display: flex; justify-content: space-around;
  .stat-box {
    text-align: center;
    .stat-num {
      font-size: 22px; font-weight: bold; display: block;
      &.primary { color: #4A90D9; }
      &.warning { color: #FAAD14; }
      &.success { color: #52C41A; }
      &.info { color: #999; }
    }
    .stat-label { font-size: 11px; color: #999; margin-top: 2px; display: block; }
  }
}

.subject-list {
  .subject-stat {
    padding: 8px 0;
    border-bottom: 1px solid #eee;
    &:last-child { border-bottom: none; }

    .sub-header {
      display: flex; align-items: center; margin-bottom: 5px;
      .sub-icon { font-size: 16px; margin-right: 5px; }
      .sub-name { font-size: 14px; flex: 1; }
      .sub-level { font-size: 12px; font-weight: 500; }
    }

    .progress-bar {
      height: 6px; background: #F0F0F0; border-radius: 3px; overflow: hidden;
      .progress-fill { height: 100%; border-radius: 3px; transition: width 0.3s; }
    }

    .sub-hint { font-size: 11px; color: #999; margin-top: 3px; display: block; }
  }
}

.mood-card {
  display: flex; align-items: center; padding: 14px; border-radius: 6px;
  &.mood-good { background: #F6FFED; border: 1px solid #B7EB8F; }
  &.mood-warn { background: #FFFBE6; border: 1px solid #FFE58F; }

  .mood-emoji { font-size: 28px; margin-right: 10px; }
  .mood-info {
    .mood-text { font-size: 15px; font-weight: bold; display: block; }
    .mood-advice { font-size: 12px; color: #666; margin-top: 3px; display: block; }
  }
}

.actions {
  display: flex; gap: 10px; margin-top: 12px;
  .action-btn {
    flex: 1; padding: 10px; background: white; border-radius: 6px;
    text-align: center; box-shadow: 0 1px 4px rgba(0,0,0,0.04); cursor: pointer;
    &:active { background: #f5f5f5; }
    span { font-size: 13px; color: #666; }
  }
}
</style>
