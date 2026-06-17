import Vue from 'vue'
import VueRouter from 'vue-router'
import Dashboard   from '../views/Dashboard.vue'
import Submit      from '../views/Submit.vue'
import ExpenseList from '../views/ExpenseList.vue'
import Chat        from '../views/Chat.vue'

Vue.use(VueRouter)

export default new VueRouter({
  routes: [
    { path: '/',          redirect: '/dashboard' },
    { path: '/dashboard', component: Dashboard },
    { path: '/submit',    component: Submit },
    { path: '/list',      component: ExpenseList },
    { path: '/chat',      component: Chat },
  ],
})
