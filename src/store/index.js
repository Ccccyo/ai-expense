import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

const DEMO = [
  { id: 1, merchant: '滴滴出行',  category: '交通出行', amount: 89,  date: '2026-06-10', status: 'approved', remark: '客户拜访打车',   createdAt: '2026-06-10 09:30', aiRemark: null },
  { id: 2, merchant: '西贝莜面村', category: '餐饮招待', amount: 368, date: '2026-06-12', status: 'approved', remark: '客户招待午餐',   createdAt: '2026-06-12 14:20', aiRemark: null },
  { id: 3, merchant: '如家酒店',  category: '住宿酒店', amount: 328, date: '2026-06-13', status: 'pending',  remark: '上海出差住宿',   createdAt: '2026-06-13 20:10', aiRemark: null },
  { id: 4, merchant: '高铁票',    category: '交通出行', amount: 553, date: '2026-06-14', status: 'pending',  remark: '北京-上海出差', createdAt: '2026-06-14 08:00', aiRemark: null },
  { id: 5, merchant: '京东商城',  category: '办公用品', amount: 245, date: '2026-06-15', status: 'rejected', remark: '购买打印纸',     createdAt: '2026-06-15 11:30', aiRemark: '请提供正规发票' },
]

function persist(expenses) {
  try { localStorage.setItem('expenses', JSON.stringify(expenses.map(e => ({ ...e, image: null })))) } catch {}
}

export default new Vuex.Store({
  state: {
    expenses:     JSON.parse(localStorage.getItem('expenses') || 'null') || DEMO,
    apiKey:       localStorage.getItem('expense_api_key') || '',
    provider:     localStorage.getItem('expense_provider') || 'anthropic',
    endpoint:     localStorage.getItem('expense_endpoint') || '',
    showApiModal: false,
    toast:        '',
  },
  getters: {
    totalAmount:    s => s.expenses.reduce((n, e) => n + Number(e.amount), 0),
    approvedCount:  s => s.expenses.filter(e => e.status === 'approved').length,
    approvedAmount: s => s.expenses.filter(e => e.status === 'approved').reduce((n, e) => n + Number(e.amount), 0),
    pendingCount:   s => s.expenses.filter(e => e.status === 'pending').length,
    rejectedCount:  s => s.expenses.filter(e => e.status === 'rejected').length,
    recentExpenses: s => [...s.expenses].reverse().slice(0, 5),
    categoryStats: (s, g) => {
      const total = g.totalAmount || 1
      const map = {}
      s.expenses.forEach(e => { map[e.category] = (map[e.category] || 0) + Number(e.amount) })
      const colors = ['#667eea','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#ec4899']
      return Object.entries(map)
        .map(([name, amount], i) => ({ name, amount, pct: Math.round(amount / total * 100), color: colors[i % colors.length] }))
        .sort((a, b) => b.amount - a.amount).slice(0, 6)
    },
  },
  mutations: {
    ADD_EXPENSE(state, expense) {
      state.expenses.push(expense)
      persist(state.expenses)
    },
    UPDATE_STATUS(state, { id, status }) {
      const e = state.expenses.find(e => e.id === id)
      if (e) { e.status = status; persist(state.expenses) }
    },
    DELETE_EXPENSE(state, id) {
      state.expenses = state.expenses.filter(e => e.id !== id)
      persist(state.expenses)
    },
    OPEN_API_MODAL(state)  { state.showApiModal = true },
    CLOSE_API_MODAL(state) { state.showApiModal = false },
    SHOW_TOAST(state, msg) {
      state.toast = msg
    },
    CLEAR_TOAST(state) { state.toast = '' },
    SET_API_CONFIG(state, { apiKey, provider, endpoint }) {
      state.apiKey = apiKey
      state.provider = provider
      state.endpoint = endpoint || ''
      localStorage.setItem('expense_api_key', apiKey)
      localStorage.setItem('expense_provider', provider)
      localStorage.setItem('expense_endpoint', endpoint || '')
    },
  },
})
