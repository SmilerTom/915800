<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import SplitText from '../components/vb/SplitText.vue'
import FadeContent from '../components/vb/FadeContent.vue'

defineProps<{ page: 'about' | 'privacy' | 'terms' }>()
const TITLES = { about: '关于本站 · 联系我们', privacy: '隐私政策', terms: '用户协议' }
</script>

<template>
  <main class="info wrap">
    <a href="#" class="back"><ArrowLeft :size="18" /> 返回首页</a>
    <SplitText :key="page" :text="TITLES[page]" tag="h1" class-name="info__h1" split-type="chars" :delay="30" trigger="load" text-align="left" />
    <FadeContent :key="page" :blur="true" trigger="mount" :duration="800">
      <article class="info__card glass">
        <template v-if="page === 'about'">
          <h2>关于本站</h2>
          <p>「915800 游乐场」是一个收录原创网页小游戏的个人站点。所有游戏免安装、免注册，手机和电脑打开浏览器就能玩。</p>
          <p>这里专注于简单好上手的解压小游戏，正在一款一款慢慢做出来。</p>
          <h2>运营者</h2>
          <p>915800.xyz</p>
          <h2>联系我们</h2>
          <p>意见、建议或 Bug 反馈，欢迎通过邮件联系（邮箱待补充）。</p>
        </template>
        <template v-else-if="page === 'privacy'">
          <h2>收集的信息</h2>
          <p>本站不要求注册，也不收集姓名、手机号等个人信息。</p>
          <h2>排行榜</h2>
          <p>为了显示排行榜，本站会把你的游戏分数、你设置的昵称，以及浏览器里随机生成的匿名玩家编号保存到我们的数据库（由 Supabase 提供服务）。昵称会公开显示在排行榜上，请不要使用真实姓名等个人信息。</p>
          <h2>本地存储</h2>
          <p>「收藏」「最近玩过」只保存在你当前设备的浏览器（localStorage）中，清除浏览器数据即可删除。游戏计数（如功德数）除了保存在本机，也会作为排行榜分数上传。</p>
          <h2>第三方服务</h2>
          <p>本站使用 Google Fonts 加载字体。</p>
          <p>本站使用 Google Analytics 统计访问情况（如访问量、来源、打开了哪些游戏），帮助我们改进网站。Google Analytics 会使用 Cookie 收集匿名的使用数据，不包含你的姓名或联系方式。你可以安装 <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google Analytics 停用插件</a> 来拒绝统计。</p>
          <p>本站使用 Google AdSense 展示广告。Google 等第三方供应商会使用 Cookie，根据你之前访问本站或其他网站的情况投放广告。你可以在 <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google 广告设置</a> 中关闭个性化广告，详情见 <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google 广告政策</a>。</p>
        </template>
        <template v-else>
          <h2>使用说明</h2>
          <p>本站游戏可免费游玩，仅供个人娱乐使用。</p>
          <h2>免责声明</h2>
          <p>本站尽力保证游戏正常运行，但不对因使用本站造成的任何损失承担责任。内容可能随时调整或下线。</p>
        </template>
      </article>
    </FadeContent>
  </main>
</template>

<style scoped>
.info { position: relative; z-index: 1; padding: 64px 0 0; max-width: 760px; }
.back { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); text-decoration: none; font-weight: 700; }
.back:hover { color: var(--text); }
.info :deep(.info__h1) { font-size: clamp(30px, 5vw, 48px); font-weight: 900; margin: 22px 0 24px; }
.info__card { border-radius: var(--radius); padding: 8px 28px 24px; }
h2 { font-size: 18px; margin: 24px 0 8px; }
p { color: #cdc8e6; line-height: 1.85; margin: 0; }
</style>
