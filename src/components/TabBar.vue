<template>
  <div class="tab-bar">
    <div
      v-for="tab in tabs"
      :key="tab.key"
      class="tab-item"
      :class="{ active: active === tab.key }"
      @click="$emit('change', tab.key)"
    >
      <span class="tab-icon">{{ tab.icon }}</span>
      <span class="tab-text">{{ tab.label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ active: string }>()
defineEmits<{
  change: [key: string]
}>()

const tabs = [
  { key: 'home', icon: '🏠', label: '首页' },
  { key: 'ocr', icon: '📷', label: '拍题' },
  { key: 'chat', icon: '💬', label: '对话' },
  { key: 'report', icon: '📊', label: '周报' },
  { key: 'profile', icon: '👤', label: '我的' }
]
</script>

<style lang="scss" scoped>
.tab-bar {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 480px;
  display: flex; justify-content: space-around;
  background: white; border-top: 1px solid #eee;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 99;

  .tab-item {
    flex: 1; display: flex; flex-direction: column; align-items: center;
    padding: 6px 0; cursor: pointer; color: #999;
    transition: color 0.2s;

    &.active { color: #4A90D9; }
    .tab-icon { font-size: 22px; line-height: 1.4; }
    .tab-text { font-size: 11px; margin-top: 2px; }
  }
}
</style>
