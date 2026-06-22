/**
 * 全局错误处理工具
 *
 * 统一错误分类、日志记录、用户友好提示
 */

export enum ErrorCategory {
  NETWORK = 'NETWORK',         // 网络错误
  AI_SERVICE = 'AI_SERVICE',   // AI 服务错误
  OCR = 'OCR',                 // OCR 识别错误
  PDF = 'PDF',                 // PDF 解析错误
  RAG = 'RAG',                 // 知识库检索错误
  STORAGE = 'STORAGE',         // 存储错误
  PERMISSION = 'PERMISSION',   // 权限错误
  UNKNOWN = 'UNKNOWN'          // 未知错误
}

export interface AppError {
  category: ErrorCategory
  message: string
  userMessage: string        // 用户友好的提示
  originalError?: any       // 原始错误
  timestamp: number
  recoverable: boolean      // 是否可恢复
}

/** 创建应用错误 */
export function createAppError(
  category: ErrorCategory,
  message: string,
  originalError?: any
): AppError {
  const userMessages: Record<ErrorCategory, string> = {
    [ErrorCategory.NETWORK]: '网络连接异常，请检查网络后重试',
    [ErrorCategory.AI_SERVICE]: 'AI 服务暂时不可用，请稍后再试',
    [ErrorCategory.OCR]: '图片识别失败，请尝试重新拍摄或选择更清晰的图片',
    [ErrorCategory.PDF]: 'PDF 文件解析失败，请确认文件格式正确',
    [ErrorCategory.RAG]: '知识库检索异常，已切换到基础模式',
    [ErrorCategory.STORAGE]: '本地存储空间不足或数据损坏',
    [ErrorCategory.PERMISSION]: '需要相关权限才能完成此操作',
    [ErrorCategory.UNKNOWN]: '发生了未知错误，请稍后重试'
  }

  return {
    category,
    message,
    userMessage: userMessages[category],
    originalError,
    timestamp: Date.now(),
    recoverable: category !== ErrorCategory.PERMISSION && category !== ErrorCategory.STORAGE
  }
}

/** 错误日志（控制台 + 可扩展为远程上报） */
export function logError(error: AppError): void {
  const prefix = `[${error.category}]`
  console.error(`${prefix} ${error.message}`, error.originalError || '')

  // 可选：将严重错误存入 localStorage 用于后续分析
  try {
    const logs = JSON.parse(localStorage.getItem('edustar_error_logs') || '[]')
    logs.push({
      category: error.category,
      message: error.message,
      timestamp: error.timestamp
    })
    // 只保留最近 50 条
    if (logs.length > 50) logs.splice(0, logs.length - 50)
    localStorage.setItem('edustar_error_logs', JSON.stringify(logs))
  } catch { /* ignore */ }
}

/** 安全执行（捕获并转换错误） */
export async function safeExecute<T>(
  fn: () => Promise<T>,
  category: ErrorCategory,
  fallback?: T
): Promise<T | undefined> {
  try {
    return await fn()
  } catch (err: any) {
    const appErr = createAppError(category, err?.message || String(err), err)
    logError(appErr)
    return fallback
  }
}
