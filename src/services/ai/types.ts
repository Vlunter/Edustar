/**
 * AI 对话类型定义
 * 支持多模型统一接口
 */

/** 消息角色 */
export type MessageRole = 'system' | 'user' | 'assistant'

/** RAG 来源引用 */
export interface SourceRef {
  id: string
  title: string          // 如 "人教A版数学选择性必修二 P12"
  shortRef: string       // 简短引用，如 "数学P12"
  fullRef: string        // 完整引用
  excerpt: string        // 摘录原文片段
  relevance: number      // 相关度 0-1
}

/** 单条消息 */
export interface Message {
  id: string
  role: MessageRole
  content: string
  loading?: boolean
  sources?: SourceRef[]
  timestamp: number
}

/** AI 模型配置 */
export interface ModelConfig {
  /** 模型标识 */
  id: string
  /** 显示名称 */
  name: string
  /** API 端点 URL */
  endpoint: string
  /** API Key */
  apiKey: string
  /** 模型名称（传给API的model参数） */
  model: string
  /** 最大上下文长度 */
  maxTokens: number
  /** 温度参数，默认0.7 */
  temperature?: number
  /** 是否支持流式输出 */
  supportsStreaming?: boolean
}

/** 流式回调 */
export interface StreamCallbacks {
  onChunk: (chunk: string) => void
  onSource?: (source: SourceRef) => void
  onComplete: (fullContent: string) => void
  onError: (error: Error) => void
}

/** Prompt 构建参数 */
export interface PromptBuildOptions {
  subjectId: string
  studentProfile: StudentProfile
  history: Message[]
  ragContext?: string
}

/** 学生画像 */
export interface StudentProfile {
  name: string
  grade: string           // 高一/高二/高三/复读
  targetScore?: number    // 目标分数
  weakSubjects: string[]  // 弱势学科
  strongSubjects: string[] // 强势学科
  psychologicalState: 'stable' | 'anxious' | 'frustrated' | 'motivated'
  learningStyle: 'visual' | 'auditory' | 'kinesthetic'
}
