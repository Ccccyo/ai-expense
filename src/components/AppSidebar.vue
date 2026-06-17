<template>
  <nav class="sidebar">
    <div class="section-title">主菜单</div>
    <router-link
      v-for="item in nav"
      :key="item.path"
      :to="item.path"
      class="nav-item"
      active-class="active"
    >
      <span class="icon">{{ item.icon }}</span>
      {{ item.label }}
    </router-link>
  </nav>
</template>

<script>
export default {
  data() {
    return {
      nav: [
        { path: '/dashboard', icon: '📊', label: '报销概览' },
        { path: '/submit',    icon: '📷', label: '提交报销' },
        { path: '/list',      icon: '📋', label: '报销记录' },
        { path: '/chat',      icon: '🤖', label: 'AI 助手' },
      ],
    }
  },
}
</script>

<style scoped>
.sidebar {
  width: 200px; background: white;
  border-right: 1px solid #e8ecf0;
  padding: 20px 0; flex-shrink: 0;
}
.section-title {
  font-size: 11px; color: #94a3b8; text-transform: uppercase;
  letter-spacing: 0.8px; padding: 0 20px 10px;
}
.nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 11px 20px; color: #64748b; cursor: pointer;
  font-size: 14px; text-decoration: none;
  border-left: 3px solid transparent; transition: all 0.15s;
}
.nav-item:hover { background: #f8f9ff; color: #667eea; }
.nav-item.active { background: #f0f2ff; color: #667eea; border-left-color: #667eea; font-weight: 500; }
.icon { font-size: 16px; width: 20px; text-align: center; }
</style>
