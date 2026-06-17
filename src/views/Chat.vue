<template>
  <div>
    <div class="page-title"><span>🤖</span> AI 报销助手</div>
    <div class="chat-wrap card" style="padding:0;display:flex;flex-direction:column;height:calc(100vh - 140px);">
      <div class="messages" ref="msgs">
        <div v-for="(m, i) in messages" :key="i" class="msg" :class="m.role">
          <div class="avatar" :class="m.role">{{ m.role === 'ai' ? '🤖' : '👤' }}</div>
          <div class="bubble" v-html="fmt(m.content)"></div>
        </div>
        <div v-if="loading" class="msg ai">
          <div class="avatar ai">🤖</div>
          <div class="bubble">
            <span class="dot"></span><span class="dot"></span><span class="dot"></span>
          </div>
        </div>
      </div>

      <div class="input-area">
        <div class="quick-list">
          <button v-for="q in quick" :key="q" class="quick-btn" @click="ask(q)">{{ q }}</button>
        </div>
        <div class="input-row">
          <textarea class="input" v-model="text" rows="1" placeholder="询问报销政策、费用标准..." @keydown.enter.prevent="send"></textarea>
          <button class="send-btn" :disabled="loading || !text.trim()" @click="send">发送</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { callAI } from '../api/ai.js'

const SYS = '你是一个专业的企业费控报销助手，精通中国企业报销政策、税务规定和财务管理。回答简洁、专业、实用。使用中文回答，适当使用换行和列表提高可读性。'

export default {
  data() {
    return {
      messages: [{ role: 'ai', content: '你好！我是 AI 报销助手 🤖\n\n我可以帮你解答：\n• 报销政策和费用标准\n• 票据合规性检查\n• 报销流程指引\n• 预算管控建议\n\n请问有什么可以帮助你的？' }],
      text: '',
      loading: false,
      quick: ['差旅费用标准', '餐饮报销上限', '如何填写报销单', '哪些费用不能报销'],
    }
  },
  computed: {
    apiKey()  { return this.$store.state.apiKey },
    provider(){ return this.$store.state.provider },
    endpoint(){ return this.$store.state.endpoint },
  },
  methods: {
    ask(q) { this.text = q; this.send() },
    async send() {
      const txt = this.text.trim()
      if (!txt || this.loading) return
      if (!this.apiKey) { this.$store.commit('OPEN_API_MODAL'); return }
      this.messages.push({ role: 'user', content: txt })
      this.text = ''
      this.loading = true
      this.$nextTick(() => this.scrollDown())
      try {
        const history = this.messages.slice(-10).map(m => ({
          role: m.role === 'ai' ? 'assistant' : 'user',
          content: m.content,
        }))
        const reply = await callAI(history, SYS, { apiKey: this.apiKey, provider: this.provider, endpoint: this.endpoint })
        this.messages.push({ role: 'ai', content: reply || '抱歉，我无法回答这个问题。' })
      } catch (e) {
        this.messages.push({ role: 'ai', content: '出错了：' + (e.message || '请检查 API Key') })
      }
      this.loading = false
      this.$nextTick(() => this.scrollDown())
    },
    scrollDown() { const el = this.$refs.msgs; if (el) el.scrollTop = el.scrollHeight },
    fmt(t) { return t.replace(/\n/g, '<br>').replace(/•/g, '·') },
  },
}
</script>

<style scoped>
.messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 16px; }
.msg { display: flex; gap: 10px; max-width: 80%; }
.msg.user { align-self: flex-end; flex-direction: row-reverse; }
.avatar { width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 16px; }
.avatar.ai   { background: linear-gradient(135deg, #667eea, #764ba2); }
.avatar.user { background: #e2e8f0; }
.bubble { padding: 12px 16px; border-radius: 12px; font-size: 14px; line-height: 1.7; }
.msg.ai   .bubble { background: white; border: 1px solid #e8ecf0; border-radius: 2px 12px 12px 12px; color: #374151; }
.msg.user .bubble { background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 12px 2px 12px 12px; }

.dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #94a3b8; margin: 2px 3px; animation: blink 1.2s infinite; }
.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes blink { 0%,60%,100% { transform: translateY(0) } 30% { transform: translateY(-5px) } }

.input-area { border-top: 1px solid #e8ecf0; padding: 16px; }
.quick-list { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.quick-btn {
  padding: 5px 12px; border: 1px solid #c7d2fe; border-radius: 20px;
  font-size: 12px; color: #667eea; cursor: pointer; background: white; transition: all 0.15s;
}
.quick-btn:hover { background: #667eea; color: white; border-color: #667eea; }
.input-row { display: flex; gap: 10px; }
.input {
  flex: 1; border: 1px solid #e2e8f0; border-radius: 10px;
  padding: 10px 14px; font-size: 14px; resize: none;
  outline: none; font-family: inherit; max-height: 100px;
}
.input:focus { border-color: #667eea; }
.send-btn {
  padding: 10px 20px; background: #667eea; color: white;
  border: none; border-radius: 10px; cursor: pointer; font-size: 14px; white-space: nowrap;
}
.send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
