<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, Dices, Flame, Clock, X, Play } from 'lucide-vue-next'
import SplitText from '../components/vb/SplitText.vue'
import RotatingText from '../components/vb/RotatingText.vue'
import ShinyText from '../components/vb/ShinyText.vue'
import GradientText from '../components/vb/GradientText.vue'
import GooeyNav from '../components/vb/GooeyNav.vue'
import CountUp from '../components/vb/CountUp.vue'
import StarBorder from '../components/vb/StarBorder.vue'
import Magnet from '../components/vb/Magnet.vue'
import ScrollVelocity from '../components/vb/ScrollVelocity.vue'
import FadeContent from '../components/vb/FadeContent.vue'
import GameCard from '../components/GameCard.vue'
import PromoVideo from '../components/PromoVideo.vue'
import HeroBg from '../components/HeroBg.vue'
import GameIcon from '../components/GameIcon.vue'
import { GAMES, PLAYABLE, TAGS, type Tag } from '../data/games'
import { favorites, recent, openGame } from '../store'
import { t, tl, lang } from '../i18n'

const promo = ref<InstanceType<typeof PromoVideo>>()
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

const marquee = computed(() => [
  GAMES.map(g => g.title).join('  ✦  '),
  tl('home.marquee').join('  ✦  '),
])
</script>

<template>
  <main class="home">
    <!-- Hero -->
    <section class="hero wrap">
      <HeroBg />
      <FadeContent :blur="true" :duration="900" trigger="mount">
        <a class="pill glass" href="#games">
          <span class="pill__dot" />
          <ShinyText :key="lang" :text="t('home.pill')" :speed="3" color="#c9c3e6" shine-color="#ffffff" />
        </a>
      </FadeContent>

      <h1 class="hero__title">
        <SplitText text="915800" tag="span" class-name="hero__num num" :delay="60" :duration="1.1" effect="rise" split-type="chars" trigger="load" hover-effect="wave" />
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

      <div class="hero__cta">
        <Magnet :padding="60" :magnet-strength="3">
          <StarBorder as="button" color="#FF9FFC" :duration="5" :radius="999" class-name="cta" @click="random">
            <span class="cta__in"><Dices :size="20" /> {{ t('home.random') }}</span>
          </StarBorder>
        </Magnet>
        <button type="button" class="cta-ghost cta-video" @click="promo?.start()"><span class="cta-video__ic"><Play :size="12" fill="currentColor" /></span>{{ t('promo.watch') }}</button>
        <a href="#games" class="cta-ghost">{{ t('home.browse') }}</a>
      </div>
    </section>

    <div class="marquee">
      <ScrollVelocity :key="lang" :texts="marquee" :velocity="40" :num-copies="4" font-size="clamp(28px, 5vw, 56px)" :font-weight="900" color="rgba(255,255,255,.9)" outline-alternate fade-edges :gap="24" />
    </div>

    <!-- 宣传片 -->
    <PromoVideo ref="promo" />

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
  </main>
</template>

<style scoped>
.home { position: relative; z-index: 1; }

/* ---------- hero ---------- */
.hero {
  position: relative;
  min-height: min(100svh, 900px);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; padding: 96px 0 64px; gap: 22px;
}
/* 首屏内容压在动画背景上面 */
.hero > * { position: relative; z-index: 1; }
.pill {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 8px 16px; border-radius: 999px; text-decoration: none; font-size: 13.5px;
}
.pill__dot { width: 8px; height: 8px; border-radius: 50%; background: #5cff9d; box-shadow: 0 0 0 4px rgba(92,255,157,.18); animation: pulse 2s infinite; }
@keyframes pulse { 50% { box-shadow: 0 0 0 8px rgba(92,255,157,0); } }
.hero__title {
  margin: 0; line-height: .95; font-weight: 900;
  display: flex; flex-direction: column; align-items: center; gap: 4px;
}
.hero__title :deep(.hero__num) {
  font-size: clamp(72px, 17vw, 200px); letter-spacing: -0.04em; font-weight: 700;
  text-shadow: 0 10px 60px rgba(82,39,255,.45);
}
.hero__title :deep(.hero__grad) { font-size: clamp(44px, 9vw, 104px); letter-spacing: .06em; }
/* 英文等有下伸部（g、y、p）的字母别被裁掉 */
.hero__title :deep(.hero__grad), .hero__title :deep(.hero__grad *) { line-height: 1.15; padding-bottom: .08em; overflow: visible; }
.hero__sub {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px;
  font-size: clamp(17px, 2.4vw, 24px); font-weight: 700; color: #ddd8f5;
}
.hero__sub :deep(.hero__rot) {
  display: inline-flex; overflow: hidden; padding: 4px 14px; border-radius: 14px;
  background: linear-gradient(120deg, #5227FF, #FF9FFC); color: #fff;
  box-shadow: 0 10px 30px -8px rgba(255,159,252,.6);
}
.hero__stats { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; margin-top: 6px; }
.stat { display: flex; align-items: baseline; gap: 8px; padding: 12px 18px; border-radius: 16px; }
.stat :deep(.stat__n), .stat__n { font-size: 26px; font-weight: 700; }
.stat__l { color: var(--muted); font-size: 14px; }
.hero__cta { display: flex; align-items: center; gap: 22px; flex-wrap: wrap; justify-content: center; margin-top: 10px; }
:deep(.cta) { cursor: pointer; }
.cta__in { display: inline-flex; align-items: center; gap: 10px; padding: 4px 14px; font-weight: 900; font-size: 17px; }
.cta-ghost { color: var(--muted); text-decoration: none; font-weight: 700; transition: color .2s; }
.cta-ghost:hover { color: var(--text); }
.cta-video { display: inline-flex; align-items: center; gap: 8px; background: none; border: 0; padding: 0; cursor: pointer; font-size: inherit; }
.cta-video__ic { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; padding-left: 2px; color: #fff; background: linear-gradient(135deg, #5227ff, #ff9ffc); box-shadow: 0 6px 18px -6px rgba(255,159,252,.7); }

.marquee { position: relative; padding: 10px 0 40px; overflow: hidden; }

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
  .hero { padding-top: 72px; }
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
