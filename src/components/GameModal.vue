<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { X, Star, Hammer, ArrowLeft, Trophy, Share2 } from 'lucide-vue-next'
import GameIcon from './GameIcon.vue'
import Leaderboard from './Leaderboard.vue'
import ChallengePanel from './ChallengePanel.vue'
import { canChallenge } from '../challenge'
import { openShare, gameUrl } from '../share'
import { localScore } from '../leaderboard'
import { t } from '../i18n'
import ShinyText from './vb/ShinyText.vue'
import { GAMES, TAG_LABEL } from '../data/games'
import { openSlug, favorites, toggleFav, closeGame } from '../store'

const game = computed(() => GAMES.find(g => g.slug === openSlug.value))
const playable = computed(() => game.value?.status === 'ready' && !!game.value.load)
const Play = computed(() => (playable.value ? defineAsyncComponent(game.value!.load!) : null))
const fav = computed(() => !!game.value && favorites.value.includes(game.value.slug))
const showBoard = ref(false)
const close = () => closeGame()
const share = () => game.value && openShare({ game: game.value, score: game.value.board ? localScore(game.value.slug) : 0, url: gameUrl(game.value.slug) })
// Esc 先关榜单，再关游戏
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (showBoard.value ? (showBoard.value = false) : close())
watch(openSlug, () => (showBoard.value = false))
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
// 游戏全屏时锁住页面滚动
watch(playable, on => (document.documentElement.style.overflow = on ? 'hidden' : ''))
</script>

<template>
  <Transition name="modal">
    <!-- 可玩：全屏游戏 -->
    <div v-if="game && playable" class="player" :class="{ 'player--wide': game.wide }" role="dialog" aria-modal="true" :aria-label="game.title">
      <header class="player__bar">
        <button type="button" class="player__btn" :aria-label="t('player.back')" @click="close"><ArrowLeft :size="18" /><span class="player__label">{{ t('player.back') }}</span></button>
        <span class="player__title"><GameIcon :game="game" :size="30" /> <span class="player__name">{{ game.title }}</span></span>
        <button v-if="game.board" type="button" class="player__btn" :aria-label="t('player.boardAria')" @click="showBoard = true">
          <Trophy :size="18" /><span class="player__label">{{ t('player.board') }}</span>
        </button>
        <button type="button" class="player__btn" :aria-label="t('share.btn')" @click="share">
          <Share2 :size="18" /><span class="player__label">{{ t('share.btn') }}</span>
        </button>
        <button
          type="button"
          class="player__btn"
          :data-on="fav || undefined"
          :aria-label="fav ? t('fav.remove') : t('fav.add')"
          @click="toggleFav(game.slug)"
        >
          <Star :size="18" :fill="fav ? 'currentColor' : 'none'" />
        </button>
      </header>
      <ChallengePanel v-if="canChallenge(game.slug)" :key="game.slug" :game="game" part="banner" />
      <div class="player__stage">
        <component :is="Play" :key="game.slug" />
        <ChallengePanel v-if="canChallenge(game.slug)" :key="game.slug" :game="game" part="card" />
      </div>
      <Leaderboard v-if="showBoard && game.board" :game="game" @close="showBoard = false" />
    </div>

    <!-- 开发中：介绍卡片 -->
    <div v-else-if="game" class="modal" role="dialog" aria-modal="true" :aria-label="game.title" @click.self="close">
      <div class="modal__card glass" :style="{ '--c1': game.colors[0], '--c2': game.colors[1] }">
        <button class="modal__x" type="button" :aria-label="t('common.close')" @click="close"><X :size="20" /></button>
        <div class="modal__stage">
          <component :is="game.cover" v-if="game.cover" class="modal__cover" />
          <GameIcon v-else :game="game" :size="120" />
        </div>
        <h3>{{ game.title }}</h3>
        <p class="modal__desc">{{ game.desc }}</p>
        <div v-if="game.tags.length" class="modal__tags">
          <span v-for="t in game.tags" :key="t">{{ TAG_LABEL[t] }}</span>
        </div>
        <div class="modal__soon">
          <Hammer :size="18" />
          <ShinyText :text="t('modal.dev')" :speed="2.5" color="#cfc8ef" shine-color="#ffffff" />
        </div>
        <div class="modal__actions">
          <button type="button" class="btn" :data-on="fav || undefined" @click="toggleFav(game.slug)">
            <Star :size="18" :fill="fav ? 'currentColor' : 'none'" /> {{ fav ? t('modal.faved') : t('modal.favFirst') }}
          </button>
          <button type="button" class="btn btn--primary" @click="close">{{ t('modal.ok') }}</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* ---------- 全屏游戏 ---------- */
.player {
  position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column;
  background: radial-gradient(ellipse at 50% 0%, #1b1535, #07060f 70%);
  padding: max(12px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom));
}
.player__bar { display: flex; align-items: center; gap: 12px; margin: 0 auto 12px; width: min(960px, 100%); }
.player__title { min-width: 0; flex: 1; display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 900; font-size: 18px; }
.player__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer; font-weight: 700;
}
.player__btn:hover { background: rgba(255,255,255,.12); }
.player__btn[data-on] { color: #ffd76a; border-color: rgba(255,215,106,.4); }
.player__label { font-size: 14px; white-space: nowrap; }
.player__name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.player__btn { white-space: nowrap; flex: none; }
@media (max-width: 480px) { .player__label { display: none; } }
.player__stage { position: relative; flex: 1; min-height: 0; width: min(960px, 100%); margin: 0 auto; }
.player--wide .player__bar, .player--wide .player__stage { width: 100%; }

/* ---------- 开发中卡片 ---------- */
.modal {
  position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 16px;
  background: rgba(5, 4, 12, .6); backdrop-filter: blur(6px);
}
.modal__card {
  position: relative; width: min(440px, 100%); border-radius: 28px; padding: 22px 22px 24px; text-align: center;
  background: var(--surface-strong); box-shadow: 0 40px 120px -20px color-mix(in srgb, var(--c2) 50%, transparent);
}
.modal__x {
  position: absolute; top: 14px; right: 14px; width: 38px; height: 38px; border-radius: 12px; z-index: 2;
  display: grid; place-items: center; background: rgba(0,0,0,.35); border: 1px solid var(--line); cursor: pointer;
}
.modal__stage {
  display: grid; place-items: center; aspect-ratio: 16/9; border-radius: 20px; margin-bottom: 18px;
  background:
    radial-gradient(circle at 50% 120%, color-mix(in srgb, var(--c2) 55%, transparent), transparent 70%),
    linear-gradient(160deg, color-mix(in srgb, var(--c1) 25%, #0e0c1d), #0b0a16);
  border: 1px solid var(--line);
}
.modal__stage { position: relative; overflow: hidden; }
.modal__stage > :deep(.modal__cover) { position: absolute; inset: 0; }
.modal__stage :deep(.gicon) { animation: bob 3s ease-in-out infinite; }
@keyframes bob { 50% { transform: translateY(-8px) rotate(-4deg); } }
h3 { margin: 0; font-size: 24px; font-weight: 900; }
.modal__desc { color: var(--muted); margin: 8px 0 0; line-height: 1.7; }
.modal__tags { display: flex; gap: 6px; justify-content: center; margin-top: 12px; }
.modal__tags span { font-size: 12px; padding: 3px 10px; border-radius: 999px; background: rgba(177,158,239,.14); border: 1px solid rgba(177,158,239,.25); }
.modal__soon {
  display: flex; align-items: center; justify-content: center; gap: 8px; margin: 18px 0 0;
  padding: 12px; border-radius: 14px; background: rgba(255,255,255,.05); border: 1px dashed var(--line-strong); font-weight: 700;
}
.modal__actions { display: flex; gap: 10px; margin-top: 16px; }
.btn {
  flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 46px; border-radius: 14px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.05); cursor: pointer; font-weight: 700;
}
.btn[data-on] { color: #ffd76a; border-color: rgba(255,215,106,.4); }
.btn--primary { border: 0; background: linear-gradient(120deg, #5227FF, #FF9FFC); color: #fff; }
.modal-enter-active, .modal-leave-active { transition: opacity .3s; }
.modal-enter-active .modal__card, .modal-leave-active .modal__card { transition: transform .4s cubic-bezier(.2,.9,.25,1.2); }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal__card, .modal-leave-to .modal__card { transform: scale(.9) translateY(20px); }
</style>
