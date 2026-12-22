<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, Dices, Flame, Clock, X } from 'lucide-vue-next'
import SplitText from '../components/vb/SplitText.vue'
import RotatingText from '../components/vb/RotatingText.vue'
import ShinyText from '../components/vb/ShinyText.vue'
import GradientText from '../components/vb/GradientText.vue'
import GooeyNav from '../components/vb/GooeyNav.vue'
import CountUp from '../components/vb/CountUp.vue'
import StarBorder from '../components/vb/StarBorder.vue'
import Magnet from '../components/vb/Magnet.vue'
import FadeContent from '../components/vb/FadeContent.vue'
import GameCard from '../components/GameCard.vue'
import PromoVideo from '../components/PromoVideo.vue'
import HeroBg from '../components/HeroBg.vue'
import GameIcon from '../components/GameIcon.vue'
import GuideText from '../components/GuideText.vue'
import { GAMES, PLAYABLE, TAGS, type Tag } from '../data/games'
import { favorites, recent, openGame } from '../store'
import { t, tl, lang } from '../i18n'
import { content } from '../content'
import { guideHtml } from '../content/types'
import { xmas } from '../christmas'

const tagIndex = ref(0)
const tag = computed<'' | Tag>(() => TAGS[tagIndex.value].key)
const sort = ref<'new' | 'popular'>('new')
const q = ref('')

const list = computed(() => {
  const kw = q.value.trim().toLowerCase()
  const out = GAMES.filter(g =>
    (!tag.value || g.tags.includes(tag.value)) &&
    (!kw || (g.title + g.desc + g.slug).toLowerCase().includes(kw)),
  )
  return out.sort((a, b) => (sort.value === 'new' ? b.added - a.added : b.plays - a.plays))
})

const bySlug = (s: string) => GAMES.find(g => g.slug === s)
const favGames = computed(() => favorites.value.map(bySlug).filter(Boolean) as typeof GAMES)
const recentGames = computed(() => recent.value.map(bySlug).filter(Boolean) as typeof GAMES)

function random() {
  const ready = list.value.filter(g => g.status === 'ready')
  const pool = ready.length ? ready : PLAYABLE
  openGame(pool[Math.floor(Math.random() * pool.length)].slug)
}

const intro = computed(() => (content.value ? guideHtml(content.value.home, content.value.faqTitle) : ''))
</script>

<template>
  <main class="home">
    <!-- Hero：左边文案和按钮，右边宣传片（窄屏时宣传片插在标题和按钮之间） -->
    <section class="hero wrap">
      <HeroBg />
      <FadeContent :blur="true" :duration="900" trigger="mount" class-name="hero__pill">
        <a class="pill glass" href="#games">
          <span class="pill__dot" />
          <ShinyText :key="lang" :text="t('home.pill')" :speed="3" color="#c9c3e6" shine-color="#ffffff" />
        </a>
      </FadeContent>

      <h1 class="hero__title">
        <span class="hero__numbox">
          <SplitText text="915800" tag="span" class-name="hero__num num" :delay="60" :duration="1.1" effect="rise" split-type="chars" trigger="load" hover-effect="wave" />
          <!-- 圣诞帽，戴在最后一个 0 上 -->
          <svg v-if="xmas" class="hero__hat" viewBox="0 0 100 80" aria-hidden="true">
            <path d="M14 60 C20 28 44 6 66 12 C82 17 90 32 92 46 C82 36 76 36 74 40 C80 48 82 56 82 62 Z" fill="#e02b40" />
            <path d="M58 14 C66 22 72 32 74 40 C76 36 82 36 92 46 C90 32 82 17 66 12 Z" fill="#b31c30" />
            <rect x="6" y="56" width="84" height="19" rx="9.5" fill="#fff" />
            <circle cx="92" cy="50" r="8" fill="#fff" />
          </svg>
        </span>
        <GradientText :colors="['#5227FF', '#FF9FFC', '#B19EEF', '#5227FF']" :animation-speed="6" class-name="hero__grad">
          {{ t('site.name') }}
        </GradientText>
      </h1>

      <div class="hero__sub">
        <span>{{ t('home.sub1') }}</span>
        <RotatingText
          :key="lang"
          :texts="tl('home.rot')"
          main-class-name="hero__rot"
          :stagger-duration="0.025"
          stagger-from="last"
          :rotation-interval="2200"
          effect="slide"
        />
        <span v-if="t('home.sub2')">{{ t('home.sub2') }}</span>
      </div>

      <FadeContent :blur="true" :duration="1100" :delay="0.25" trigger="mount" class-name="hero__media">
        <PromoVideo />
        <p class="hero__cap"><span class="hero__cap-eye">{{ t('promo.eyebrow') }}</span>{{ t('promo.title') }}</p>
      </FadeContent>

      <div class="hero__cta">
        <Magnet :padding="60" :magnet-strength="3">
          <StarBorder as="button" color="#FF9FFC" :duration="5" :radius="999" class-name="cta" @click="random">
            <span class="cta__in"><Dices :size="20" /> {{ t('home.random') }}</span>
          </StarBorder>
        </Magnet>
        <a href="#games" class="cta-ghost">{{ t('home.browse') }}</a>
      </div>

      <div class="hero__stats">
        <div class="stat glass">
          <CountUp :to="PLAYABLE.length" :duration="2" class-name="stat__n num" />
          <span class="stat__l">{{ t('home.statPlayable') }}</span>
        </div>
        <div class="stat glass">
          <CountUp :to="100" :from="0" direction="down" :duration="2.2" class-name="stat__n num" />
          <span class="stat__l">{{ t('home.statFree') }}</span>
        </div>
        <div class="stat glass">
          <span class="stat__n num">∞</span>
          <span class="stat__l">{{ t('home.statRestart') }}</span>
        </div>
      </div>
    </section>

    <!-- 收藏 / 最近 -->
    <section v-if="favGames.length" id="favorites" class="wrap shelf">
      <h2 class="h2">{{ t('home.fav') }} <span class="h2__n num">{{ favGames.length }}</span></h2>
      <ul class="row">
        <li v-for="g in favGames" :key="g.slug">
          <button class="mini glass" type="button" @click="openGame(g.slug)">
            <GameIcon :game="g" :size="44" /><span>{{ g.title }}</span>
          </button>
        </li>
      </ul>
    </section>
    <div v-else id="favorites" />

    <section v-if="recentGames.length" id="recent" class="wrap shelf">
      <h2 class="h2">{{ t('home.recent') }}</h2>
      <ul class="row">
        <li v-for="g in recentGames" :key="g.slug">
          <button class="mini glass" type="button" @click="openGame(g.slug)">
            <GameIcon :game="g" :size="44" /><span>{{ g.title }}</span>
          </button>
        </li>
      </ul>
    </section>
    <div v-else id="recent" />

    <!-- 游戏列表 -->
    <section id="games" class="wrap games">
      <div class="games__head">
        <h2 class="h2">{{ t('home.list') }} <span class="h2__n num">{{ list.length }}</span></h2>
        <label class="search glass">
          <Search :size="18" />
          <input v-model="q" type="search" :placeholder="t('home.search')" :aria-label="t('home.search')" />
          <button v-if="q" type="button" class="search__x" :aria-label="t('home.clear')" @click="q = ''"><X :size="16" /></button>
        </label>
      </div>

      <div class="toolbar">
        <div class="tags">
          <GooeyNav
            :key="lang"
            :items="TAGS.map(t => ({ label: t.label }))"
            :active-index="tagIndex"
            :on-change="(i: number) => (tagIndex = i)"
            :colors="['#5227FF', '#FF9FFC', '#B19EEF', '#ffffff']"
            :particle-count="12"
            size="md"
            theme="dark"
          />
        </div>
        <div class="toolbar__right">
          <div class="seg glass" role="group" :aria-label="t('home.sort')">
            <button type="button" :aria-pressed="sort === 'new'" @click="sort = 'new'"><Clock :size="15" /> {{ t('home.new') }}</button>
            <button type="button" :aria-pressed="sort === 'popular'" @click="sort = 'popular'"><Flame :size="15" /> {{ t('home.hot') }}</button>
            <span class="seg__thumb" :data-pos="sort" />
          </div>
          <button type="button" class="dice glass" @click="random"><Dices :size="18" /> {{ t('home.dice') }}</button>
        </div>
      </div>

      <TransitionGroup v-if="list.length" tag="ul" name="grid" class="grid">
        <li v-for="g in list" :key="g.slug"><GameCard :game="g" /></li>
      </TransitionGroup>
      <p v-else class="empty glass">{{ t('home.empty') }}</p>
    </section>

    <!-- 站点介绍、按心情挑游戏、常见问题 -->
    <section v-if="intro" class="wrap intro glass"><GuideText :html="intro" /></section>
  </main>
</template>

<style scoped>
.intro { max-width: 920px; margin-top: 56px; border-radius: var(--radius); padding: 8px 26px 22px; }
.home { position: relative; z-index: 1; }

/* ---------- hero ---------- */
/* 宽屏两栏：左边文案、按钮、数据，右边宣传片；窄屏一栏，宣传片插在标语和按钮之间，手机上第一屏就能看到 */
.hero {
  position: relative;
  min-height: min(100svh, 860px);
  display: grid; align-content: center;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: 'pill' 'title' 'sub' 'media' 'cta' 'stats';
  justify-items: center; text-align: center;
  padding: 92px 0 48px; row-gap: 20px;
}
@media (min-width: 960px) {
  .hero {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    grid-template-areas: 'pill media' 'title media' 'sub media' 'cta media' 'stats media';
    column-gap: clamp(36px, 4.5vw, 64px); row-gap: 22px;
    justify-items: start; text-align: left;
    padding: 104px 0 64px;
  }
  /* 加上 .hero 前缀：这些规则写在基础样式前面，要比后面的居中规则优先 */
  .hero .hero__title { align-items: flex-start; }
  /* 两栏时文案栏只有四成宽，英文「Playground」要跟着视口缩，别顶到视频 */
  .hero .hero__title :deep(.hero__num) { font-size: clamp(88px, 8.6vw, 124px); }
  .hero .hero__title :deep(.hero__grad) { font-size: clamp(44px, 5.4vw, 72px); }
  .hero .hero__sub, .hero .hero__stats, .hero .hero__cta { justify-content: flex-start; }
  .hero :deep(.hero__media) { align-self: center; }
}
/* 首屏内容压在动画背景上面 */
.hero > * { position: relative; z-index: 1; }
.hero :deep(.hero__pill) { grid-area: pill; }
.hero :deep(.hero__media) { grid-area: media; width: 100%; max-width: 760px; }
.pill {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 8px 16px; border-radius: 999px; text-decoration: none; font-size: 13.5px;
}
.pill__dot { width: 8px; height: 8px; border-radius: 50%; background: #5cff9d; box-shadow: 0 0 0 4px rgba(92,255,157,.18); animation: pulse 2s infinite; }
@keyframes pulse { 50% { box-shadow: 0 0 0 8px rgba(92,255,157,0); } }
.hero__title {
  grid-area: title;
  margin: 0; line-height: .95; font-weight: 900;
  display: flex; flex-direction: column; align-items: center; gap: 4px;
}
.hero__numbox { position: relative; display: inline-block; }
.hero__hat { position: absolute; width: 21%; right: -5%; top: 0; translate: 0 -46%; rotate: 14deg; pointer-events: none; filter: drop-shadow(0 4px 8px rgba(0, 0, 0, .35)); animation: hat-on .5s cubic-bezier(.3,1.5,.5,1) 1.3s backwards; }
/* 等数字入场后再戴上 */
@keyframes hat-on { from { opacity: 0; transform: translateY(-40px) rotate(-20deg); } }
@media (prefers-reduced-motion: reduce) { .hero__hat { animation: none; } }
.hero__title :deep(.hero__num) {
  font-size: clamp(64px, 15vw, 124px); letter-spacing: -0.04em; font-weight: 700;
  text-shadow: 0 10px 60px rgba(82,39,255,.45);
}
.hero__title :deep(.hero__grad) { font-size: clamp(38px, 8vw, 76px); letter-spacing: .06em; }
/* 英文等有下伸部（g、y、p）的字母别被裁掉 */
.hero__title :deep(.hero__grad), .hero__title :deep(.hero__grad *) { line-height: 1.15; padding-bottom: .08em; overflow: visible; }
.hero__sub {
  grid-area: sub;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px;
  font-size: clamp(16px, 2vw, 21px); font-weight: 700; color: #ddd8f5;
}
.hero__sub :deep(.hero__rot) {
  display: inline-flex; overflow: hidden; padding: 4px 14px; border-radius: 14px;
  background: linear-gradient(120deg, #5227FF, #FF9FFC); color: #fff;
  box-shadow: 0 10px 30px -8px rgba(255,159,252,.6);
}
.hero__cap {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  margin: 14px 0 0; font-size: 13.5px; font-weight: 700; color: var(--muted);
}
.hero__cap-eye {
  padding: 2px 9px; border-radius: 999px; font-size: 11.5px; letter-spacing: .12em; color: #fff;
  background: linear-gradient(120deg, rgba(82,39,255,.9), rgba(255,159,252,.75));
}
.hero__cta { grid-area: cta; display: flex; align-items: center; gap: 22px; flex-wrap: wrap; justify-content: center; margin-top: 4px; }
:deep(.cta) { cursor: pointer; }
.cta__in { display: inline-flex; align-items: center; gap: 10px; padding: 4px 14px; font-weight: 900; font-size: 17px; }
.cta-ghost { color: var(--muted); text-decoration: none; font-weight: 700; transition: color .2s; }
.cta-ghost:hover { color: var(--text); }
.hero__stats { grid-area: stats; display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.stat { display: flex; align-items: baseline; gap: 7px; padding: 9px 15px; border-radius: 14px; }
.stat :deep(.stat__n), .stat__n { font-size: 22px; font-weight: 700; }
.stat__l { color: var(--muted); font-size: 13.5px; }

/* ---------- shelves ---------- */
.shelf { padding-top: 24px; scroll-margin-top: 24px; }
.h2 { font-size: clamp(22px, 3vw, 30px); font-weight: 900; margin: 0 0 16px; display: flex; align-items: center; gap: 10px; }
.h2__n {
  font-size: 14px; font-weight: 700; padding: 3px 10px; border-radius: 999px;
  background: rgba(255,255,255,.08); border: 1px solid var(--line); color: var(--muted);
}
.row { list-style: none; margin: 0; padding: 0 0 6px; display: flex; gap: 12px; overflow-x: auto; scrollbar-width: none; }
.row::-webkit-scrollbar { display: none; }
.mini {
  display: flex; align-items: center; gap: 12px; white-space: nowrap;
  padding: 8px 18px 8px 8px; border-radius: 18px; cursor: pointer; font-weight: 700;
  transition: transform .2s, border-color .2s;
}
.mini:hover { transform: translateY(-2px); border-color: var(--line-strong); }

/* ---------- games ---------- */
.games { padding-top: 48px; scroll-margin-top: 16px; }
.games__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 8px; }
.games__head .h2 { margin: 0; }
.search {
  display: flex; align-items: center; gap: 10px; padding: 0 14px; height: 46px;
  border-radius: 14px; flex: 1 1 260px; max-width: 360px; color: var(--muted);
  transition: border-color .2s, box-shadow .2s;
}
.search:focus-within { border-color: rgba(255,159,252,.5); box-shadow: 0 0 0 4px rgba(255,159,252,.12); }
.search input { flex: 1; min-width: 0; background: none; border: 0; outline: 0; color: var(--text); font: inherit; font-size: 15px; }
.search input::-webkit-search-cancel-button { display: none; }
.search__x { background: none; border: 0; color: var(--muted); cursor: pointer; display: grid; place-items: center; }

.toolbar { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin: 18px 0 26px; }
.tags { max-width: 100%; overflow-x: auto; scrollbar-width: none; margin-left: -6px; }
.toolbar__right { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.seg { position: relative; display: flex; padding: 4px; border-radius: 14px; }
.seg button {
  position: relative; z-index: 1; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  background: none; border: 0; padding: 8px 14px; cursor: pointer; font-weight: 700; font-size: 14px; color: var(--muted); white-space: nowrap;
  transition: color .25s;
}
.seg button[aria-pressed='true'] { color: #fff; }
.seg__thumb {
  position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc(50% - 4px); border-radius: 10px;
  background: linear-gradient(120deg, rgba(82,39,255,.85), rgba(255,159,252,.7));
  transition: transform .35s cubic-bezier(.2,.8,.2,1);
}
.seg__thumb[data-pos='popular'] { transform: translateX(100%); }
.dice {
  display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border-radius: 14px;
  cursor: pointer; font-weight: 700; transition: transform .2s; white-space: nowrap;
}
.dice:hover { transform: rotate(-4deg) scale(1.04); }

.grid {
  list-style: none; margin: 0; padding: 0;
  display: grid; gap: 18px;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
}
.grid > li { min-width: 0; }
.grid-move, .grid-enter-active, .grid-leave-active { transition: all .45s cubic-bezier(.2,.8,.2,1); }
.grid-enter-from, .grid-leave-to { opacity: 0; transform: scale(.92) translateY(12px); }
.grid-leave-active { position: absolute; visibility: hidden; }
.empty { text-align: center; padding: 48px 16px; border-radius: var(--radius); color: var(--muted); }

@media (max-width: 640px) {
  /* 手机：不再整屏居中，从上往下排，标题、宣传片、按钮都落在底部导航条上方 */
  /* 顶部留出右上角按钮（开关、语言）的位置，不压住标语 */
  .hero { min-height: 0; align-content: start; padding: 114px 0 28px; row-gap: 14px; }
  .hero__title :deep(.hero__num) { font-size: 58px; }
  .hero__title :deep(.hero__grad) { font-size: 36px; }
  .hero__stats { gap: 6px; }
  .pill { font-size: 12.5px; padding: 7px 13px; gap: 8px; }
  .hero__cta { gap: 10px; }
  .cta__in { font-size: 16px; padding: 2px 8px; }
  .cta-ghost { font-size: 14px; }
  .stat { padding: 7px 10px; gap: 5px; border-radius: 12px; }
  .stat :deep(.stat__n), .stat__n { font-size: 18px; }
  .stat__l { font-size: 12px; white-space: nowrap; }
  .hero__cap { margin-top: 10px; font-size: 12.5px; }
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .toolbar__right { width: 100%; justify-content: space-between; }
  .search { max-width: none; }
  .hero__stats { gap: 8px; }
  .stat { padding: 10px 12px; gap: 6px; }
  .stat :deep(.stat__n), .stat__n { font-size: 21px; }
  .stat__l { font-size: 12.5px; }
  .gcard-wrap { min-width: 0; }
}
@media (max-width: 340px) {
  .grid { grid-template-columns: 1fr; }
}
</style>
