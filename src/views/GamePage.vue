<!-- 游戏详情页（/games/xxx/）：从搜索引擎或分享链接进来先看到这里，点“开始玩”进入全屏游戏 -->
<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, Play, Trophy, Swords, Share2 } from 'lucide-vue-next'
import GameIcon from '../components/GameIcon.vue'
import GuideText from '../components/GuideText.vue'
import { GAMES, TAG_LABEL, type Game } from '../data/games'
import { openGame } from '../store'
import { t, type MsgKey } from '../i18n'
import { pathOf, onLink, navigate } from '../router'
import { challengeFor } from '../challenge'
import { openShare, gameUrl } from '../share'
import { localScore } from '../leaderboard'
import { fmt } from '../i18n'
import { content } from '../content'
import { guideHtml } from '../content/types'

const props = defineProps<{ slug: string }>()
const game = computed<Game | undefined>(() => GAMES.find(g => g.slug === props.slug))
const others = computed(() => GAMES.filter(g => g.slug !== props.slug && g.status === 'ready'))
const vs = computed(() => challengeFor(props.slug))
function share() {
  const g = game.value
  if (g) openShare({ game: g, score: g.board ? localScore(g.slug) : 0, url: gameUrl(g.slug) })
}
const howto = computed(() => t(`game.${props.slug}.howto` as MsgKey))
/** 完整攻略（简中、繁中、英文有，其他语言为空） */
const guide = computed(() => {
  const c = content.value, g = c?.games[props.slug]
  return c && g ? guideHtml(g, c.faqTitle, c.note) : ''
})
/** 大家搜这类游戏用的说法（贪吃蛇小游戏在线玩），标题里也有，见 pageMeta.ts */
const seo = computed(() => t(`game.${props.slug}.seo` as MsgKey))
/** 搜索词 · 免费 · 免安装 · …（搜索词里已经有「免费」就不再重复，同 prerender.ts） */
const metaLine = computed(() => {
  const items = t('gp.meta').split(' · ')
  if (seo.value.toLowerCase().includes(items[0].toLowerCase())) items.shift()
  return [seo.value, ...items].join(' · ')
})
</script>

<template>
  <main class="gp wrap">
    <a :href="pathOf({ name: 'home' })" class="gp__back" @click="onLink($event, { name: 'home' })">
      <ArrowLeft :size="18" /> {{ t('info.back') }}
    </a>

    <template v-if="game">
      <section class="gp__hero glass" :style="{ '--c1': game.colors[0], '--c2': game.colors[1] }">
        <div class="gp__art">
          <component :is="game.cover" v-if="game.cover" class="gp__cover" />
          <GameIcon v-else :game="game" :size="120" />
        </div>
        <div class="gp__info">
          <h1>{{ game.title }}</h1>
          <p class="gp__desc">{{ game.desc }}</p>
          <p class="gp__meta">{{ metaLine }}</p>
          <div class="gp__tags">
            <span v-for="tg in game.tags" :key="tg">{{ TAG_LABEL[tg] }}</span>
            <span v-if="game.board"><Trophy :size="12" /> {{ game.board.label }}</span>
          </div>
          <p v-if="vs && !vs.mine" class="gp__vs"><Swords :size="16" /> {{ t('ch.vs', { nick: vs.nick, score: fmt(vs.score) }) }}</p>
          <div class="gp__btns">
            <button v-if="game.status === 'ready'" type="button" class="gp__play" @click="openGame(game.slug)">
              <component :is="vs && !vs.mine ? Swords : Play" :size="20" /> {{ vs && !vs.mine ? t('ch.accept') : t('gp.play') }}
            </button>
            <button type="button" class="gp__share" @click="share"><Share2 :size="18" /> {{ t('share.btn') }}</button>
          </div>
        </div>
      </section>

      <section class="gp__text glass">
        <h2>{{ t('gp.howto') }}</h2>
        <p>{{ howto }}</p>
        <GuideText v-if="guide" :html="guide" />
      </section>

      <section v-if="others.length" class="gp__more">
        <h2>{{ t('gp.more') }}</h2>
        <ul>
          <li v-for="g in others" :key="g.slug">
            <div role="link" tabindex="0" class="gp__card glass" @click="navigate({ name: 'game', slug: g.slug })" @keydown.enter.prevent="navigate({ name: 'game', slug: g.slug })">
              <GameIcon :game="g" :size="48" />
              <span>
                <b>{{ g.title }}</b>
                <small>{{ g.desc }}</small>
              </span>
            </div>
          </li>
        </ul>
      </section>
    </template>
  </main>
</template>

<style scoped>
.gp { position: relative; z-index: 1; padding: 64px 0 0; max-width: 920px; }
.gp__back { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); text-decoration: none; font-weight: 700; }
.gp__back:hover { color: var(--text); }
.gp__hero {
  margin-top: 20px; border-radius: var(--radius); padding: 16px; display: grid; gap: 22px;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: center;
  box-shadow: 0 40px 120px -40px color-mix(in srgb, var(--c2) 60%, transparent);
}
.gp__art {
  position: relative; aspect-ratio: 16 / 10; border-radius: calc(var(--radius) - 6px); overflow: hidden; display: grid; place-items: center;
  background:
    radial-gradient(circle at 50% 120%, color-mix(in srgb, var(--c2) 45%, transparent), transparent 70%),
    linear-gradient(160deg, color-mix(in srgb, var(--c1) 22%, #0e0c1d), #0b0a16);
  border: 1px solid var(--line);
}
.gp__art > :deep(.gp__cover) { position: absolute; inset: 0; }
.gp__info h1 { margin: 0; font-size: clamp(28px, 4.5vw, 44px); font-weight: 900; line-height: 1.15; }
.gp__desc { margin: 10px 0 0; font-size: 17px; line-height: 1.7; color: #ddd8f5; }
.gp__meta { margin: 8px 0 0; color: var(--muted); font-size: 14px; }
.gp__tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.gp__tags span {
  display: inline-flex; align-items: center; gap: 4px; font-size: 12.5px; padding: 3px 10px; border-radius: 999px;
  background: rgba(177,158,239,.14); border: 1px solid rgba(177,158,239,.25);
}
.gp__vs {
  margin: 16px 0 0; display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 14px; font-weight: 700;
  background: rgba(82,39,255,.22); border: 1px solid rgba(255,159,252,.4);
}
.gp__btns { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 18px; }
.gp__btns .gp__play { margin-top: 0; }
.gp__share {
  display: inline-flex; align-items: center; gap: 8px; height: 52px; padding: 0 20px; border-radius: 16px; cursor: pointer;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); font-weight: 700; font-size: 16px;
}
.gp__share:hover { background: rgba(255,255,255,.12); }
.gp__play {
  margin-top: 18px; display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 28px; border-radius: 16px; border: 0;
  background: linear-gradient(120deg, #5227FF, #FF9FFC); color: #fff; font-weight: 900; font-size: 18px; cursor: pointer;
  box-shadow: 0 16px 40px -12px rgba(255,159,252,.7); transition: transform .2s;
}
.gp__play:hover { transform: translateY(-2px) scale(1.03); }
.gp__text { margin-top: 20px; border-radius: var(--radius); padding: 8px 26px 22px; }
.gp__text > h2, .gp__more h2 { font-size: 20px; margin: 18px 0 8px; }
.gp__text > p { margin: 0; color: #cdc8e6; line-height: 1.9; }
.gp__more { margin-top: 12px; }
.gp__more ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
.gp__card { cursor: pointer; display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; text-decoration: none; transition: transform .2s, border-color .2s; }
.gp__card:hover { transform: translateY(-2px); border-color: var(--line-strong); }
.gp__card span { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.gp__card small { color: var(--muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 700px) {
  .gp__hero { grid-template-columns: 1fr; }
}
</style>
