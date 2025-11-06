import { createRouter, createWebHistory } from 'vue-router'

// 团建活动组织管理系统主页面
const GroupManage = () => import('../views/GroupManage.vue')
// 添加人员页面
const AddMember = () => import('../views/AddMember.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 将根路径重定向到 /index，符合截图路径习惯
    { path: '/', redirect: '/index' },
    { path: '/index', name: 'group-manage', component: GroupManage },
    { path: '/add', name: 'add-member', component: AddMember },
  ],
})

export default router
