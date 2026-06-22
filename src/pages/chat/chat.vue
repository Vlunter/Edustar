<template>
  <div class="chat-page">
    <!-- 对话消息列表 -->
    <div class="message-list" ref="msgListRef">
      <!-- 欢迎消息 -->
      <div v-if="messages.length === 0" class="welcome">
        <div class="welcome-avatar">🌟</div>
        <span class="welcome-title">{{ subjectName }}</span>
        <span class="welcome-sub">我是你的专属AI导师</span>
        <span class="welcome-hint">有问题随时问我，我们一起进步 💪</span>

        <!-- 快捷问题 -->
        <div class="quick-questions">
          <span
            v-for="q in quickQuestions"
            :key="q"
            class="quick-q"
            @click="sendQuick(q)"
          >{{ q }}</span>
        </div>
      </div>

      <!-- 消息气泡 -->
      <div
        v-for="(msg) in messages"
        :key="msg.id"
        :id="'msg-' + msg.id"
        class="message-row"
        :class="{ 'is-user': msg.role === 'user' }"
      >
        <!-- AI 头像 -->
        <div v-if="msg.role === 'assistant'" class="avatar ai-avatar">
          {{ currentSubjectIcon }}
        </div>

        <div class="bubble" :class="[msg.role]">
          <!-- Markdown 渲染 -->
          <div
            v-if="msg.role === 'assistant' && !msg.loading"
            class="markdown-body"
            v-html="renderMarkdown(msg.content)"
          />
          <span v-else-if="msg.role === 'user'">{{ msg.content }}</span>

          <!-- 加载动画 -->
          <div v-if="msg.loading" class="typing">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>

          <!-- RAG 来源标注 -->
          <div v-if="msg.sources && msg.sources.length" class="sources">
            <span class="source-label">📚 参考来源：</span>
            <span
              v-for="(s, si) in msg.sources"
              :key="si"
              class="source-tag"
              @click="showSourceDetail(s)"
            >{{ s.shortRef }}</span>
          </div>
        </div>

        <!-- 用户头像 -->
        <div v-if="msg.role === 'user'" class="avatar user-avatar">
          我
        </div>
      </div>
    </div>

    <!-- 底部输入区 -->
    <div class="input-area safe-area-bottom">
      <div class="input-row">
        <button class="ocr-btn" @click="goOcr" title="拍题识别">📷</button>
        <input
          v-model="inputText"
          type="text"
          class="chat-input"
          placeholder="输入你的问题或拍照上传错题..."
          :disabled="isLoading"
          @keyup.enter="sendMessage"
        />
        <button
          class="send-btn"
          :class="{ active: inputText.trim() && !isLoading }"
          :disabled="!inputText.trim() || isLoading"
          @click="sendMessage"
        >发送</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marked } from 'marked'
import { useChatStore } from '@/stores/chat'
import { useUserStore } from '@/stores/user'
import { aiClient } from '@/services/ai/client'
import { promptBuilder } from '@/services/prompt/builder'
import { ragService } from '@/services/rag/knowledge-base'
import type { Message, SourceRef } from '@/services/ai/types'

const route = useRoute()
const router = useRouter()
const chatStore = useChatStore()
const userStore = useUserStore()
const msgListRef = ref<HTMLDivElement>()

// 页面参数
const subjectId = ref((route.query?.subject as string) || 'science')
const subjectName = ref(decodeURIComponent(route.query?.name as string || '理科导师'))

// 科目图标映射
const subjectIcons: Record<string, string> = {
  science: '🔬', 'liberal-arts': '📜',
  chinese: '📖', english: '🔤', 'general-tech': '⚙️'
}
const currentSubjectIcon = computed(() => subjectIcons[subjectId.value] || '📚')

// 消息相关
const messages = computed(() => chatStore.currentSession?.messages || [])
const inputText = ref('')
const isLoading = ref(false)

// 快捷问题
const quickQuestions = computed(() => {
  const map: Record<string, string[]> = {
    science: ['这道导数题怎么做？', '帮我分析这道物理受力题', '化学平衡怎么理解？'],
    'liberal-arts': ['辛亥革命的意义是什么？', '经济全球化的影响？', '区域协调发展怎么分析？'],
    chinese: ['这首诗的主旨是什么？', '文言文翻译技巧？', '作文如何审题立意？'],
    english: ['长难句怎么拆解？', '完形填空逻辑链？', '作文高级表达替换？'],
    'general-tech': ['结构稳定性怎么提高？', '开环和闭环的区别？', '流程图怎么画？']
  }
  return map[subjectId.value] || ['这道题怎么做？', '我不太懂这个概念', '帮我分析一下错题']
})

/** 滚动到底部 */
async function scrollToBottom() {
  await nextTick()
  if (msgListRef.value) {
    msgListRef.value.scrollTop = msgListRef.value.scrollHeight
  }
}

// 发送消息
async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || isLoading.value) return

  // 添加用户消息
  const userMsg: Message = {
    id: Date.now().toString(),
    role: 'user',
    content: text,
    timestamp: Date.now()
  }
  chatStore.addMessage(userMsg)
  inputText.value = ''
  isLoading.value = true

  // AI 占位消息
  const aiMsgId = (Date.now() + 1).toString()
  const aiMsg: Message = {
    id: aiMsgId,
    role: 'assistant',
    content: '',
    loading: true,
    timestamp: Date.now()
  }
  chatStore.addMessage(aiMsg)
  await scrollToBottom()

  try {
    // ★ RAG 检索
    const { context: ragContext, sources: ragSources } = await ragService.retrieve(text, 3)

    // 构建系统提示词（注入 RAG 上下文）
    const systemPrompt = await promptBuilder.build({
      subjectId: subjectId.value,
      studentProfile: userStore.profile,
      history: messages.value.slice(-10),
      ragContext: ragContext || undefined
    })

    // 调用 AI 流式输出
    let fullContent = ''
    const sources: SourceRef[] = []

    await aiClient.chatStream(
      systemPrompt,
      [...messages.value.filter(m => m.role !== 'system'), userMsg],
      {
        onChunk(chunk) {
          fullContent += chunk
          chatStore.updateMessage(aiMsgId, { content: fullContent, loading: false })
          scrollToBottom()
        },
        onSource(source) { sources.push(source) },
        onComplete(finalContent) {
          const allSources = [...sources, ...ragSources]
          chatStore.updateMessage(aiMsgId, {
            content: finalContent,
            loading: false,
            sources: allSources.length ? allSources : undefined
          })
          chatStore.recordInteraction()
        },
        onError(err) {
          chatStore.updateMessage(aiMsgId, {
            content: `抱歉，出了一点问题：${err.message}\n请稍后重试～`,
            loading: false
          })
        }
      }
    )
  } catch (err: any) {
    chatStore.updateMessage(aiMsgId, {
      content: `网络连接失败，请检查网络后重试。\n错误：${err.message}`,
      loading: false
    })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

function sendQuick(q: string) { inputText.value = q; sendMessage() }

function showSourceDetail(s: SourceRef) {
  alert(`来源详情\n${s.fullRef}\n\n摘要：${s.excerpt}`)
}

/** 跳转到错题拍照页 */
function goOcr() {
  router.push('/ocr')
}

// Markdown 渲染（使用 marked 库）
function renderMarkdown(text: string): string {
  if (!text) return ''
  try {
    return marked.parse(text) as string
  } catch {
    return text.replace(/\n/g, '<br/>')
  }
}

onMounted(async () => {
  // 初始化会话
  chatStore.initSession(subjectId.value, subjectName.value)

  // ★ OCR 预填充：从错题拍照页跳转时自动发送
  const prefill = route.query?.prefill as string
  if (prefill) {
    inputText.value = decodeURIComponent(prefill)
    // 延迟发送，确保页面渲染完成
    setTimeout(() => sendMessage(), 300)
  }
})
</script>

<style lang="scss" scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 50px); /* 减去导航栏 */
  background: #F5F7FA;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  scroll-behavior: smooth;
}

/* 欢迎区 */
.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 16px;
  text-align: center;

  .welcome-avatar {
    font-size: 48px;
    margin-bottom: 8px;
  }
  .welcome-title {
    font-size: 20px;
    font-weight: bold;
    color: #333;
    display: block;
    margin-bottom: 4px;
  }
  .welcome-sub {
    font-size: 14px;
    color: #666;
    display: block;
    margin-bottom: 6px;
  }
  .welcome-hint {
    font-size: 12px;
    color: #999;
    display: block;
    margin-bottom: 20px;
  }

  .quick-questions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;

    .quick-q {
      background: white;
      border: 1px solid #E8E8E8;
      border-radius: 16px;
      padding: 8px 14px;
      font-size: 13px;
      color: #4A90D9;
      cursor: pointer;
      transition: all 0.2s;
      &:hover { border-color: #4A90D9; background: #f0f7ff; }
      &:active { transform: scale(0.96); }
    }
  }
}

/* 消息行 */
.message-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 14px;
  gap: 8px;

  &.is-user { flex-direction: row-reverse; }

  .avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    flex-shrink: 0;
  }
  .ai-avatar {
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
  }
  .user-avatar {
    background: linear-gradient(135deg, #4A90D9, #6BA3E0);
    color: white;
  }
}

.bubble {
  max-width: 75%;
  padding: 10px 14px;
  border-radius: 12px;
  line-height: 1.5;
  font-size: 14px;
  word-break: break-word;

  &.assistant {
    background: white;
    color: #333;
    border-top-left-radius: 4px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

    .markdown-body {
      :deep(h3) { font-size: 15px; font-weight: bold; margin: 8px 0 4px; }
      :deep(code) { background: #f0f0f0; padding: 1px 5px; border-radius: 3px; font-size: 13px; }
      :deep(pre) { background: #282c34; color: #abb2bf; padding: 10px; border-radius: 6px; overflow-x: auto; margin: 8px 0; }
      :deep(strong) { font-weight: bold; }
      :deep(p) { margin: 4px 0; }
    }
  }
  &.user {
    background: #4A90D9;
    color: white;
    border-top-right-radius: 4px;
  }
}

/* 打字动画 */
.typing {
  display: flex;
  gap: 4px;
  padding: 4px 0;
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #ccc;
    animation: typing 1.4s infinite ease-in-out both;
    &:nth-child(2) { animation-delay: 0.2s; }
    &:nth-child(3) { animation-delay: 0.4s; }
  }
}
@keyframes typing {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
  40% { transform: scale(1); opacity: 1; }
}

/* 来源标注 */
.sources {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #eee;

  .source-label { font-size: 11px; color: #999; margin-right: 4px; }
  .source-tag {
    display: inline-block;
    font-size: 10px;
    color: #4A90D9;
    background: #eef4fb;
    padding: 2px 8px;
    border-radius: 10px;
    margin-right: 4px;
    cursor: pointer;
    &:hover { background: #dceaf8; }
  }
}

/* 输入区 */
.input-area {
  position: sticky;
  bottom: 0;
  background: white;
  border-top: 1px solid #eee;
  padding: 10px 12px;
  z-index: 50;

  .input-row {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .ocr-btn {
    width: 38px; height: 38px;
    border: none; border-radius: 50%;
    background: #F0F7FF; font-size: 18px;
    cursor: pointer; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s;
    &:hover { background: #dceaf8; }
    &:active { transform: scale(0.9); }
  }

  .chat-input {
    flex: 1;
    border: 1px solid #ddd;
    border-radius: 20px;
    padding: 10px 16px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s;
    &:focus { border-color: #4A90D9; }
    &:disabled { background: #f5f5f5; }
  }

  .send-btn {
    padding: 10px 18px;
    border: none;
    border-radius: 20px;
    background: #ccc;
    color: white;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
    &.active { background: #4A90D9; }
    &:active { transform: scale(0.95); }
    &:disabled { cursor: not-allowed; }
  }
}

.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
