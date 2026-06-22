<template>
  <div class="report-page">
    <!-- 报告头部 -->
    <div class="report-header">
      <div class="header-bg">
        <span class="header-icon">📊</span>
        <span class="header-title">学情周报</span>
        <span class="header-period">{{ report.period.start }} ~ {{ report.period.end }}</span>
      </div>
      <div class="score-ring">
        <svg viewBox="0 0 120 120" class="ring-svg">
          <circle cx="60" cy="60" r="52" fill="none" stroke="#E8E8E8" stroke-width="8"/>
          <circle
            cx="60" cy="60" r="52" fill="none"
            :stroke="scoreColor"
            stroke-width="8"
            stroke-linecap="round"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="circumference - (circumference * report.overallScore / 100)"
            transform="rotate(-90 60 60)"
            class="progress-circle"
          />
          <text x="60" y="55" text-anchor="middle" class="score-num">{{ report.overallScore }}</text>
          <text x="60" y="72" text-anchor="middle" class="score-label">综合分</text>
        </svg>
      </div>
    </div>

    <!-- 学习概览卡片 -->
    <div class="section">
      <div class="section-title">学习概览</div>
      <div class="overview-grid">
        <div class="overview-item">
          <span class="ov-num primary">{{ report.overview.totalSessions }}</span>
          <span class="ov-label">会话次数</span>
        </div>
        <div class="overview-item">
          <span class="ov-num warning">{{ report.overview.totalErrors }}</span>
          <span class="ov-label">错题记录</span>
        </div>
        <div class="overview-item">
          <span class="ov-num success">{{ report.overview.studyMinutes }}min</span>
          <span class="ov-label">学习时长</span>
        </div>
        <div class="overview-item">
          <span class="ov-num info">{{ report.overview.activeDays }}天</span>
          <span class="ov-label">活跃天数</span>
        </div>
      </div>
    </div>

    <!-- 各科分析 -->
    <div class="section">
      <div class="section-title">各科分析</div>
      <div class="subject-list">
        <div v-for="sub in report.subjects" :key="sub.subjectId" class="subject-item">
          <div class="sub-left">
            <span class="sub-icon">{{ sub.icon }}</span>
            <div class="sub-info">
              <span class="sub-name">{{ sub.subjectName }}</span>
              <span class="sub-meta">{{ sub.sessionCount }}次会话 · {{ sub.errorCount }}道错题</span>
            </div>
          </div>
          <div class="sub-right">
            <span class="mastery-badge" :class="sub.masteryLevel">
              {{ masteryLabel[sub.masteryLevel] }}
            </span>
            <span class="trend-icon" :class="sub.progressTrend">
              {{ sub.progressTrend === 'up' ? '↑' : '→' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 薄弱点 -->
    <div class="section" v-if="report.weakPoints.length">
      <div class="section-title">重点薄弱点</div>
      <div class="weak-list">
        <div
          v-for="(wp, i) in report.weakPoints"
          :key="i"
          class="weak-item"
          :class="wp.severity"
        >
          <div class="weak-header">
            <span class="weak-severity">
              {{ wp.severity === 'high' ? '🔴' : wp.severity === 'medium' ? '🟡' : '🟢' }}
            </span>
            <span class="weak-name">{{ wp.knowledgePoint }}</span>
            <span class="weak-subject">{{ wp.subject }}</span>
          </div>
          <div class="weak-action">💡 {{ wp.suggestedAction }}</div>
        </div>
      </div>
    </div>

    <!-- 心理状态 -->
    <div class="section">
      <div class="section-title">心理状态评估</div>
      <div class="psych-card" :class="'psych-' + report.psychologicalAssessment.currentState">
        <div class="psych-emoji">{{ psychEmojiMap[report.psychologicalAssessment.currentState] }}</div>
        <div class="psych-info">
          <span class="psych-state">{{ psychStateMap[report.psychologicalAssessment.currentState] }}</span>
          <span class="psych-score">{{ report.psychologicalAssessment.score }}/100</span>
          <span class="psych-desc">{{ report.psychologicalAssessment.description }}</span>
        </div>
      </div>
      <div class="warning-tags" v-if="report.psychologicalAssessment.warningFlags.length">
        <span class="warning-label">⚠️ 观察信号：</span>
        <span
          v-for="(flag, i) in report.psychologicalAssessment.warningFlags"
          :key="i"
          class="warning-tag"
        >{{ flag }}</span>
      </div>
    </div>

    <!-- 家长建议 -->
    <div class="section">
      <div class="section-title">给家长的建议</div>
      <div class="advice-list">
        <div
          v-for="(adv, i) in report.parentAdvice"
          :key="i"
          class="advice-item"
        >
          <div class="advice-header">
            <span class="advice-priority" :class="adv.priority">
              {{ adv.priority === 'high' ? '重要' : adv.priority === 'medium' ? '建议' : '可选' }}
            </span>
            <span class="advice-category">{{ categoryMap[adv.category] }}</span>
          </div>
          <div class="advice-title">{{ adv.title }}</div>
          <div class="advice-content">{{ adv.content }}</div>
        </div>
      </div>
    </div>

    <!-- 操作栏 -->
    <div class="report-actions">
      <button class="action-btn share-btn" @click="shareReport">📤 分享报告</button>
      <button class="action-btn export-btn" @click="exportReport">📄 导出文本</button>
      <button class="action-btn refresh-btn" @click="refreshReport">🔄 刷新数据</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { reportGenerator, type WeeklyReport } from '@/services/report/weekly-report'

const report = ref<WeeklyReport>(generateMockReport())

const circumference = 2 * Math.PI * 52

const scoreColor = computed(() => {
  const s = report.value.overallScore
  if (s >= 80) return '#52C41A'
  if (s >= 60) return '#FAAD14'
  return '#FF4D4F'
})

const masteryLabel: Record<string, string> = {
  excellent: '优秀', good: '良好', average: '一般', weak: '待加强'
}

const psychEmojiMap: Record<string, string> = {
  stable: '😊', anxious: '😰', frustrated: '😔',
  motivated: '🔥', burnout: '😫'
}

const psychStateMap: Record<string, string> = {
  stable: '状态稳定', anxious: '有些焦虑', frustrated: '感到挫败',
  motivated: '动力满满', burnout: '需要休息'
}

const categoryMap: Record<string, string> = {
  academic: '学业指导', psychological: '心理关怀',
  habit: '习惯培养', communication: '亲子沟通'
}

/** 生成/刷新报告 */
function refreshReport() {
  report.value = generateMockReport()
}

/** 生成模拟报告（使用真实生成器） */
function generateMockReport(): WeeklyReport {
  return reportGenerator.generate()
}

/** 分享报告 */
function shareReport() {
  const text = reportGenerator.exportAsText(report.value)
  if (navigator.share) {
    navigator.share({
      title: '启智·星图 学情周报',
      text: text.substring(0, 500) + '...'
    }).catch(() => {})
  } else {
    // 复制到剪贴板
    navigator.clipboard.writeText(text).then(() => {
      alert('报告已复制到剪贴板，可以粘贴分享')
    }).catch(() => {
      alert('您的浏览器不支持分享功能')
    })
  }
}

/** 导出为文本 */
function exportReport() {
  const text = reportGenerator.exportAsText(report.value)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `学情周报_${report.value.period.start}_${report.value.period.end}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

onMounted(() => {
  refreshReport()
})
</script>

<style lang="scss" scoped>
.report-page {
  min-height: 100vh;
  background: #F5F7FA;
  padding: 12px;
  padding-bottom: 70px;
}

/* 报告头部 */
.report-header {
  position: relative;
  margin-bottom: 14px;

  .header-bg {
    background: linear-gradient(135deg, #4A90D9, #764ba2);
    border-radius: 10px;
    padding: 24px 16px;
    text-align: center;
    color: white;

    .header-icon { font-size: 32px; display: block; margin-bottom: 4px; }
    .header-title { font-size: 20px; font-weight: bold; display: block; }
    .header-period { font-size: 12px; opacity: 0.85; margin-top: 3px; display: block; }
  }

  .score-ring {
    position: absolute;
    right: 16px;
    top: -10px;
    width: 80px;
    height: 80px;

    .ring-svg { width: 100%; height: 100%; }
    .progress-circle {
      transition: stroke-dashoffset 0.8s ease;
    }
    .score-num {
      font-size: 22px;
      font-weight: bold;
      fill: #333;
    }
    .score-label {
      font-size: 10px;
      fill: #999;
    }
  }
}

.section {
  background: white;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 10px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);
}

.section-title {
  font-size: 15px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
  padding-left: 8px;
  border-left: 3px solid #4A90D9;
}

/* 概览网格 */
.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;

  .overview-item {
    text-align: center;
    padding: 8px 4px;
    background: #FAFAFA;
    border-radius: 6px;

    .ov-num {
      font-size: 18px;
      font-weight: bold;
      display: block;
      &.primary { color: #4A90D9; }
      &.warning { color: #FAAD14; }
      &.success { color: #52C41A; }
      &.info { color: #999; }
    }
    .ov-label { font-size: 10px; color: #999; margin-top: 2px; display: block; }
  }
}

/* 学科列表 */
.subject-list {
  .subject-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #eee;
    &:last-child { border-bottom: none; }

    .sub-left { display: flex; align-items: center; gap: 8px; }
    .sub-icon { font-size: 22px; }
    .sub-info {
      .sub-name { font-size: 14px; font-weight: 500; display: block; }
      .sub-meta { font-size: 11px; color: #999; display: block; margin-top: 1px; }
    }
    .sub-right {
      display: flex; align-items: center; gap: 4px;
      .mastery-badge {
        font-size: 11px; padding: 2px 8px; border-radius: 8px;
        &.excellent { background: #F6FFED; color: #52C41A; }
        &.good { background: #E6F7FF; color: #1890FF; }
        &.average { background: #FFFBE6; color: #FAAD14; }
        &.weak { background: #FFF2F0; color: #FF4D4F; }
      }
      .trend-icon {
        font-size: 16px; font-weight: bold;
        &.up { color: #52C41A; }
        &.stable { color: #999; }
        &.down { color: #FF4D4F; }
      }
    }
  }
}

/* 薄弱点 */
.weak-list {
  .weak-item {
    padding: 10px;
    border-radius: 6px;
    margin-bottom: 8px;
    border-left: 3px solid;

    &.high { background: #FFF2F0; border-color: #FF4D4F; }
    &.medium { background: #FFFBE6; border-color: #FAAD14; }
    &.low { background: #F6FFED; border-color: #52C41A; }

    .weak-header {
      display: flex; align-items: center; gap: 6px;
      margin-bottom: 4px;
      .weak-severity { font-size: 14px; }
      .weak-name { font-size: 14px; font-weight: 500; flex: 1; }
      .weak-subject { font-size: 11px; color: #999; }
    }
    .weak-action { font-size: 12px; color: #666; }
  }
}

/* 心理状态 */
.psych-card {
  display: flex; align-items: center; gap: 12px;
  padding: 14px; border-radius: 8px;

  &.psych-stable { background: #F6FFED; }
  &.psych-anxious, &.psych-frustrated { background: #FFFBE6; }
  &.psych-motivated { background: #E6F7FF; }
  &.psych-burnout { background: #FFF2F0; }

  .psych-emoji { font-size: 36px; }
  .psych-info {
    .psych-state { font-size: 16px; font-weight: bold; display: block; }
    .psych-score { font-size: 13px; color: #666; display: block; margin-top: 2px; }
    .psych-desc { font-size: 12px; color: #888; margin-top: 3px; display: block; }
  }
}

.warning-tags {
  margin-top: 8px; display: flex; flex-wrap: wrap; gap: 4px;
  .warning-label { font-size: 12px; color: #FAAD14; }
  .warning-tag {
    font-size: 11px; color: #FF4D4F;
    background: #FFF2F0; padding: 2px 8px; border-radius: 8px;
  }
}

/* 家长建议 */
.advice-list {
  .advice-item {
    padding: 10px 0;
    border-bottom: 1px dashed #eee;
    &:last-child { border-bottom: none; }

    .advice-header {
      display: flex; gap: 6px; margin-bottom: 4px;
      .advice-priority {
        font-size: 10px; padding: 1px 6px; border-radius: 6px;
        &.high { background: #FF4D4F; color: white; }
        &.medium { background: #FAAD14; color: white; }
        &.low { background: #ccc; color: white; }
      }
      .advice-category { font-size: 11px; color: #999; }
    }
    .advice-title { font-size: 14px; font-weight: 500; display: block; }
    .advice-content { font-size: 12px; color: #666; line-height: 1.6; margin-top: 4px; white-space: pre-line; }
  }
}

/* 操作栏 */
.report-actions {
  display: flex; gap: 8px; margin-top: 12px;
  .action-btn {
    flex: 1; height: 38px;
    border: none; border-radius: 19px;
    font-size: 13px; cursor: pointer;
    &.share-btn { background: #4A90D9; color: white; }
    &.export-btn { background: white; color: #4A90D9; border: 1px solid #4A90D9; }
    &.refresh-btn { background: white; color: #666; border: 1px solid #ddd; }
    &:active { opacity: 0.85; }
  }
}
</style>
