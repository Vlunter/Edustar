/**
 * 原生能力模块统一导出
 */

export {
  isNativePlatform,
  takePhoto,
  pickPdfFile,
  setStatusBarDark,
  setStatusBarLight,
  hideSplashScreen,
  showSplashScreen,
  shareContent,
  getNetworkStatus,
  hapticImpact
} from './native-bridge'

export type { PhotoResult, FileResult, ShareOptions } from './native-bridge'
