<script setup lang="ts">
import { computed } from 'vue'
import { Star } from 'lucide-vue-next'
import SpotlightCard from './vb/SpotlightCard.vue'
import GameIcon from './GameIcon.vue'
import { TAG_LABEL, type Game } from '../data/games'
import { favorites, toggleFav, openGame } from '../store'
import { t } from '../i18n'

const props = defineProps<{ game: Game }>()
const fav = computed(() => favorites.value.includes(props.game.slug))
</script>

<template>
  <SpotlightCard
    class-name="gcard"
    :spotlight-color="game.colors[1] + '55'"
    :spotlight-size="320"
    :border-glow="0.8"
    theme="dark"
  >
    <!-- 不用 <a href>：鼠标悬停时浏览器角落不显示网址（给搜索引擎的链接在构建生成的静态页和 sitemap 里） -->
    <div
      role="link"
      tabindex="0"
      class="gcard__link"
      :aria-label="game.title"
      @click="openGame(game.slug)"
      @keydown.enter.prevent="openGame(game.slug)"
    >
      <span class="gcard__art" :style="{ '--c1': game.colors[0], '--c2': game.colors[1] }">
        <component :is="game.cover" v-if="game.cover" class="gcard__cover" />
        <GameIcon v-else :game="game" :size="76" />
        <span v-if="game.status === 'dev'" class="gcard__badge gcard__badge--dev">{{ t('card.dev') }}</span>
        <span v-else class="gcard__badge gcard__badge--play">{{ t('card.play') }}</span>
      </span>
      <span class="gcard__body">
        <span class="gcard__title">{{ game.title }}</span>
        <span class="gcard__desc">{{ game.desc }}</span>
        <span v-if="game.tags.length" class="gcard__tags">
          <span v-for="tg in game.tags" :key="tg" class="gcard__tag">{{ TAG_LABEL[tg] }}</span>
        </span>
      </span>
    </div>
    <button
      type="button"
      class="gcard__fav"
      :data-on="fav || undefined"
      :aria-pressed="fav"
      :aria-label="fav ? t('fav.remove') : t('fav.add')"
      @click.stop="toggleFav(game.slug)"
    >
      <Star :size="18" :fill="fav ? 'currentColor' : 'none'" />
    </button>
  </SpotlightCard>
</template>

<style scoped>
.gcard {
  border-radius: var(--radius) !important;
  padding: 0 !important;
  height: 100%;
  background-color: rgba(16, 14, 30, 0.62) !important;
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  transition: transform .35s cubic-bezier(.2,.8,.2,1);
}
.gcard:hover { transform: translateY(-4px); }
/* 键盘 Tab 选中时有描边 */
.gcard__link:focus-visible { box-shadow: inset 0 0 0 2px var(--accent-2); }
.gcard__link {
  cursor: pointer; outline: none; border-radius: var(--radius);
  position: relative; z-index: 2;
  display: flex; flex-direction: column; height: 100%;
  text-decoration: none; color: inherit;
}
.gcard__art {
  position: relative;
  display: grid; place-items: center;
  aspect-ratio: 16 / 10;
  margin: 10px 10px 0;
  border-radius: calc(var(--radius) - 8px);
  background:
    radial-gradient(circle at 50% 120%, color-mix(in srgb, var(--c2) 45%, transparent), transparent 70%),
    linear-gradient(160deg, color-mix(in srgb, var(--c1) 22%, #0e0c1d), #0b0a16);
  border: 1px solid var(--line);
  overflow: hidden;
}
.gcard__art::before {
  content: ''; position: absolute; inset: 0;
  background-image: radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px);
  background-size: 14px 14px;
  mask-image: radial-gradient(circle at 50% 50%, #000 20%, transparent 75%);
}
/* 动图铺满整个预览区，悬停时放大一点 */
.gcard__art > :deep(.gcard__cover) { position: absolute; inset: 0; transition: transform .5s cubic-bezier(.2,.8,.2,1); }
.gcard:hover .gcard__art > :deep(.gcard__cover) { transform: scale(1.06); }
.gcard__art :deep(.gicon) { transition: transform .5s cubic-bezier(.2,.8,.2,1); }
.gcard:hover .gcard__art :deep(.gicon) { transform: scale(1.1) rotate(-6deg); }
.gcard__badge {
  position: absolute; left: 10px; bottom: 10px;
  font-size: 11px; font-weight: 700; letter-spacing: .08em;
  padding: 4px 9px; border-radius: 999px;
  background: rgba(0,0,0,.45); border: 1px solid var(--line-strong); color: #fff;
  backdrop-filter: blur(6px);
}
.gcard__badge--play { background: rgba(92,255,157,.16); border-color: rgba(92,255,157,.45); color: #b9ffd6; }
.gcard__badge--dev { background: rgba(255,200,90,.16); border-color: rgba(255,200,90,.45); color: #ffe0a3; }
.gcard__body { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px 18px; flex: 1; }
.gcard__title { font-weight: 900; font-size: 17px; letter-spacing: .01em; }
.gcard__desc { font-size: 13.5px; line-height: 1.6; color: var(--muted); }
.gcard__tags { display: flex; gap: 6px; margin-top: auto; padding-top: 6px; flex-wrap: wrap; }
.gcard__tag {
  font-size: 11.5px; padding: 3px 9px; border-radius: 999px;
  background: rgba(177,158,239,.12); color: #d9d0ff; border: 1px solid rgba(177,158,239,.22);
}
.gcard__fav {
  position: absolute; z-index: 3; top: 18px; right: 18px;
  width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center;
  border: 1px solid var(--line-strong); background: rgba(10,9,20,.55); color: #fff;
  backdrop-filter: blur(8px); cursor: pointer; transition: transform .2s, color .2s, background .2s;
}
@media (max-width: 640px) {
  .gcard__body { padding: 10px 12px 14px; }
  .gcard__title { font-size: 15px; }
  .gcard__desc { font-size: 12.5px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .gcard__fav { top: 14px; right: 14px; width: 30px; height: 30px; border-radius: 10px; }
  .gcard__art :deep(.gicon) { width: 56px; height: 56px; }
  .gcard__badge { left: 8px; bottom: 8px; font-size: 10.5px; padding: 3px 7px; }
}
.gcard__fav:hover { transform: scale(1.08); }
.gcard__fav[data-on] { color: #ffd76a; background: rgba(255,215,106,.14); border-color: rgba(255,215,106,.4); }
</style>
