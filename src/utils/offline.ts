/**
 * 离线模式支持
 *
 * 检测网络状态，自动切换在线/离线模式
 * 离线时：
 * - RAG 使用本地缓存数据
 * - AI 对话使用缓存回复或提示
 * - OCR 使用已下载的 Tesseract 语言包
 */

export type OnlineStatus = 'online' | 'offline' | 'unknown'

class OfflineManager {
  private status: OnlineStatus = 'unknown'
  private listeners: Array<(status: OnlineStatus) => void> = []
  private checkTimer: ReturnType<typeof setInterval> | null = null

  /** 初始化离线检测 */
  init(): void {
    // 初始检测
    this.updateStatus(navigator.onLine ? 'online' : 'offline')

    // 监听浏览器事件
    window.addEventListener('online', () => this.updateStatus('online'))
    window.addEventListener('offline', () => this.updateStatus('offline'))

    // 定期检测（每 30 秒）
    this.checkTimer = setInterval(() => {
      this.updateStatus(navigator.onLine ? 'online' : 'offline')
    }, 30000)

    console.log('[Offline] 离线管理器已初始化')
  }

  private updateStatus(status: OnlineStatus): void {
    if (this.status === status) return
    this.status = status
    console.log(`[Offline] 状态变更 → ${status}`)

    for (const listener of this.listeners) {
      try { listener(status) } catch { /* ignore */ }
    }
  }

  /** 获取当前状态 */
  getStatus(): OnlineStatus {
    return navigator.onLine ? 'online' : 'offline'
  }

  /** 是否在线 */
  isOnline(): boolean {
    return navigator.onLine
  }

  /** 监听状态变化 */
  onStatusChange(listener: (status: OnlineStatus) => void): () => void {
    this.listeners.push(listener)
    return () => {
      const idx = this.listeners.indexOf(listener)
      if (idx >= 0) this.listeners.splice(idx, 1)
    }
  }

  /** 销毁 */
  destroy(): void {
    if (this.checkTimer) clearInterval(this.checkTimer)
    this.listeners = []
  }
}

export const offlineManager = new OfflineManager()
