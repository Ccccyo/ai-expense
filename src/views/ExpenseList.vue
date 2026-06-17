<template>
  <div>
    <div class="page-title"><span>📋</span> 报销记录</div>
    <div class="card">
      <div class="toolbar">
        <input class="search" v-model="keyword" placeholder="🔍 搜索商家或备注..." />
        <button
          v-for="f in filters" :key="f.value"
          :class="['filter-btn', { active: statusFilter === f.value }]"
          @click="statusFilter = f.value"
        >{{ f.label }}</button>
      </div>

      <div v-if="!filtered.length" class="empty">
        <div style="font-size:40px;margin-bottom:10px;">📭</div>
        暂无符合条件的报销记录
      </div>

      <table v-else class="table">
        <thead>
          <tr>
            <th>商家</th><th>类别</th><th>金额</th>
            <th>日期</th><th>状态</th><th>备注</th><th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="e in filtered" :key="e.id">
            <td class="merchant">{{ e.merchant }}</td>
            <td><span class="cat-badge">{{ e.category }}</span></td>
            <td class="amount">¥{{ Number(e.amount).toLocaleString() }}</td>
            <td>{{ e.date }}</td>
            <td><span class="status-badge" :class="'status-' + e.status">{{ statusText[e.status] }}</span></td>
            <td class="remark">{{ e.remark || '-' }}</td>
            <td>
              <span class="link" @click="detail = e">详情</span>
              <span v-if="e.status === 'pending'" class="link red" @click="del(e.id)">删除</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Detail modal -->
    <div v-if="detail" class="mask" @click.self="detail = null">
      <div class="detail-box">
        <h3>📄 报销详情</h3>
        <div class="detail-row"><span class="dl">商家</span><span class="dv">{{ detail.merchant }}</span></div>
        <div class="detail-row"><span class="dl">金额</span><span class="dv amount-big">¥{{ Number(detail.amount).toLocaleString() }}</span></div>
        <div class="detail-row"><span class="dl">类别</span><span class="cat-badge">{{ detail.category }}</span></div>
        <div class="detail-row"><span class="dl">日期</span><span class="dv">{{ detail.date }}</span></div>
        <div class="detail-row"><span class="dl">状态</span><span class="status-badge" :class="'status-' + detail.status">{{ statusText[detail.status] }}</span></div>
        <div class="detail-row"><span class="dl">备注</span><span class="dv">{{ detail.remark || '无' }}</span></div>
        <div class="detail-row"><span class="dl">提交时间</span><span class="dv muted">{{ detail.createdAt }}</span></div>
        <div v-if="detail.aiRemark" class="ai-remark">⚠ {{ detail.aiRemark }}</div>
        <div v-if="detail.status === 'pending'" class="approve-btns">
          <button class="btn-approve" @click="approve('approved')">✅ 批准</button>
          <button class="btn-reject"  @click="approve('rejected')">❌ 拒绝</button>
        </div>
        <div style="margin-top:16px;text-align:right">
          <button class="btn-close" @click="detail = null">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      keyword: '', statusFilter: '',
      detail: null,
      statusText: { pending: '待审批', approved: '已通过', rejected: '已拒绝' },
      filters: [
        { label: '全部', value: '' },
        { label: '待审批', value: 'pending' },
        { label: '已通过', value: 'approved' },
        { label: '已拒绝', value: 'rejected' },
      ],
    }
  },
  computed: {
    filtered() {
      return this.$store.state.expenses.filter(e => {
        const kw = this.keyword.toLowerCase()
        return (!kw || e.merchant.toLowerCase().includes(kw) || (e.remark || '').toLowerCase().includes(kw))
          && (!this.statusFilter || e.status === this.statusFilter)
      }).reverse()
    },
  },
  methods: {
    del(id) { this.$store.commit('DELETE_EXPENSE', id); this.$store.commit('SHOW_TOAST', '已删除') },
    approve(status) {
      this.$store.commit('UPDATE_STATUS', { id: this.detail.id, status })
      this.$store.commit('SHOW_TOAST', status === 'approved' ? '已批准 ✅' : '已拒绝 ❌')
      this.detail = null
    },
  },
}
</script>

<style scoped>
.toolbar { display: flex; gap: 10px; margin-bottom: 16px; align-items: center; }
.search {
  flex: 1; border: 1px solid #e2e8f0; border-radius: 8px;
  padding: 9px 14px; font-size: 14px; outline: none;
}
.search:focus { border-color: #667eea; }
.filter-btn {
  padding: 9px 14px; border: 1px solid #e2e8f0; border-radius: 8px;
  background: white; font-size: 13px; cursor: pointer; color: #64748b; white-space: nowrap;
}
.filter-btn.active { background: #667eea; color: white; border-color: #667eea; }
.table { width: 100%; border-collapse: collapse; }
.table th { text-align: left; font-size: 12px; color: #94a3b8; font-weight: 500; padding: 10px 12px; border-bottom: 1px solid #e8ecf0; }
.table td { padding: 13px 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #374151; }
.table tr:last-child td { border-bottom: none; }
.table tr:hover td { background: #fafbff; }
.merchant { font-weight: 500; }
.amount   { font-weight: 600; color: #1a1a2e; }
.remark   { color: #64748b; max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.link     { color: #667eea; cursor: pointer; font-size: 13px; margin-right: 8px; }
.link:hover { text-decoration: underline; }
.link.red { color: #ef4444; }
.empty    { text-align: center; padding: 50px 0; color: #94a3b8; font-size: 14px; }

.mask { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.detail-box { background: white; border-radius: 16px; padding: 28px; max-width: 440px; width: 90%; }
.detail-box h3 { font-size: 17px; font-weight: 600; margin-bottom: 16px; }
.detail-row { display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
.detail-row:last-of-type { border-bottom: none; }
.dl { color: #94a3b8; }
.dv { font-weight: 500; }
.muted { color: #94a3b8; font-size: 13px; }
.amount-big { color: #667eea; font-size: 18px; }
.ai-remark { background: #fef3c7; border-radius: 8px; padding: 10px 14px; font-size: 13px; color: #92400e; margin-top: 12px; }
.approve-btns { display: flex; gap: 10px; margin-top: 16px; }
.btn-approve { flex: 1; padding: 11px; background: #10b981; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 500; }
.btn-reject  { flex: 1; padding: 11px; background: #ef4444; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 500; }
.btn-close   { padding: 9px 20px; border: 1px solid #e2e8f0; border-radius: 8px; background: white; cursor: pointer; font-size: 14px; color: #64748b; }
</style>
