<!-- 一张扑克牌：c = 点数×4 + 花色；back 显示牌背。大小跟随 --cw，翻开时有翻转动画 -->
<script setup lang="ts">
import { computed } from 'vue'
import { RANK_TXT, SUIT_TXT, rankOf, suitOf } from './poker'

const props = defineProps<{ c?: number; back?: boolean }>()
const rank = computed(() => RANK_TXT[rankOf(props.c ?? 0)])
const suit = computed(() => SUIT_TXT[suitOf(props.c ?? 0)])
const red = computed(() => suitOf(props.c ?? 0) % 2 === 1)
</script>

<template>
  <span class="card" :class="back ? 'is-back' : ['is-face', { red }]">
    <template v-if="!back">
      <span class="card__corner"><b>{{ rank }}</b><i>{{ suit }}</i></span>
      <span class="card__pip">{{ suit }}</span>
    </template>
  </span>
</template>

<style scoped>
.card {
  --w: var(--cw, 56px);
  position: relative; display: inline-block; flex: none; width: var(--w); aspect-ratio: 5 / 7;
  border-radius: calc(var(--w) * .1); overflow: hidden;
  box-shadow: 0 calc(var(--w) * .06) calc(var(--w) * .18) rgba(0, 0, 0, .5);
}
.is-face {
  background: linear-gradient(160deg, #ffffff, #eef0f6);
  color: #15151f; animation: flip .45s cubic-bezier(.2, .9, .3, 1.2);
}
.is-face.red { color: #e0233f; }
.card__corner {
  position: absolute; left: 7%; top: 4%; display: flex; flex-direction: column; align-items: center; line-height: .95;
  font-family: "Helvetica Neue", Arial, sans-serif;
}
.card__corner b { font-size: calc(var(--w) * .34); font-weight: 900; letter-spacing: -.04em; }
.card__corner i { font-style: normal; font-size: calc(var(--w) * .26); }
.card__pip {
  position: absolute; right: 8%; bottom: 2%; font-size: calc(var(--w) * .58); line-height: 1;
  filter: drop-shadow(0 1px 0 rgba(0, 0, 0, .12));
}
.is-back {
  background:
    radial-gradient(circle at 50% 50%, rgba(255, 215, 120, .35) 0 14%, transparent 15%),
    repeating-linear-gradient(45deg, rgba(255, 255, 255, .09) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(255, 255, 255, .09) 0 2px, transparent 2px 6px),
    linear-gradient(160deg, #6a2cff, #2a0d72);
  box-shadow: inset 0 0 0 calc(var(--w) * .05) rgba(255, 255, 255, .85), inset 0 0 0 calc(var(--w) * .07) #6a2cff, 0 calc(var(--w) * .06) calc(var(--w) * .18) rgba(0, 0, 0, .5);
}
@keyframes flip {
  from { transform: rotateY(90deg) scale(.9); filter: brightness(1.6); }
}
@media (prefers-reduced-motion: reduce) { .is-face { animation: none; } }
</style>
