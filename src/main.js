// 全局样式
import './assets/main.css'

// Vue 基本依赖
import { createApp } from 'vue'
import { createPinia } from 'pinia'

// 根组件与路由
import App from './App.vue'
import router from './router'

// 引入 Element Plus 组件库及样式
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'


// 创建应用实例
const app = createApp(App)

// 安装 Pinia（状态管理）
app.use(createPinia())

// 安装路由
app.use(router)

// 安装 Element Plus，并设置中文语言包
app.use(ElementPlus, { locale: zhCn })

// 注册所有 Element Plus 图标为全局组件
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  // 将图标注册为全局组件，使用方式：<el-icon><Edit /></el-icon>
  app.component(key, component)
}

// 挂载应用
app.mount('#app')
