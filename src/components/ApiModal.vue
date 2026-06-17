<template>
  <div class="mask" @click.self="$emit('close')">
    <div class="box">
      <h3>🔑 配置 API</h3>
      <p class="tip">Key 仅存储在本地浏览器，不会上传到任何服务器。</p>

      <div class="provider-tabs">
        <button
          v-for="p in providers" :key="p.id"
          :class="['tab', { active: form.provider === p.id }]"
          @click="form.provider = p.id"
        >{{ p.label }}</button>
      </div>

      <p class="hint">{{ currentProvider.hint }}</p>
      <input v-model="form.apiKey" type="password" :placeholder="currentProvider.placeholder" @keyup.enter="save" />

      <div v-if="form.provider === 'anthropic'" style="margin-bottom:16px;">
        <p class="hint" style="margin-bottom:6px;">自定义 API 地址（可选，留空使用官方）</p>
        <input v-model="form.endpoint" type="text" placeholder="https://api.anthropic.com/v1/messages" style="margin-bottom:0;font-family:monospace;font-size:12px;" />
      </div>

      <div v-if="testResult" :class="['test-result', testResult.ok ? 'ok' : 'err']">
        {{ testResult.msg }}
      </div>

      <div class="btns">
        <button class="btn-test" :disabled="testing || !form.apiKey.trim()" @click="testKey">
          {{ testing ? '测试中...' : '🔌 测试连接' }}
        </button>
        <button class="btn-cancel" @click="$store.commit('CLOSE_API_MODAL')">取消</button>
        <button class="btn-save" @click="save">保存</button>
      </div>
    </div>
  </div>
</template>

<script>
import { PROVIDERS } from '../api/ai.js'
export default {
  data() {
    return {
      providers: PROVIDERS,
      form: {
        apiKey:   this.$store.state.apiKey,
        provider: this.$store.state.provider,
        endpoint: this.$store.state.endpoint,
      },
      testing: false,
      testResult: null,
    }
  },
  computed: {
    currentProvider() { return this.providers.find(p => p.id === this.form.provider) || this.providers[0] },
  },
  methods: {
    save() {
      this.form.apiKey = this.form.apiKey.trim()
      this.$store.commit('SET_API_CONFIG', { apiKey: this.form.apiKey, provider: this.form.provider, endpoint: this.form.endpoint })
      this.$store.commit('SHOW_TOAST', 'API Key 已保存 ✅')
      this.$store.commit('CLOSE_API_MODAL')
    },
    async testKey() {
      const key = this.form.apiKey.trim()
      const provider = this.form.provider
      this.testing = true
      this.testResult = null
      try {
        let resp, data
        if (provider === 'anthropic') {
          const OFFICIAL = 'https://api.anthropic.com/v1/messages'
          const url = (this.form.endpoint || OFFICIAL).trim()
          const headers = {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
          }
          if (url === OFFICIAL) headers['anthropic-dangerous-direct-browser-access'] = 'true'
          resp = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 5, messages: [{ role: 'user', content: 'hi' }] }),
          })
          data = await resp.json()
          if (data.error) throw new Error(data.error.message)
          this.testResult = { ok: true, msg: '✅ 连接成功！Key 有效，模型响应正常。' }
        } else {
          const base = provider === 'deepseek' ? 'https://api.deepseek.com/v1' : 'https://api.openai.com/v1'
          const model = provider === 'deepseek' ? 'deepseek-chat' : 'gpt-4o-mini'
          resp = await fetch(base + '/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
            body: JSON.stringify({ model, max_tokens: 5, messages: [{ role: 'user', content: 'hi' }] }),
          })
          data = await resp.json()
          if (data.error) throw new Error(data.error.message)
          this.testResult = { ok: true, msg: '✅ 连接成功！Key 有效。' }
        }
      } catch (e) {
        const msg = (e.message || '').toLowerCase()
        const isCors = msg.includes('failed to fetch') || msg.includes('networkerror') || msg === 'network error'
        this.testResult = {
          ok: false,
          msg: isCors
            ? '❌ 网络错误：代理地址无法从浏览器访问（可能是 CORS 问题），请确认代理支持跨域请求'
            : '❌ 失败：' + e.message,
        }
      }
      this.testing = false
    },
  },
}
</script>

<style scoped>
.mask {
  position: fixed; inset: 0; background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
}
.box {
  background: white; border-radius: 16px; padding: 28px;
  max-width: 420px; width: 90%;
}
h3 { font-size: 17px; font-weight: 600; margin-bottom: 8px; }
.tip { font-size: 12px; color: #94a3b8; margin-bottom: 16px; line-height: 1.5; }
.provider-tabs { display: flex; gap: 8px; margin-bottom: 10px; }
.tab {
  flex: 1; padding: 8px; border: 1px solid #e2e8f0; border-radius: 8px;
  background: white; font-size: 13px; color: #64748b; cursor: pointer; transition: all 0.15s;
}
.tab.active { border-color: #667eea; background: #f0f2ff; color: #667eea; font-weight: 500; }
.hint { font-size: 12px; color: #94a3b8; margin-bottom: 8px; }
input {
  width: 100%; border: 1px solid #e2e8f0; border-radius: 8px;
  padding: 10px 14px; font-size: 14px; outline: none;
  margin-bottom: 16px; font-family: monospace;
}
input:focus { border-color: #667eea; }
.test-result {
  padding: 10px 14px; border-radius: 8px; font-size: 13px;
  margin-bottom: 12px; line-height: 1.5;
}
.test-result.ok  { background: #d1fae5; color: #065f46; }
.test-result.err { background: #fee2e2; color: #991b1b; }
.btns { display: flex; gap: 8px; justify-content: flex-end; }
.btn-test {
  padding: 9px 16px; border: 1px solid #c7d2fe;
  border-radius: 8px; background: white; cursor: pointer; font-size: 13px; color: #667eea;
  margin-right: auto;
}
.btn-test:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-cancel {
  padding: 9px 20px; border: 1px solid #e2e8f0;
  border-radius: 8px; background: white; cursor: pointer; font-size: 14px; color: #64748b;
}
.btn-save {
  padding: 9px 20px; background: #667eea; color: white;
  border: none; border-radius: 8px; cursor: pointer; font-size: 14px;
}
</style>
