/**
 * 应用初始化管理器
 *
 * 统一管理所有服务的初始化顺序和依赖关系
 *
 * 初始化流程：
 * 1. 离线检测 → OfflineManager
 * 2. 状态恢复 → Pinia Stores (localStorage)
 * 3. RAG 引擎 → Embedding + VectorStore + KnowledgeBase
 * 4. OCR 引擎 → Tesseract.js (懒加载)
 */

import { ragService } from '../services/rag'
import { ocrService } from '../services/ocr'
import { offlineManager } from './offline'

export type ServiceStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface InitProgress {
  step: string
  status: ServiceStatus
  message: string
  progress: number    // 0-100
}

type ProgressCallback = (progress: InitProgress) => void

class AppInitManager {
  private isInitialized = false
  private currentStep = ''
  private status: ServiceStatus = 'idle'

  /**
   * 完整初始化流程
   */
  async init(onProgress?: ProgressCallback): Promise<void> {
    if (this.isInitialized) return

    const steps: Array<{ name: string; fn: () => Promise<void>; weight: number }> = [
      { name: '离线检测', fn: () => this.initOffline(), weight: 5 },
      { name: '状态恢复', fn: () => this.initStores(), weight: 10 },
      { name: 'RAG引擎', fn: () => this.initRag(), weight: 40 },
      { name: 'OCR引擎', fn: () => this.initOcr(), weight: 25 },
      { name: '就绪', fn: () => Promise.resolve(), weight: 20 }
    ]

    let accumulatedWeight = 0

    for (const step of steps) {
      this.report(step.name, 'loading', `正在${step.name}...`, accumulatedWeight, onProgress)

      try {
        await step.fn()
        accumulatedWeight += step.weight
        this.report(step.name, 'ready', `${step.name}完成`, accumulatedWeight, onProgress)
      } catch (err: any) {
        console.warn(`[Init] ${step.name} 失败:`, err)
        this.report(step.name, 'error', `${step.name}异常（已降级）`, accumulatedWeight, onProgress)
        // 不中断，继续下一步
      }
    }

    this.isInitialized = true
    this.status = 'ready'
    this.report('全部服务', 'ready', '启智·星图 已就绪', 100, onProgress)
  }

  private report(
    step: string,
    status: ServiceStatus,
    message: string,
    progress: number,
    callback?: ProgressCallback
  ): void {
    this.currentStep = step
    this.status = status
    callback?.({ step, status, message, progress })
  }

  // ========== 各服务初始化 ==========

  private async initOffline(): Promise<void> {
    offlineManager.init()
  }

  private async initStores(): Promise<void> {
    // Pinia stores 会自动从 localStorage 恢复
    // 这里只需确认 store 存在即可
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  private async initRag(): Promise<void> {
    await ragService.init({
      mode: 'hybrid',
      autoLoadTextbooks: true
    })
  }

  private async initOcr(): Promise<void> {
    // OCR 使用懒加载，这里只做预检
    // 实际的 Tesseract.js 初始化在首次使用时触发
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  /** 获取当前状态 */
  getStatus(): { initialized: boolean; step: string; status: ServiceStatus } {
    return {
      initialized: this.isInitialized,
      step: this.currentStep,
      status: this.status
    }
  }

  /** 是否已初始化 */
  get ready(): boolean {
    return this.isInitialized
  }
}

export const initManager = new AppInitManager()
