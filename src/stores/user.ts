/**
 * 用户/学情状态管理
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { StudentProfile } from '@/services/ai/types'

const DEFAULT_PROFILE: StudentProfile = {
  name: '同学',
  grade: '高三',
  targetScore: 550,
  weakSubjects: [],
  strongSubjects: [],
  psychologicalState: 'stable',
  learningStyle: 'visual'
}

export const useUserStore = defineStore('user', () => {
  // 学生基本信息
  const nickname = ref('启智学子')
  const profile = ref<StudentProfile>({ ...DEFAULT_PROFILE })

  // AI模型配置
  const modelProvider = ref('deepseek-chat')
  const apiKey = ref('')
  const apiEndpoint = ref('')
  const customModel = ref('')

  /** 更新学生画像 */
  function updateProfile(updates: Partial<StudentProfile>) {
    Object.assign(profile.value, updates)
    saveToStorage()
  }

  /** 更新 AI 配置 */
  function updateAIConfig(config: {
    provider?: string
    apiKey?: string
    endpoint?: string
    model?: string
  }) {
    if (config.provider !== undefined) modelProvider.value = config.provider
    if (config.apiKey !== undefined) apiKey.value = config.apiKey
    if (config.endpoint !== undefined) apiEndpoint.value = config.endpoint
    if (config.model !== undefined) customModel.value = config.model
    saveToStorage()
  }

  /** 重置为默认 */
  function resetProfile() {
    profile.value = { ...DEFAULT_PROFILE }
    nickname.value = '启智学子'
    saveToStorage()
  }

  function saveToStorage() {
    try {
      localStorage.setItem('edustar_user_profile', JSON.stringify(profile.value))
      localStorage.setItem('edustar_nickname', nickname.value)
      localStorage.setItem('edustar_ai_provider', modelProvider.value)
      localStorage.setItem('edustar_api_key', apiKey.value)
      localStorage.setItem('edustar_api_endpoint', apiEndpoint.value)
      localStorage.setItem('edustar_custom_model', customModel.value)
    } catch { /* 静默失败 */ }
  }

  function loadFromStorage() {
    try {
      const p = localStorage.getItem('edustar_user_profile')
      if (p) profile.value = JSON.parse(p)
      nickname.value = localStorage.getItem('edustar_nickname') || '启智学子'
      modelProvider.value = localStorage.getItem('edustar_ai_provider') || 'deepseek-chat'
      apiKey.value = localStorage.getItem('edustar_api_key') || ''
      apiEndpoint.value = localStorage.getItem('edustar_api_endpoint') || ''
      customModel.value = localStorage.getItem('edustar_custom_model') || ''
    } catch { /* 首次使用 */ }
  }

  loadFromStorage()

  return {
    nickname,
    profile,
    modelProvider,
    apiKey,
    apiEndpoint,
    customModel,
    updateProfile,
    updateAIConfig,
    resetProfile
  }
})
