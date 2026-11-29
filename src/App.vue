<script setup lang="ts">
import { computed, watch, h } from 'vue'
import { Home, Star, History, Dices, Info, Grid3x3, FerrisWheel, Gift, ScrollText } from 'lucide-vue-next'
import LiquidEther from './components/vb/LiquidEther.vue'
import ClickSpark from './components/vb/ClickSpark.vue'
import Dock from './components/vb/Dock.vue'
import HomeView from './views/HomeView.vue'
import InfoPage from './views/InfoPage.vue'
import GamePage from './views/GamePage.vue'
import { route, navigate, pathOf, onLink } from './router'
import GameModal from './components/GameModal.vue'
import ShareSheet from './components/ShareSheet.vue'
import { PLAYABLE } from './data/games'
import { favorites, recent, openGame } from './store'
import { trackPage } from './analytics'
import { t } from './i18n'
import LangSwitch from './components/LangSwitch.vue'

// 路由见 router.ts（真实网址，方便搜索引擎收录）
const page = computed(() => (route.value.name === 'info' ? route.value.page : route.value.name))
watch(route, () => trackPage())

function goSection(id: string) {
  if (page.value !== 'home') navigate({ name: 'home' })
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
  { icon: icon(Home), label: t('nav.home'), onClick: () => { navigate({ name: 'home' }); window.scrollTo({ top: 0, behavior: 'smooth' }) }, active: page.value === 'home' },
  { icon: icon(Star), label: t('nav.fav'), onClick: () => goSection('favorites'), badge: favorites.value.length || null },
  { icon: icon(History), label: t('nav.recent'), onClick: () => goSection('recent'), badge: recent.value.length || null },
  { separator: true },
  { icon: icon(Dices), label: t('nav.random'), onClick: randomGame },
  { icon: icon(Info), label: t('nav.about'), onClick: () => navigate({ name: 'info', page: 'about' }), active: page.value === 'about' },
])

// 页脚友情链接：新增一项就在这里加一行（label / desc 是 i18n 的 key，tint 是图标底色）
const FRIEND_LINKS = [
  { label: 'footer.pindou', desc: 'footer.pindou.desc', href: '/pindou/', icon: Grid3x3, tint: '#F2306F' },
  { label: 'footer.wheel', desc: 'footer.wheel.desc', href: '/wheel/', icon: FerrisWheel, tint: '#E07A3A' },
  { label: 'footer.blindbox', desc: 'footer.blindbox.desc', href: '/blindbox/', icon: Gift, tint: '#C3362F' },
  { label: 'footer.fortune', desc: 'footer.fortune.desc', href: '/fortune/', icon: ScrollText, tint: '#B9821F' },
] as const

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
    <HomeView v-if="route.name === 'home'" />
    <GamePage v-else-if="route.name === 'game'" :key="route.slug" :slug="route.slug" />
    <InfoPage v-else :page="route.page" />

    <footer class="footer wrap">
      <nav>
        <a :href="pathOf({ name: 'info', page: 'about' })" @click="onLink($event, { name: 'info', page: 'about' })">{{ t('footer.about') }}</a>
        <span>·</span>
        <a :href="pathOf({ name: 'info', page: 'privacy' })" @click="onLink($event, { name: 'info', page: 'privacy' })">{{ t('footer.privacy') }}</a>
        <span>·</span>
        <a :href="pathOf({ name: 'info', page: 'terms' })" @click="onLink($event, { name: 'info', page: 'terms' })">{{ t('footer.terms') }}</a>
      </nav>
      <nav class="friends" :aria-label="t('footer.links')">
        <span class="friends__label">{{ t('footer.links') }}</span>
        <div class="friends__list">
          <a v-for="f in FRIEND_LINKS" :key="f.href" :href="f.href" class="friend glass">
            <span class="friend__icon" :style="{ background: f.tint }"><component :is="f.icon" :size="20" :stroke-width="2" aria-hidden="true" /></span>
            <span class="friend__text">
              <strong>{{ t(f.label) }}</strong>
              <small>{{ t(f.desc) }}</small>
            </span>
          </a>
        </div>
      </nav>
      <p class="num">© {{ new Date().getFullYear() }} 915800.xyz</p>
    </footer>
  </ClickSpark>

  <div class="dock-holder">
    <Dock :items="dockItems" :base-item-size="48" :magnification="68" :panel-height="64" show-badges accent-color="#FF9FFC" badge-color="#5227FF" />
  </div>

  <LangSwitch />
  <GameModal />
  <ShareSheet />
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
.footer .friends { margin-top: 22px; flex-direction: column; align-items: center; gap: 10px; }
.friends__label { font-size: 12px; letter-spacing: .14em; opacity: .6; }
.friends__list {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;
  width: min(620px, 100%);
}
@media (min-width: 1100px) { .friends__list { grid-template-columns: repeat(4, minmax(0, 1fr)); width: 100%; } }
@media (max-width: 520px) { .friends__list { grid-template-columns: minmax(0, 1fr); } }
.friend {
  display: flex; align-items: center; gap: 12px; text-align: left; min-width: 0;
  padding: 10px 16px 10px 10px; border-radius: 16px;
  transition: border-color .2s, transform .2s, color .2s;
}
.friend:hover { border-color: var(--line-strong); transform: translateY(-2px); }
.friend__icon {
  flex: none; width: 40px; height: 40px; border-radius: 12px;
  display: grid; place-items: center; color: #fff;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .18);
}
.friend__text { display: grid; min-width: 0; line-height: 1.35; }
.friend__text strong { color: var(--text); font-size: 14px; font-weight: 700; }
.friend__text small { font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dock-holder {
  position: fixed; left: 0; right: 0; bottom: 14px; z-index: 40;
  display: flex; justify-content: center; pointer-events: none;
}
.dock-holder > :deep(*) { pointer-events: auto; }
</style>
