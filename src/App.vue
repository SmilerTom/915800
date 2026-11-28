<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, h } from 'vue'
import { Home, Star, History, Dices, Info } from 'lucide-vue-next'
import LiquidEther from './components/vb/LiquidEther.vue'
import ClickSpark from './components/vb/ClickSpark.vue'
import Dock from './components/vb/Dock.vue'
import HomeView from './views/HomeView.vue'
import InfoPage from './views/InfoPage.vue'
import GameModal from './components/GameModal.vue'
import { PLAYABLE } from './data/games'
import { favorites, recent, openGame } from './store'
import { trackPage } from './analytics'
import { t } from './i18n'
import LangSwitch from './components/LangSwitch.vue'

// 极简 hash 路由：#/about #/privacy #/terms，其余为首页
const hash = ref(location.hash)
const onHash = () => {
  const prev = page.value
  hash.value = location.hash
  window.scrollTo({ top: 0 })
  if (page.value !== prev) trackPage()
}
onMounted(() => window.addEventListener('hashchange', onHash))
onBeforeUnmount(() => window.removeEventListener('hashchange', onHash))
const page = computed(() => {
  const m = hash.value.match(/^#\/(about|privacy|terms)$/)
  return m ? (m[1] as 'about' | 'privacy' | 'terms') : 'home'
})

function goSection(id: string) {
  if (page.value !== 'home') location.hash = ''
  requestAnimationFrame(() =>
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30),
  )
}
function randomGame() {
  const g = PLAYABLE[Math.floor(Math.random() * PLAYABLE.length)]
  openGame(g.slug)
}

const icon = (C: any) => () => h(C, { size: 22, strokeWidth: 2 })
const dockItems = computed(() => [
  { icon: icon(Home), label: t('nav.home'), onClick: () => { location.hash = ''; window.scrollTo({ top: 0, behavior: 'smooth' }) }, active: page.value === 'home' },
  { icon: icon(Star), label: t('nav.fav'), onClick: () => goSection('favorites'), badge: favorites.value.length || null },
  { icon: icon(History), label: t('nav.recent'), onClick: () => goSection('recent'), badge: recent.value.length || null },
  { separator: true },
  { icon: icon(Dices), label: t('nav.random'), onClick: randomGame },
  { icon: icon(Info), label: t('nav.about'), onClick: () => { location.hash = '#/about' }, active: page.value === 'about' },
])

const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
</script>

<template>
  <div class="bg" aria-hidden="true">
    <LiquidEther
      v-if="!reduced"
      :colors="['#5227FF', '#FF9FFC', '#B19EEF']"
      :mouse-force="20"
      :cursor-size="100"
      :resolution="0.5"
      auto-demo
      :auto-speed="0.5"
      :auto-intensity="2.2"
      :style="{ width: '100%', height: '100%' }"
    />
    <div class="bg__veil" />
  </div>

  <ClickSpark :spark-color="['#FF9FFC', '#B19EEF', '#ffffff']" :spark-size="12" :spark-radius="22" :spark-count="10" :duration="450" :style="{ minHeight: '100vh', display: 'block' }">
    <HomeView v-if="page === 'home'" />
    <InfoPage v-else :page="page" />

    <footer class="footer wrap">
      <nav>
        <a href="#/about">{{ t('footer.about') }}</a>
        <span>·</span>
        <a href="#/privacy">{{ t('footer.privacy') }}</a>
        <span>·</span>
        <a href="#/terms">{{ t('footer.terms') }}</a>
      </nav>
      <p class="num">© {{ new Date().getFullYear() }} 915800.xyz</p>
    </footer>
  </ClickSpark>

  <div class="dock-holder">
    <Dock :items="dockItems" :base-item-size="48" :magnification="68" :panel-height="64" show-badges accent-color="#FF9FFC" badge-color="#5227FF" />
  </div>

  <LangSwitch />
  <GameModal />
</template>

<style scoped>
.bg { position: fixed; inset: 0; z-index: 0; pointer-events: auto; }
.bg__veil {
  position: absolute; inset: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 80% 60% at 50% 0%, transparent 0%, rgba(7, 6, 15, 0.2) 60%, rgba(7, 6, 15, 0.7) 100%),
    linear-gradient(to bottom, rgba(7, 6, 15, 0) 0%, rgba(7, 6, 15, 0.45) 55%, rgba(7, 6, 15, 0.82) 100%);
}
:deep(.click-spark), :deep([class*='click-spark']) { position: relative; z-index: 1; }
.footer {
  position: relative; z-index: 1;
  padding: 48px 0 140px; text-align: center; color: var(--muted); font-size: 14px;
}
.footer nav { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.footer a { text-decoration: none; transition: color .2s; }
.footer a:hover { color: var(--text); }
.footer p { margin: 14px 0 0; opacity: .7; }
.dock-holder {
  position: fixed; left: 0; right: 0; bottom: 14px; z-index: 40;
  display: flex; justify-content: center; pointer-events: none;
}
.dock-holder > :deep(*) { pointer-events: auto; }
</style>
