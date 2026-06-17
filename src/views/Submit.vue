<template>
  <div>
    <div class="page-title"><span>📷</span> 提交报销</div>

    <div class="card">
      <div class="card-title">🧾 上传票据</div>

      <div v-if="!image" class="upload-zone" :class="{ over: drag }"
           @dragover.prevent="drag=true" @dragleave="drag=false" @drop.prevent="onDrop">
        <input type="file" accept="image/*" @change="onFile" />
        <div class="upload-icon">📄</div>
        <div class="upload-text">点击或拖拽上传票据图片</div>
        <div class="upload-sub">支持 JPG、PNG 等格式</div>
      </div>

      <div v-else class="preview-wrap">
        <img :src="image" class="preview-img" />
        <button class="remove-btn" @click="removeImage">×</button>
      </div>

      <button class="ai-btn" :disabled="!image || loading || !apiKey" @click="aiExtract">
        <span :class="{ spin: loading }">{{ loading ? '⟳' : '✨' }}</span>
        {{ loading ? 'AI 识别中...' : 'AI 智能识别票据信息' }}
      </button>
      <p v-if="!apiKey" class="no-key-tip">⚠ 请先配置 API Key</p>
    </div>

    <div class="card">
      <div class="card-title">
        {{ extracted ? '✨ AI 识别结果（可手动修改）' : '✍️ 手动填写' }}
      </div>
      <div class="field-grid">
        <div class="field-item">
          <label>商家名称</label>
          <input v-model="form.merchant" placeholder="请输入商家名称" />
        </div>
        <div class="field-item">
          <label>费用金额 (¥)</label>
          <input v-model="form.amount" type="number" placeholder="0.00" />
        </div>
        <div class="field-item">
          <label>费用类别</label>
          <select v-model="form.category">
            <option v-for="c in categories" :key="c">{{ c }}</option>
          </select>
        </div>
        <div class="field-item">
          <label>消费日期</label>
          <input v-model="form.date" type="date" />
        </div>
        <div class="field-item full">
          <label>备注说明</label>
          <input v-model="form.remark" placeholder="可选填写事由或备注" />
        </div>
      </div>
      <button class="btn-primary" style="width:100%;margin-top:14px;" @click="submit">提交报销申请</button>
    </div>
  </div>
</template>

<script>
import { callAI, buildVisionMessages, parseJSON, checkCompliance } from '../api/ai.js'

const CATEGORIES = ['交通出行','餐饮招待','住宿酒店','办公用品','培训学习','通讯费用','医疗健康','其他']

export default {
  data() {
    return {
      categories: CATEGORIES,
      image: null,
      base64: null,
      drag: false,
      loading: false,
      extracted: false,
      form: {
        merchant: '', amount: '', category: '餐饮招待',
        date: new Date().toISOString().slice(0, 10), remark: '',
      },
    }
  },
  computed: {
    apiKey()  { return this.$store.state.apiKey },
    provider(){ return this.$store.state.provider },
    endpoint(){ return this.$store.state.endpoint },
  },
  methods: {
    onFile(e) { const f = e.target.files[0]; if (f) this.loadFile(f) },
    onDrop(e) { this.drag = false; const f = e.dataTransfer.files[0]; if (f?.type.startsWith('image/')) this.loadFile(f) },
    loadFile(file) {
      const r = new FileReader()
      r.onload = e => {
        this.image = e.target.result
        this.base64 = e.target.result.split(',')[1]
        this.extracted = false
      }
      r.readAsDataURL(file)
    },
    removeImage() { this.image = null; this.base64 = null; this.extracted = false },
    async aiExtract() {
      if (!this.apiKey) { this.$store.commit('OPEN_API_MODAL'); return }
      this.loading = true
      try {
        const prompt = '请识别这张票据图片，提取以下信息，【只返回 JSON，不要任何其他文字】：\n{"merchant":"销售方/商家名称","amount":"价税合计金额数字（不含符号）","category":"从[交通出行/餐饮招待/住宿酒店/办公用品/培训学习/通讯费用/医疗健康/其他]选一","date":"YYYY-MM-DD"}'
        const msgs = buildVisionMessages(this.provider, this.base64, prompt)
        const text = await callAI(msgs, '', { apiKey: this.apiKey, provider: this.provider, endpoint: this.endpoint })
        const info = parseJSON(text)
        this.form.merchant  = info.merchant || ''
        this.form.amount    = info.amount ? String(info.amount).replace(/[^\d.]/g, '') : ''
        this.form.category  = info.category || '其他'
        this.form.date      = info.date || new Date().toISOString().slice(0, 10)
        this.extracted = true
        if (!this.form.merchant && !this.form.amount) {
          this.$store.commit('SHOW_TOAST', '识别结果为空，请手动填写')
        } else {
          this.$store.commit('SHOW_TOAST', 'AI 识别完成 ✨')
        }
      } catch (err) {
        this.$store.commit('SHOW_TOAST', '识别失败：' + (err.message || '请检查 API Key'))
      }
      this.loading = false
    },
    submit() {
      if (!this.form.merchant || !this.form.amount) { this.$store.commit('SHOW_TOAST', '请填写商家名称和金额'); return }
      this.$store.commit('ADD_EXPENSE', {
        id: Date.now(),
        ...this.form,
        amount: Number(this.form.amount),
        status: 'pending',
        createdAt: new Date().toLocaleString('zh-CN'),
        aiRemark: checkCompliance(this.form),
      })
      this.form = { merchant: '', amount: '', category: '餐饮招待', date: new Date().toISOString().slice(0, 10), remark: '' }
      this.image = null; this.extracted = false
      this.$store.commit('SHOW_TOAST', '报销申请已提交 🎉')
      this.$router.push('/list')
    },
  },
}
</script>

<style scoped>
.upload-zone {
  border: 2px dashed #c7d2fe; border-radius: 12px; padding: 40px 20px;
  text-align: center; background: #f8f9ff; cursor: pointer; position: relative;
  transition: all 0.2s;
}
.upload-zone.over, .upload-zone:hover { border-color: #667eea; background: #eef2ff; }
.upload-zone input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.upload-icon { font-size: 40px; margin-bottom: 10px; }
.upload-text { color: #667eea; font-weight: 500; font-size: 15px; }
.upload-sub  { color: #94a3b8; font-size: 13px; margin-top: 4px; }

.preview-wrap { position: relative; display: inline-block; max-width: 100%; }
.preview-img  { max-height: 220px; border-radius: 8px; border: 1px solid #e8ecf0; display: block; }
.remove-btn {
  position: absolute; top: -8px; right: -8px; width: 24px; height: 24px;
  background: #ef4444; color: white; border-radius: 50%; border: none;
  cursor: pointer; font-size: 14px;
}
.ai-btn {
  width: 100%; margin-top: 16px; padding: 12px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white; border: none; border-radius: 10px;
  font-size: 14px; font-weight: 500; cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  transition: opacity 0.2s;
}
.ai-btn:hover { opacity: 0.92; }
.ai-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.no-key-tip { text-align: center; font-size: 12px; color: #f59e0b; margin-top: 8px; }
.spin { display: inline-block; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
