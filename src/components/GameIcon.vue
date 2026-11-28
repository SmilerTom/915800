<script setup lang="ts">
import type { Game } from '../data/games'
defineProps<{ game: Game; size?: number }>()
</script>

<template>
  <span
    class="gicon"
    :style="{
      '--c1': game.colors[0],
      '--c2': game.colors[1],
      '--s': (size ?? 64) + 'px',
    }"
    aria-hidden="true"
  >
    <component :is="game.icon" :size="Math.round((size ?? 64) * 0.48)" :stroke-width="2" />
  </span>
</template>

<style scoped>
.gicon {
  position: relative; flex: none;
  width: var(--s); height: var(--s);
  border-radius: calc(var(--s) * 0.3);
  display: grid; place-items: center;
  color: #fff;
  background: linear-gradient(135deg, var(--c1), var(--c2));
  box-shadow: 0 10px 30px -8px color-mix(in srgb, var(--c2) 70%, transparent), inset 0 1px 0 rgba(255,255,255,.45);
  overflow: hidden;
}
.gicon::after {
  content: ''; position: absolute; inset: 0;
  background: radial-gradient(circle at 30% 20%, rgba(255,255,255,.55), transparent 55%);
  mix-blend-mode: soft-light;
}
.gicon :deep(svg) { position: relative; z-index: 1; filter: drop-shadow(0 2px 4px rgba(0,0,0,.25)); }
</style>
