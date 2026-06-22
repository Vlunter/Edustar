/**
 * 多模型 AI 客户端
 * 统一接口支持 DeepSeek / Qwen / GPT / Claude / Ollama
 */

import type { ModelConfig, StreamCallbacks, Message, SourceRef } from './types'

/** 预置模型配置模板 */
export const MODEL_TEMPLATES: Record<string, Omit<ModelConfig, 'apiKey' | 'endpoint'>> = {
  'deepseek-chat': {
    id: 'deepseek-chat',
    name: 'DeepSeek-V3',
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    maxTokens: 64000,
    temperature: 0.7,
    supportsStreaming: true
  },
  'qwen-max': {
    id: 'qwen-max',
    name: 'Qwen-Max',
    endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    model: 'qwen-max',
    maxTokens: 32000,
    temperature: 0.7,
    supportsStreaming: true
  },
  'gpt-4o': {
    id: 'gpt-4o',
    name: 'GPT-4o',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
    maxTokens: 128000,
    temperature: 0.7,
    supportsStreaming: true
  },
  'claude-sonnet': {
    id: 'claude-sonnet',
    name: 'Claude-Sonnet-4',
    endpoint: 'https://api.anthropic.com/v1/messages', // 注意：Anthropic格式不同
    model: 'claude-sonnet-4-20250514',
    maxTokens: 200000,
    temperature: 0.7,
    supportsStreaming: true
  },
  'ollama-local': {
    id: 'ollama-local',
    name: 'Ollama (本地)',
    endpoint: 'http://localhost:11434/api/chat',
    model: 'qwen2.5:72b',
    maxTokens: 32000,
    temperature: 0.7,
    supportsStreaming: true
  }
}

class AIClient {
  private config: ModelConfig | null = null

  /** 设置当前使用的模型配置 */
  setConfig(config: ModelConfig) {
    this.config = config
  }

  /** 获取当前配置 */
  getConfig(): ModelConfig | null {
    return this.config
  }

  /**
   * 流式对话 - 核心方法
   * @param systemPrompt 系统提示词
   * @param messages 历史消息 + 当前用户消息
   * @param callbacks 流式回调
   */
  async chatStream(
    systemPrompt: string,
    messages: Message[],
    callbacks: StreamCallbacks
  ): Promise<void> {
    if (!this.config) {
      callbacks.onError(new Error('未配置AI模型，请先在设置中配置'))
      return
    }

    const { endpoint, apiKey, model, temperature = 0.7 } = this.config

    // 构建请求体
    const body: Record<string, any> = {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role, content: m.content }))
      ],
      temperature,
      stream: true
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {})
        },
        body: JSON.stringify(body)
      })

      if (!response.ok) {
        throw new Error(`AI服务错误: ${response.status} ${response.statusText}`)
      }

      // 处理 SSE 流
      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('无法读取响应流')
      }

      const decoder = new TextDecoder()
      let buffer = ''
      let fullContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // 保留未完成的行

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || trimmed === 'data: [DONE]') continue

          if (trimmed.startsWith('data: ')) {
            try {
              const data = JSON.parse(trimmed.slice(6))
              const delta = data.choices?.[0]?.delta?.content || ''
              if (delta) {
                fullContent += delta
                callbacks.onChunk(delta)
              }
            } catch {
              // 忽略解析错误
            }
          }
        }
      }

      callbacks.onComplete(fullContent)

    } catch (error: any) {
      callbacks.onError(error instanceof Error ? error : new Error(String(error)))
    }
  }

  /**
   * 非流式对话（用于简单场景）
   */
  async chat(
    systemPrompt: string,
    messages: Message[]
  ): Promise<{ content: string; sources?: SourceRef[] }> {
    return new Promise((resolve, reject) => {
      let fullContent = ''
      this.chatStream(systemPrompt, messages, {
        onChunk(chunk) { fullContent += chunk },
        onComplete(content) { resolve({ content }) },
        onError(err) { reject(err) }
      })
    })
  }

  /** 测试连接 */
  async testConnection(): Promise<boolean> {
    if (!this.config) return false
    try {
      await this.chat('回复"OK"', [])
      return true
    } catch {
      return false
    }
  }
}

// 导出单例
export const aiClient = new AIClient()
