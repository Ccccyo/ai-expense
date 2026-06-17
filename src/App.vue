<template>
  <div id="app">
    <AppHeader />
    <div class="layout">
      <AppSidebar />
      <main class="content">
        <router-view />
      </main>
    </div>
    <ApiModal v-if="$store.state.showApiModal" @close="$store.commit('CLOSE_API_MODAL')" />
    <transition name="toast">
      <div v-if="$store.state.toast" class="toast">{{ $store.state.toast }}</div>
    </transition>
  </div>
</template>

<script>
import AppHeader  from './components/AppHeader.vue'
import AppSidebar from './components/AppSidebar.vue'
import ApiModal   from './components/ApiModal.vue'

export default {
  components: { AppHeader, AppSidebar, ApiModal },
  watch: {
    '$store.state.toast'(msg) {
      if (msg) setTimeout(() => this.$store.commit('CLEAR_TOAST'), 2500)
    },
  },
}
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: #f5f6fa;
  color: #1a1a2e;
  min-height: 100vh;
}
#app { display: flex; flex-direction: column; min-height: 100vh; }
.layout { display: flex; flex: 1; }
.content { flex: 1; padding: 24px; overflow-x: hidden; }

.toast {
  position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
  background: #1a1a2e; color: white; padding: 12px 24px;
  border-radius: 10px; font-size: 14px; z-index: 9999;
}
.toast-enter-active, .toast-leave-active { transition: opacity 0.3s, transform 0.3s; }
.toast-enter, .toast-leave-to { opacity: 0; transform: translateX(-50%) translateY(8px); }

/* shared card style */
.card {
  background: white; border-radius: 12px;
  border: 1px solid #e8ecf0; padding: 20px;
  margin-bottom: 16px;
}
.card-title {
  font-size: 15px; font-weight: 600; color: #374151;
  margin-bottom: 18px; display: flex; align-items: center; gap: 8px;
}
.page-title {
  font-size: 20px; font-weight: 600; color: #1a1a2e;
  margin-bottom: 20px; display: flex; align-items: center; gap: 8px;
}
.btn-primary {
  padding: 11px 20px; background: #667eea; color: white;
  border: none; border-radius: 8px; font-size: 14px; font-weight: 500;
  cursor: pointer; transition: background 0.2s;
}
.btn-primary:hover { background: #5b70d6; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.status-badge {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 500;
}
.status-pending  { background: #fef3c7; color: #92400e; }
.status-approved { background: #d1fae5; color: #065f46; }
.status-rejected { background: #fee2e2; color: #991b1b; }
.cat-badge { display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 12px; background: #f0f2ff; color: #667eea; }
.field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.field-item label { display: block; font-size: 12px; color: #94a3b8; margin-bottom: 4px; }
.field-item input, .field-item select, .field-item textarea {
  width: 100%; border: 1px solid #e2e8f0; border-radius: 8px;
  padding: 9px 12px; font-size: 14px; color: #1a1a2e;
  outline: none; transition: border-color 0.15s; background: white;
  font-family: inherit;
}
.field-item input:focus, .field-item select:focus, .field-item textarea:focus { border-color: #667eea; }
.field-item.full { grid-column: 1 / -1; }
</style>
