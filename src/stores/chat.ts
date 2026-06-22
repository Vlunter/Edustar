/**
 * 聊天状态管理
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Message } from '@/services/ai/types'

/** 会话数据结构 */
export interface Session {
  id: string
  subjectId: string
  subjectName: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}

export const useChatStore = defineStore('chat', () => {
  // 所有会话
  const sessions = ref<Session[]>([])
  // 当前会话ID
  const currentSessionId = ref<string>('')
  // 今日对话次数
  const todayCount = ref(0)
  // 总错题数
  const totalErrors = ref(0)
  // 学习时长（分钟）
  const studyMinutes = ref(0)

  // 当前会话
  const currentSession = computed(() =>
    sessions.value.find(s => s.id === currentSessionId.value)
  )

  /** 初始化新会话 */
  function initSession(subjectId: string, subjectName?: string) {
    const id = `${subjectId}-${Date.now()}`
    const nameMap: Record<string, string> = {
      science: '理科导师',
      'liberal-arts': '文科导师',
      chinese: '语文导师',
      english: '英语导师',
      'general-tech': '通技导师'
    }

    const session: Session = {
      id,
      subjectId,
      subjectName: subjectName || nameMap[subjectId] || 'AI导师',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    sessions.value.push(session)
    currentSessionId.value = id

    // 持久化
    saveToStorage()
  }

  /** 添加消息 */
  function addMessage(msg: Message) {
    const session = sessions.value.find(s => s.id === currentSessionId.value)
    if (session) {
      session.messages.push(msg)
      session.updatedAt = Date.now()
      saveToStorage()
    }
  }

  /** 更新消息（用于流式更新） */
  function updateMessage(msgId: string, updates: Partial<Message>) {
    const session = sessions.value.find(s => s.id === currentSessionId.value)
    if (session) {
      const msg = session.messages.find(m => m.id === msgId)
      if (msg) {
        Object.assign(msg, updates)
        session.updatedAt = Date.now()
        saveToStorage()
      }
    }
  }

  /** 记录交互（用于统计） */
  function recordInteraction() {
    todayCount.value++
    studyMinutes.value += Math.floor(Math.random() * 5) + 2 // 模拟学习时长
  }

  /** 记录错题 */
  function recordError() {
    totalErrors.value++
  }

  /** 清空当前会话 */
  function clearCurrentSession() {
    const session = sessions.value.find(s => s.id === currentSessionId.value)
    if (session) {
      session.messages = []
      session.updatedAt = Date.now()
      saveToStorage()
    }
  }

  /** 删除会话 */
  function removeSession(sessionId: string) {
    sessions.value = sessions.value.filter(s => s.id !== sessionId)
    if (currentSessionId.value === sessionId) {
      currentSessionId.value = ''
    }
    saveToStorage()
  }

  // 本地持久化（localStorage）
  function saveToStorage() {
    try {
      localStorage.setItem('edustar_sessions', JSON.stringify(sessions.value))
      localStorage.setItem('edustar_today_count', String(todayCount.value))
      localStorage.setItem('edustar_total_errors', String(totalErrors.value))
      localStorage.setItem('edustar_study_minutes', String(studyMinutes.value))
    } catch { /* 静默失败 */ }
  }

  function loadFromStorage() {
    try {
      const data = localStorage.getItem('edustar_sessions')
      if (data) sessions.value = JSON.parse(data)
      todayCount.value = parseInt(localStorage.getItem('edustar_today_count') || '0')
      totalErrors.value = parseInt(localStorage.getItem('edustar_total_errors') || '0')
      studyMinutes.value = parseInt(localStorage.getItem('edustar_study_minutes') || '0')
    } catch { /* 首次使用 */ }
  }

  // 初始化时加载
  loadFromStorage()

  return {
    sessions,
    currentSessionId,
    currentSession,
    todayCount,
    totalErrors,
    studyMinutes,
    initSession,
    addMessage,
    updateMessage,
    recordInteraction,
    recordError,
    clearCurrentSession,
    removeSession
  }
})
