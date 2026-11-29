// 必须第一个：先从 Cookie 恢复本地数据，再加载其他模块
import './persist'
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { initAnalytics } from './analytics'

createApp(App).mount('#app')
initAnalytics()
