<template>
  <div class="ocr-page">
    <!-- 图片预览区 -->
    <div class="preview-area" v-if="imageUrl">
      <img :src="imageUrl" class="preview-image" alt="错题照片" />
      <div class="re-capture" @click="capturePhoto">📷 重拍</div>
      <div class="from-album" @click="selectFromAlbum">🖼️ 从相册选</div>
    </div>

    <!-- 拍照入口（无图片时） -->
    <div class="capture-entry" v-else>
      <div class="camera-icon" @click="capturePhoto">📷</div>
      <span class="entry-hint">拍照识别错题</span>
      <div class="upload-area" @click="selectFromAlbum">
        <span>或点击上传图片</span>
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          style="display: none"
          @change="onFileSelected"
        />
      </div>
    </div>

    <!-- 识别结果区 -->
    <div class="result-section" v-if="ocrResult">
      <!-- 识别状态 -->
      <div class="status-bar" :class="{ success: ocrResult.confidence > 0.8, warning: ocrResult.confidence <= 0.8 }">
        <span class="status-icon">{{ ocrResult.confidence > 0.8 ? '✅' : '⚠️' }}</span>
        <span class="status-text">
          识别完成 · 置信度 {{ Math.round(ocrResult.confidence * 100) }}%
        </span>
      </div>

      <!-- 结构化展示 -->
      <div class="structured-result" v-if="ocrResult.structured">
        <div class="result-card question-card">
          <div class="card-header">
            <span class="card-icon">📝</span>
            <span class="card-title">题目内容</span>
            <span class="subject-tag" v-if="ocrResult.structured.subject">
              {{ subjectNameMap[ocrResult.structured.subject] || '未知科目' }}
            </span>
            <span class="type-tag">{{ ocrResult.structured.type }}</span>
          </div>
          <div class="card-body">{{ ocrResult.structured.question }}</div>
        </div>

        <!-- 选项（选择题） -->
        <div class="result-card options-card" v-if="ocrResult.structured.options?.length">
          <div class="card-header"><span class="card-icon">🔘</span><span class="card-title">选项</span></div>
          <div class="options-list">
            <div
              v-for="(opt, i) in ocrResult.structured.options"
              :key="i"
              class="option-item"
            >{{ opt }}</div>
          </div>
        </div>

        <!-- 答案 -->
        <div class="result-card answer-card" v-if="ocrResult.structured.answer">
          <div class="card-header"><span class="card-icon">✅</span><span class="card-title">参考答案</span></div>
          <div class="answer-text">{{ ocrResult.structured.answer }}</div>
        </div>
      </div>

      <!-- 原始文本 -->
      <details class="raw-text-section">
        <summary>查看原始识别文本</summary>
        <pre class="raw-text">{{ ocrResult.rawText }}</pre>
      </details>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <button class="btn-primary" @click="sendToDiagnosis" :disabled="isSending">
          {{ isSending ? '发送中...' : '🩺 发送给AI导师诊断' }}
        </button>
        <button class="btn-secondary" @click="editResult">✏️ 手动修正</button>
        <button class="btn-secondary" @click="resetAll">🔄 重新拍照</button>
      </div>
    </div>

    <!-- 识别中 loading -->
    <div class="loading-overlay" v-if="isRecognizing">
      <div class="loading-content">
        <div class="spinner"></div>
        <span class="loading-text">正在识别题目...</span>
        <span class="loading-sub">请稍候，AI 正在提取文字内容</span>
      </div>
    </div>

    <!-- 手动编辑弹窗 -->
    <div class="modal-mask" v-if="showEditModal" @click.self="showEditModal = false">
      <div class="modal-content">
        <div class="modal-title">修正识别结果</div>
        <textarea
          v-model="editableText"
          class="edit-textarea"
          placeholder="在此修改识别出的文本..."
          rows="10"
        ></textarea>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showEditModal = false">取消</button>
          <button class="btn-confirm" @click="confirmEdit">确认</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { ocrService, type OcrResult } from '@/services/ocr/ocr-service'

const router = useRouter()
const chatStore = useChatStore()

// 状态
const imageUrl = ref('')
const ocrResult = ref<OcrResult | null>(null)
const isRecognizing = ref(false)
const isSending = ref(false)
const showEditModal = ref(false)
const editableText = ref('')
const fileInput = ref<HTMLInputElement>()

// 科目名称映射
const subjectNameMap: Record<string, string> = {
  math: '数学', physics: '物理', chemistry: '化学',
  chinese: '语文', english: '英语', biology: '生物',
  politics: '政治', history: '历史', geography: '地理'
}

/** 调用相机拍照 */
async function capturePhoto() {
  try {
    const result = await ocrService.captureAndRecognize()
    handleOcrResult(result)
  } catch (err: any) {
    if (err.message !== '用户取消选择') {
      alert('拍照失败: ' + err.message)
    }
  }
}

/** 从相册选择 */
function selectFromAlbum() {
  fileInput.value?.click()
}

/** 文件选择回调 */
async function onFileSelected(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  // 预览
  imageUrl.value = URL.createObjectURL(file)

  // OCR 识别
  isRecognizing.value = true
  try {
    const result = await ocrService.recognize(file)
    handleOcrResult(result)
  } catch (err: any) {
    alert('识别失败: ' + err.message)
  } finally {
    isRecognizing.value = false
  }
}

/** 处理 OCR 结果 */
function handleOcrResult(result: OcrResult) {
  ocrResult.value = result
  if (!imageUrl.value && result.imageUrl) {
    imageUrl.value = result.imageUrl
  }
}

/** 发送到 AI 导师进行错题诊疗 */
async function sendToDiagnosis() {
  if (!ocrResult.value) return

  isSending.value = true

  try {
    // 构建错题诊疗消息
    let diagnosisPrompt = '【错题诊疗请求】\n\n'
    if (ocrResult.value.structured) {
      const s = ocrResult.value.structured
      diagnosisPrompt += `科目：${subjectNameMap[s.subject] || '未识别'}\n`
      diagnosisPrompt += `题型：${s.type}\n`
      diagnosisPrompt += `题目：${s.question}\n`
      if (s.options?.length) {
        diagnosisPrompt += `选项：\n${s.options.join('\n')}\n`
      }
      if (s.answer) {
        diagnosisPrompt += `参考答案：${s.answer}\n`
      }
    } else {
      diagnosisPrompt += ocrResult.value.rawText
    }

    diagnosisPrompt += '\n\n请帮我分析这道题的解题思路，指出可能的错误原因，并给出防错建议。'

    // 记录错题
    chatStore.recordError()

    // 跳转到对话页并发送
    router.push({
      path: '/chat',
      query: {
        subject: 'science',
        name: encodeURIComponent('理科导师'),
        prefill: encodeURIComponent(diagnosisPrompt)
      }
    })
  } catch (err: any) {
    alert('发送失败: ' + err.message)
  } finally {
    isSending.value = false
  }
}

/** 手动编辑 */
function editResult() {
  editableText.value = ocrResult.value?.rawText || ''
  showEditModal.value = true
}

/** 确认编辑 */
function confirmEdit() {
  if (ocrResult.value) {
    ocrResult.value.rawText = editableText.value
    // 重新解析结构
    ocrResult.value.structured = (ocrService as any).parseQuestion(editableText.value)
  }
  showEditModal.value = false
}

/** 重置 */
function resetAll() {
  imageUrl.value = ''
  ocrResult.value = null
}
</script>

<style lang="scss" scoped>
.ocr-page {
  min-height: 100vh;
  background: #F5F7FA;
  padding: 12px;
  padding-bottom: 50px;
}

/* 拍照入口 */
.capture-entry {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;

  .camera-icon {
    width: 100px; height: 100px;
    border-radius: 50%;
    background: linear-gradient(135deg, #4A90D9, #6BA3E0);
    display: flex; align-items: center; justify-content: center;
    font-size: 48px;
    cursor: pointer;
    box-shadow: 0 4px 20px rgba(74, 144, 217, 0.3);
    transition: transform 0.2s;
    &:active { transform: scale(0.95); }
  }
  .entry-hint { font-size: 16px; color: #666; margin-top: 14px; }
  .upload-area {
    margin-top: 12px; cursor: pointer;
    span { font-size: 13px; color: #4A90D9; text-decoration: underline; }
  }
}

/* 图片预览 */
.preview-area {
  position: relative;
  margin-bottom: 14px;

  .preview-image {
    width: 100%;
    max-height: 300px;
    object-fit: contain;
    border-radius: 8px;
    background: #eee;
  }

  .re-capture, .from-album {
    position: absolute;
    top: 8px;
    padding: 6px 12px;
    border-radius: 16px;
    font-size: 12px;
    color: white;
    background: rgba(0, 0, 0, 0.55);
    cursor: pointer;
    backdrop-filter: blur(4px);
  }
  .re-capture { left: 8px; }
  .from-album { right: 8px; }
}

/* 结果区域 */
.result-section {
  background: white;
  border-radius: 8px;
  padding: 14px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);
}

.status-bar {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 12px; border-radius: 6px; margin-bottom: 12px;
  font-size: 13px;

  &.success { background: #F6FFED; color: #52C41A; }
  &.warning { background: #FFFBE6; color: #FAAD14; }

  .status-icon { font-size: 16px; }
}

.result-card {
  border: 1px solid #eee;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 10px;

  .card-header {
    display: flex; align-items: center; gap: 6px;
    padding: 8px 12px;
    background: #FAFAFA;
    border-bottom: 1px solid #eee;

    .card-icon { font-size: 15px; }
    .card-title { font-size: 13px; font-weight: 600; color: #333; flex: 1; }
    .subject-tag {
      font-size: 11px; color: white;
      background: #4A90D9; padding: 1px 7px; border-radius: 8px;
    }
    .type-tag {
      font-size: 11px; color: #666;
      background: #F0F0F0; padding: 1px 7px; border-radius: 8px;
    }
  }

  .card-body {
    padding: 12px;
    font-size: 14px;
    line-height: 1.6;
    color: #333;
  }
}

.options-list {
  padding: 10px 12px;
  .option-item {
    padding: 4px 0;
    font-size: 13px;
    color: #444;
  }
}

.answer-card .answer-text {
  padding: 12px;
  font-size: 18px;
  font-weight: bold;
  color: #52C41A;
  text-align: center;
}

/* 原始文本 */
.raw-text-section {
  margin-top: 10px;

  summary {
    cursor: pointer;
    font-size: 12px;
    color: #999;
    padding: 6px 0;
  }
  .raw-text {
    background: #282c34;
    color: #abb2bf;
    padding: 10px;
    border-radius: 6px;
    font-size: 12px;
    overflow-x: auto;
    white-space: pre-wrap;
    margin-top: 6px;
  }
}

/* 操作按钮 */
.action-buttons {
  display: flex; flex-direction: column; gap: 8px; margin-top: 14px;

  .btn-primary {
    height: 44px;
    background: linear-gradient(135deg, #4A90D9, #6BA3E0);
    color: white; font-size: 15px; font-weight: bold;
    border: none; border-radius: 22px;
    cursor: pointer;
    &:disabled { opacity: 0.6; }
    &:active { opacity: 0.85; }
  }
  .btn-secondary {
    height: 38px;
    background: white; color: #666; font-size: 13px;
    border: 1px solid #ddd; border-radius: 19px;
    cursor: pointer;
    &:active { background: #f5f5f5; }
  }
}

/* Loading */
.loading-overlay {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 999;

  .loading-content {
    background: white; border-radius: 12px;
    padding: 30px 40px; text-align: center;

    .spinner {
      width: 40px; height: 40px;
      border: 3px solid #eee;
      border-top-color: #4A90D9;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 12px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .loading-text { font-size: 15px; color: #333; display: block; }
    .loading-sub { font-size: 12px; color: #999; margin-top: 4px; display: block; }
  }
}

/* 编辑弹窗 */
.modal-mask {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;

  .modal-content {
    background: white; border-radius: 10px;
    width: 85%; max-width: 400px;
    padding: 18px;

    .modal-title { font-size: 16px; font-weight: bold; margin-bottom: 10px; }
    .edit-textarea {
      width: 100%;
      border: 1px solid #ddd; border-radius: 6px;
      padding: 10px; font-size: 13px;
      resize: vertical; outline: none;
      font-family: inherit;
      &:focus { border-color: #4A90D9; }
    }
    .modal-actions {
      display: flex; gap: 8px; margin-top: 10px; justify-content: flex-end;
      .btn-cancel, .btn-confirm {
        padding: 7px 18px; border-radius: 16px; font-size: 13px;
        border: none; cursor: pointer;
      }
      .btn-cancel { background: #f0f0f0; color: #666; }
      .btn-confirm { background: #4A90D9; color: white; }
    }
  }
}
</style>
