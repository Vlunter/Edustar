<template>
  <div class="settings-page">
    <!-- AI 模型配置 -->
    <div class="section">
      <div class="section-title">AI 模型配置</div>

      <!-- 模型选择 -->
      <div class="form-item">
        <span class="label">选择模型</span>
        <select v-model="selectedModel" class="picker-value" @change="onModelChange">
          <option v-for="(name, key) in MODEL_TEMPLATES" :key="key" :value="key">{{ name.name }}</option>
        </select>
      </div>

      <!-- API Key -->
      <div class="form-item">
        <span class="label">API Key</span>
        <input
          v-model="apiKeyInput"
          type="password"
          placeholder="输入API密钥"
          @blur="onApiKeyInput"
          class="input-field"
        />
      </div>

      <!-- 自定义端点 -->
      <div class="form-item" v-if="showCustomEndpoint">
        <span class="label">API 端点</span>
        <input
          v-model="endpointInput"
          placeholder="自定义API地址(可选)"
          @blur="onEndpointInput"
          class="input-field"
        />
      </div>

      <!-- 自定义模型名 -->
      <div class="form-item" v-if="showCustomEndpoint">
        <span class="label">模型名称</span>
        <input
          v-model="modelNameInput"
          placeholder="如 deepseek-chat, gpt-4o..."
          @blur="onModelNameInput"
          class="input-field"
        />
      </div>

      <!-- 连接测试 -->
      <button class="test-btn" @click="testConnection" :disabled="testing">
        {{ testing ? '测试中...' : '测试连接' }}
      </button>

      <!-- 测试结果 -->
      <div v-if="testResult" class="test-result" :class="{ success: testSuccess }">
        {{ testResult }}
      </div>
    </div>

    <!-- 学生信息 -->
    <div class="section">
      <div class="section-title">学生信息</div>

      <div class="form-item">
        <span class="label">昵称</span>
        <input
          v-model="nicknameInput"
          placeholder="你的昵称"
          @blur="onNicknameInput"
          class="input-field"
        />
      </div>

      <div class="form-item">
        <span class="label">年级</span>
        <select v-model="gradeIndex" class="picker-value" @change="onGradeChange">
          <option v-for="(g, i) in gradeOptions" :key="i" :value="i">{{ g }}</option>
        </select>
      </div>

      <div class="form-item">
        <span class="label">目标分数</span>
        <input
          v-model.number="targetScoreInput"
          type="number"
          placeholder="目标总分"
          @blur="onTargetScoreInput"
          class="input-field"
        />
      </div>
    </div>

    <!-- 其他设置 -->
    <div class="section">
      <div class="section-title">其他</div>

      <div class="form-item row">
        <span class="label">音效开关</span>
        <label class="toggle-switch">
          <input type="checkbox" v-model="soundEnabled" />
          <span class="toggle-slider"></span>
        </label>
      </div>

      <button class="reset-btn" @click="resetAll">恢复默认设置</button>
    </div>

    <!-- 版本信息 -->
    <div class="version">
      <span>启智·星图 Edu-Star v1.0.0</span>
      <span class="copyright">Powered by 启智·星图教育系统</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { aiClient, MODEL_TEMPLATES } from '@/services/ai/client'

const userStore = useUserStore()

// 模型选项
const selectedModel = ref(userStore.modelProvider)
const apiKeyInput = ref(userStore.apiKey || '')
const endpointInput = ref(userStore.apiEndpoint || '')
const modelNameInput = ref(userStore.customModel || '')

const showCustomEndpoint = computed(
  () => ['ollama-local'].includes(selectedModel.value) || !!endpointInput.value
)

// 年级
const gradeOptions = ['高一', '高二', '高三', '复读']
const gradeIndex = ref(gradeOptions.indexOf(userStore.profile.grade))

// 学生信息
const nicknameInput = ref(userStore.nickname || '')
const targetScoreInput = ref(userStore.profile.targetScore || 0)

// 其他设置
const soundEnabled = ref(true)
const testing = ref(false)
const testResult = ref('')
const testSuccess = ref(false)

function onModelChange() {
  userStore.updateAIConfig({ provider: selectedModel.value })
}
function onApiKeyInput() { userStore.updateAIConfig({ apiKey: apiKeyInput.value }) }
function onEndpointInput() { userStore.updateAIConfig({ endpoint: endpointInput.value }) }
function onModelNameInput() { userStore.updateAIConfig({ model: modelNameInput.value }) }

function onNicknameInput() {
  userStore.nickname = nicknameInput.value
  localStorage.setItem('edustar_nickname', nicknameInput.value)
}

function onGradeChange() {
  userStore.updateProfile({ grade: gradeOptions[gradeIndex.value] })
}

function onTargetScoreInput() {
  userStore.updateProfile({ targetScore: targetScoreInput.value || 0 })
}

async function testConnection() {
  testing.value = true
  testResult.value = ''

  const template = MODEL_TEMPLATES[selectedModel.value]
  if (!template) {
    testResult.value = '请先选择一个模型'
    testSuccess.value = false
    testing.value = false
    return
  }

  aiClient.setConfig({
    ...template,
    apiKey: apiKeyInput.value,
    endpoint: endpointInput.value || template.endpoint,
    model: modelNameInput.value || template.model
  })

  const ok = await aiClient.testConnection()
  testResult.value = ok ? '连接成功！✅' : `连接失败 ❌ 请检查 API Key 和网络`
  testSuccess.value = ok
  testing.value = false
}

function resetAll() {
  if (confirm('确认重置？将清除所有个人设置和学情数据')) {
    userStore.resetProfile()
    alert('已重置')
  }
}
</script>

<style lang="scss" scoped>
.settings-page {
  min-height: 100vh;
  background: #F5F7FA;
  padding: 12px;
  padding-bottom: 50px;
}

.section {
  background: white;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 12px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);
}

.section-title {
  font-size: 15px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 3px solid #4A90D9;
}

.form-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #eee;

  &.row { .label { flex: none; } }
  &:last-child { border-bottom: none; }
}

.label { font-size: 14px; color: #333; flex-shrink: 0; margin-right: 10px; }

.input-field {
  flex: 1;
  text-align: right;
  font-size: 14px;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 6px 10px;
  outline: none;
  &:focus { border-color: #4A90D9; }
}

.picker-value {
  font-size: 14px;
  color: #4A90D9;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 6px 10px;
  background: white;
  outline: none;
  cursor: pointer;
}

.test-btn {
  margin-top: 12px;
  width: 100%;
  height: 40px;
  line-height: 40px;
  background: #4A90D9;
  color: white;
  font-size: 15px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  &:disabled { opacity: 0.6; cursor: not-allowed; }
  &:active { opacity: 0.85; }
}

.test-result {
  margin-top: 8px;
  padding: 8px;
  border-radius: 6px;
  font-size: 13px;
  text-align: center;
  background: #FFF2F0;
  color: #FF4D4F;

  &.success { background: #F6FFED; color: #52C41A; }
}

.reset-btn {
  margin-top: 12px;
  width: 100%;
  height: 36px;
  line-height: 36px;
  background: white;
  color: #FF4D4F;
  font-size: 14px;
  border: 1px solid #FF4D4F;
  border-radius: 18px;
  cursor: pointer;
  &:active { background: #fff5f5; }
}

/* Toggle Switch */
.toggle-switch {
  position: relative;
  width: 44px;
  height: 24px;
  input { opacity: 0; width: 0; height: 0; }
  .toggle-slider {
    position: absolute;
    cursor: pointer;
    top: 0; left: 0; right: 0; bottom: 0;
    background-color: #ccc;
    transition: 0.3s;
    border-radius: 24px;
    &::before {
      content: "";
      position: absolute;
      height: 18px; width: 18px;
      left: 3px; bottom: 3px;
      background-color: white;
      transition: 0.3s;
      border-radius: 50%;
    }
  }
  input:checked + .toggle-slider { background-color: #4A90D9; }
  input:checked + .toggle-slider::before { transform: translateX(20px); }
}

.version {
  text-align: center;
  padding: 20px 0;
  span { display: block; font-size: 12px; color: #999; }
  .copyright { font-size: 11px; margin-top: 4px; }
}
</style>
