/**
 * 原生能力桥接服务
 *
 * 将 Capacitor 原生插件封装为统一的异步接口
 * 在 Web 端自动降级为浏览器 API 兜底
 *
 * 功能：
 * - Camera: 相机拍照 / 相册选择（OCR 拍题）
 * - Filesystem: 文件选择 / 读取（PDF 教材导入）
 * - StatusBar: 状态栏样式控制
 * - SplashScreen: 启动屏管理
 * - Share: 分享功能
 * - Network: 网络状态检测
 * - Haptics: 触觉反馈
 */

import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { StatusBar, Style as StatusBarStyle } from '@capacitor/status-bar'
import { SplashScreen } from '@capacitor/splash-screen'
import { Share } from '@capacitor/share'
import { Network } from '@capacitor/network'
import { Haptics, ImpactStyle } from '@capacitor/haptics'

/** 检测是否在原生容器中运行 */
export async function isNativePlatform(): Promise<boolean> {
  try {
    const { Capacitor } = await import('@capacitor/core')
    return Capacitor.isNativePlatform()
  } catch {
    return false
  }
}

// ========== 相机服务（OCR 拍题）==========

export interface PhotoResult {
  base64Data: string      // Base64 编码的图片数据
  format: string          // 'jpeg' | 'png' | 'webp'
  path?: string           // 原生文件路径（仅原生平台）
  isFromNative: boolean   // 是否来自原生相机
}

/**
 * 拍照或从相册选择图片
 * @param source 'camera' | 'photos' | 'prompt'（让用户选择）
 */
export async function takePhoto(source: 'camera' | 'photos' | 'prompt' = 'prompt'): Promise<PhotoResult> {
  const native = await isNativePlatform()

  if (native) {
    // 原生相机
    const sourceMap = {
      camera: CameraSource.Camera,
      photos: CameraSource.Photos,
      prompt: CameraSource.Prompt
    }

    const result = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Base64,
      source: sourceMap[source],
      correctOrientation: true,
      saveToGallery: false
    })

    return {
      base64Data: result.base64String || '',
      format: result.format || 'jpeg',
      path: result.path,
      isFromNative: true
    }
  }

  // Web 降级：使用 HTML input
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'

    if (source === 'camera') {
      input.capture = 'environment'
    }

    input.style.display = 'none'

    input.onchange = async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) {
        reject(new Error('未选择图片'))
        document.body.removeChild(input)
        return
      }

      try {
        const reader = new FileReader()
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1] || ''
          resolve({
            base64Data: base64,
            format: file.type.split('/')[1] || 'jpeg',
            isFromNative: false
          })
          document.body.removeChild(input)
        }
        reader.onerror = () => {
          reject(new Error('读取图片失败'))
          document.body.removeChild(input)
        }
        reader.readAsDataURL(file)
      } catch (err) {
        reject(err)
        document.body.removeChild(input)
      }
    }

    input.oncancel = () => {
      reject(new Error('用户取消选择'))
      document.body.removeChild(input)
    }

    document.body.appendChild(input)
    input.click()
  })
}

// ========== 文件系统服务（PDF 导入）==========

export interface FileResult {
  data: string             // 文件内容 (base64 或 text)
  name: string             // 文件名
  size: number             // 字节大小
  mimeType: string         // MIME 类型
  path?: string            // 原生路径
}

/**
 * 选择并读取 PDF 文件
 */
export async function pickPdfFile(): Promise<FileResult> {
  const native = await isNativePlatform()

  if (native) {
    // 原生文件选择器
    // 注意：Capacitor Filesystem 不直接支持文件选择器
    // 使用自定义方案或降级到 Web 方式
    console.warn('[Native] PDF 选择使用 Web 方式')
  }

  // Web 文件选择
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.pdf,application/pdf'
    input.style.display = 'none'

    input.onchange = async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) {
        reject(new Error('未选择文件'))
        document.body.removeChild(input)
        return
      }

      try {
        const reader = new FileReader()
        reader.onload = () => {
          const arrayBuffer = reader.result as ArrayBuffer
          // 转为 base64
          const bytes = new Uint8Array(arrayBuffer)
          let binary = ''
          for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i])
          }
          const base64 = window.btoa(binary)

          resolve({
            data: base64,
            name: file.name,
            size: file.size,
            mimeType: file.type,
            isFromNative: false
          } as FileResult)
          document.body.removeChild(input)
        }
        reader.onerror = () => {
          reject(new Error('读取文件失败'))
          document.body.removeChild(input)
        }
        reader.readAsArrayBuffer(file)
      } catch (err) {
        reject(err)
        document.body.removeChild(input)
      }
    }

    document.body.appendChild(input)
    input.click()
  })
}

// ========== 状态栏 ==========

export async function setStatusBarDark(): Promise<void> {
  try {
    if (await isNativePlatform()) {
      await StatusBar.setStyle({ style: StatusBarStyle.Dark })
      await StatusBar.setBackgroundColor({ color: '#1a1a2e' })
    }
  } catch {
    // Web 端忽略
  }
}

export async function setStatusBarLight(): Promise<void> {
  try {
    if (await isNativePlatform()) {
      await StatusBar.setStyle({ style: StatusBarStyle.Light })
      await StatusBar.setBackgroundColor({ color: '#ffffff' })
    }
  } catch {
    // Web 端忽略
  }
}

// ========== 启动屏 ==========

export async function hideSplashScreen(): Promise<void> {
  try {
    if (await isNativePlatform()) {
      await SplashScreen.hide()
    }
  } catch {
    // 忽略
  }
}

export async function showSplashScreen(): Promise<void> {
  try {
    if (await isNativePlatform()) {
      await SplashScreen.show()
    }
  } catch {
    // 忽略
  }
}

// ========== 分享 ==========

export interface ShareOptions {
  title?: string
  text?: string
  url?: string
  dialogTitle?: string
}

export async function shareContent(options: ShareOptions): Promise<void> {
  const native = await isNativePlatform()

  if (native) {
    await Share.share(options)
  } else {
    // Web 降级：使用 Web Share API 或复制到剪贴板
    if (navigator.share) {
      await navigator.share({
        title: options.title,
        text: options.text,
        url: options.url
      })
    } else {
      // 复制到剪贴板
      const text = [options.title, options.text, options.url].filter(Boolean).join('\n')
      await navigator.clipboard.writeText(text)
      alert('已复制到剪贴板')
    }
  }
}

// ========== 网络状态 ==========

export async function getNetworkStatus(): Promise<{ connected: boolean; type: string }> {
  try {
    if (await isNativePlatform()) {
      const status = await Network.getStatus()
      return {
        connected: status.connected,
        connectionType: status.connectionType
      }
    }
  } catch {
    // ignore
  }

  // Web 降级
  return {
    connected: navigator.onLine,
    connectionType: navigator.onLine ? 'wifi' : 'none'
  }
}

// ========== 触觉反馈 ==========

export async function hapticImpact(style: 'light' | 'medium' | 'heavy' = 'medium'): Promise<void> {
  try {
    if (await isNativePlatform()) {
      const styleMap = {
        light: ImpactStyle.Light,
        medium: ImpactStyle.Medium,
        heavy: ImpactStyle.Heavy
      }
      await Haptics.impact({ style: styleMap[style] })
    }
  } catch {
    // Web 端忽略（或使用 Vibration API）
    if ('vibrate' in navigator) {
      const duration = style === 'light' ? 10 : style === 'medium' ? 20 : 30
      ;(navigator as any).vibrate(duration)
    }
  }
}
