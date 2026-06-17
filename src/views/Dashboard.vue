<template>
  <div>
    <div class="page-title"><span>📊</span> 报销概览</div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-label">本月报销总额</div>
        <div class="stat-value">¥{{ totalAmount.toLocaleString() }}</div>
        <div class="stat-sub">共 {{ expenses.length }} 笔报销</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-label">已审批通过</div>
        <div class="stat-value">{{ approvedCount }}</div>
        <div class="stat-sub">金额 ¥{{ approvedAmount.toLocaleString() }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">⏳</div>
        <div class="stat-label">待审批</div>
        <div class="stat-value">{{ pendingCount }}</div>
        <div class="stat-sub">等待处理</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">❌</div>
        <div class="stat-label">已拒绝</div>
        <div class="stat-value">{{ rejectedCount }}</div>
        <div class="stat-sub">需重新提交</div>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <div class="card-title">📂 费用分类</div>
        <div v-for="c in categoryStats" :key="c.name" class="cat-row">
          <div class="cat-meta">
            <span>{{ c.name }}</span>
            <span class="cat-val">¥{{ c.amount.toLocaleString() }} <span class="cat-pct">({{ c.pct }}%)</span></span>
          </div>
          <div class="bar-bg">
            <div class="bar-fill" :style="{ width: c.pct + '%', background: c.color }"></div>
          </div>
        </div>
        <div v-if="!categoryStats.length" class="empty">暂无数据</div>
      </div>

      <div class="card">
        <div class="card-title">🕐 最近报销</div>
        <div v-if="!recentExpenses.length" class="empty">暂无记录</div>
        <div v-for="e in recentExpenses" :key="e.id" class="recent-row">
          <div>
            <div class="recent-merchant">{{ e.merchant }}</div>
            <div class="recent-meta">{{ e.date }} · {{ e.category }}</div>
          </div>
          <div style="text-align:right">
            <div class="recent-amount">¥{{ Number(e.amount).toLocaleString() }}</div>
            <span class="status-badge" :class="'status-' + e.status">{{ statusText[e.status] }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex'
export default {
  data() {
    return { statusText: { pending: '待审批', approved: '已通过', rejected: '已拒绝' } }
  },
  computed: {
    ...mapState(['expenses']),
    ...mapGetters(['totalAmount','approvedCount','approvedAmount','pendingCount','rejectedCount','recentExpenses','categoryStats']),
  },
}
</script>

<style scoped>
.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 20px; }
.stat-card {
  background: white; border-radius: 12px; border: 1px solid #e8ecf0;
  padding: 18px; min-width: 0;
}
.stat-icon { font-size: 22px; margin-bottom: 10px; }
.stat-label { font-size: 12px; color: #94a3b8; margin-bottom: 6px; }
.stat-value { font-size: 26px; font-weight: 600; color: #1a1a2e; margin-bottom: 2px; }
.stat-sub { font-size: 12px; color: #64748b; }

.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

.cat-row { margin-bottom: 14px; }
.cat-meta { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 5px; }
.cat-val { font-weight: 500; }
.cat-pct { color: #94a3b8; }
.bar-bg { height: 6px; background: #f1f5f9; border-radius: 10px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 10px; transition: width 0.5s; }

.recent-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 0; border-bottom: 1px solid #f1f5f9;
}
.recent-row:last-child { border-bottom: none; }
.recent-merchant { font-size: 14px; font-weight: 500; color: #374151; }
.recent-meta { font-size: 12px; color: #94a3b8; margin-top: 2px; }
.recent-amount { font-weight: 600; color: #1a1a2e; margin-bottom: 3px; }
.empty { color: #94a3b8; font-size: 14px; padding: 20px 0; text-align: center; }
</style>
