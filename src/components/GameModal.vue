<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { X, Star, Hammer } from 'lucide-vue-next'
import GameIcon from './GameIcon.vue'
import ShinyText from './vb/ShinyText.vue'
import { GAMES, TAG_LABEL } from '../data/games'
import { openSlug, favorites, toggleFav } from '../store'

const game = computed(() => GAMES.find(g => g.slug === openSlug.value))
const fav = computed(() => !!game.value && favorites.value.includes(game.value.slug))
const close = () => (openSlug.value = null)
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="modal">
    <div v-if="game" class="modal" role="dialog" aria-modal="true" :aria-label="game.title" @click.self="close">
      <div class="modal__card glass" :style="{ '--c1': game.colors[0], '--c2': game.colors[1] }">
        <button class="modal__x" type="button" aria-label="关闭" @click="close"><X :size="20" /></button>
        <div class="modal__stage">
          <GameIcon :game="game" :size="120" />
        </div>
        <h3>{{ game.title }}</h3>
        <p class="modal__desc">{{ game.desc }}</p>
        <div v-if="game.tags.length" class="modal__tags">
          <span v-for="t in game.tags" :key="t">{{ TAG_LABEL[t] }}</span>
        </div>
        <div class="modal__soon">
          <Hammer :size="18" />
          <ShinyText text="游戏正在开发中，敬请期待" :speed="2.5" color="#cfc8ef" shine-color="#ffffff" />
        </div>
        <div class="modal__actions">
          <button type="button" class="btn" :data-on="fav || undefined" @click="toggleFav(game.slug)">
            <Star :size="18" :fill="fav ? 'currentColor' : 'none'" /> {{ fav ? '已收藏' : '先收藏' }}
          </button>
          <button type="button" class="btn btn--primary" @click="close">好的</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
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
