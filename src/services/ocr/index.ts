/**
 * OCR 模块统一导出
 *
 * 模块架构：
 * ocr-service.ts → Tesseract.js OCR 引擎 + 结构化题目解析
 */

export { ocrService, type OcrResult, type OcrConfig } from './ocr-service'
