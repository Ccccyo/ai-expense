<template>
  <header class="app-header">
    <div class="logo">
      <div class="logo-icon">💼</div>
      AI 费控报销助手
    </div>
    <div class="api-badge" @click="$store.commit('OPEN_API_MODAL')">
      <span class="dot" :class="apiKey ? 'green' : 'red'"></span>
      {{ apiKey ? providerLabel + ' 已配置' : '配置 API Key' }}
    </div>
  </header>
</template>

<script>
import { PROVIDERS } from '../api/ai.js'
export default {
  computed: {
    apiKey()      { return this.$store.state.apiKey },
    providerLabel() {
      const p = PROVIDERS.find(p => p.id === this.$store.state.provider)
      return p ? p.label : ''
    },
  },
}
</script>

<style scoped>
.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; padding: 0 24px; height: 60px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 2px 12px rgba(102,126,234,0.3);
  position: sticky; top: 0; z-index: 100;
}
.logo { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 600; }
.logo-icon {
  width: 32px; height: 32px; background: rgba(255,255,255,0.2);
  border-radius: 8px; display: flex; align-items: center; justify-content: center;
}
.api-badge {
  background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3);
  border-radius: 20px; padding: 5px 16px; font-size: 13px; cursor: pointer;
  display: flex; align-items: center; gap: 7px; transition: background 0.2s;
}
.api-badge:hover { background: rgba(255,255,255,0.25); }
.dot { width: 7px; height: 7px; border-radius: 50%; }
.dot.green { background: #4ade80; }
.dot.red   { background: #f87171; }
</style>
