// 必须第一个：先从 Cookie 恢复本地数据，再加载其他模块
import './persist'
import { createApp } from 'vue'
// 页面标题 / 描述要在 App（以及里面的 trackPage）之前设置好
import './pageMeta'
import './style.css'
import App from './App.vue'
import { initAnalytics } from './analytics'
import { initTicker } from './ticker'

createApp(App).mount('#app')
initAnalytics()
initTicker()
