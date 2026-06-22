import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.edustar.app',
  appName: '启智星图',
  webDir: 'dist',
  server: {
    // 开发模式：连接 Vite 开发服务器
    androidScheme: 'https'
  },
  plugins: {
    // 相机插件 - OCR 拍题功能
    Camera: {
      permissions: ['camera', 'photos'],
      promptLabelHeader: '选择方式',
      promptLabelCancel: '取消',
      promptLabelPhoto: '相册',
      promptLabelPicture: '拍照',
      quality: 90,
      resultType: 'base64',
      saveToGallery: false,
      correctOrientation: true
    },
    // 文件系统 - PDF 教材导入
    Filesystem: {
      requestPermissions: true
    },
    // 状态栏定制
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#1a1a2e'
    },
    // 启动屏
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#1a1a2e',
      showSpinner: true,
      spinnerColor: '#e94560',
      androidScaleType: 'CENTER_CROP'
    },
    // 网络状态检测
    Network: {}
  },
  // Android 特定配置
  android: {
    allowMixedContent: true
  },
  // iOS 特定配置
  ios: {
    contentInset: 'automatic'
  }
}

export default config
