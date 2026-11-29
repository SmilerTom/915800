<!-- 一张麻将牌：c = 花色×10 + 点数（0 万 / 1 条 / 2 筒），back 为牌背。大小跟随父元素的 --tw -->
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ c?: number; back?: boolean }>()

const NUM = '一二三四五六七八九'
// 1–9 的排布（0–1 坐标）
const POS: [number, number][][] = [
  [[0.5, 0.5]],
  [[0.5, 0.27], [0.5, 0.73]],
  [[0.22, 0.2], [0.5, 0.5], [0.78, 0.8]],
  [[0.28, 0.27], [0.72, 0.27], [0.28, 0.73], [0.72, 0.73]],
  [[0.25, 0.2], [0.75, 0.2], [0.5, 0.5], [0.25, 0.8], [0.75, 0.8]],
  [[0.28, 0.17], [0.72, 0.17], [0.28, 0.5], [0.72, 0.5], [0.28, 0.83], [0.72, 0.83]],
  [[0.2, 0.13], [0.5, 0.24], [0.8, 0.35], [0.28, 0.6], [0.72, 0.6], [0.28, 0.86], [0.72, 0.86]],
  [[0.28, 0.13], [0.72, 0.13], [0.28, 0.38], [0.72, 0.38], [0.28, 0.62], [0.72, 0.62], [0.28, 0.87], [0.72, 0.87]],
  [[0.2, 0.17], [0.5, 0.17], [0.8, 0.17], [0.2, 0.5], [0.5, 0.5], [0.8, 0.5], [0.2, 0.83], [0.5, 0.83], [0.8, 0.83]],
]
const DOT_R = [10, 7, 5.6, 5.6, 5, 4.8, 4.2, 3.9, 4]
const DOT_C = ['#1f63c9', '#17924f', '#cf2f2b']
// 条子里哪几根是红的
const RED_STICK: Record<number, number[]> = { 5: [2], 7: [0], 9: [1, 4, 7] }

const suit = computed(() => Math.floor((props.c ?? 0) / 10))
const rank = computed(() => (props.c ?? 0) % 10)
const pts = computed(() => (POS[rank.value - 1] ?? []).map(([x, y]) => ({ x: 5 + x * 30, y: 6 + y * 42 })))
</script>

<template>
  <span class="tile" :class="back ? 'is-back' : 's' + suit">
    <svg v-if="!back" viewBox="0 0 40 54" aria-hidden="true">
      <template v-if="suit === 0">
        <text x="20" y="22" class="wan-n">{{ NUM[rank - 1] }}</text>
        <text x="20" y="46" class="wan-s">萬</text>
      </template>
      <template v-else-if="suit === 2">
        <g v-for="(p, i) in pts" :key="i">
          <circle :cx="p.x" :cy="p.y" :r="DOT_R[rank - 1]" :fill="rank === 1 ? '#cf2f2b' : DOT_C[(i + rank) % 3]" />
          <circle :cx="p.x" :cy="p.y" :r="DOT_R[rank - 1] * 0.68" fill="#fffaf0" />
          <circle :cx="p.x" :cy="p.y" :r="DOT_R[rank - 1] * 0.42" :fill="rank === 1 ? '#1f63c9' : DOT_C[(i + rank) % 3]" />
          <circle v-if="rank === 1" :cx="p.x" :cy="p.y" :r="2.4" fill="#17924f" />
        </g>
      </template>
      <template v-else-if="rank === 1">
        <!-- 一条：一根粗竹子，顶上一朵红花 -->
        <rect x="16" y="13" width="8" height="34" rx="3.5" fill="#17924f" />
        <path d="M16 24 h8 M16 35 h8" stroke="#e9f7ee" stroke-width="1.4" />
        <circle cx="20" cy="10" r="5" fill="#cf2f2b" />
        <circle cx="20" cy="10" r="2" fill="#ffd23f" />
        <path d="M24 30 q7 -4 9 -12 q-7 2 -9 9 M16 38 q-7 -3 -9 -10 q7 1 9 7" fill="#2fb36a" />
      </template>
      <template v-else>
        <g v-for="(p, i) in pts" :key="i">
          <rect
            :x="p.x - 2.4" :y="p.y - (rank <= 3 ? 8 : rank <= 6 ? 6.6 : 5)"
            width="4.8" :height="rank <= 3 ? 16 : rank <= 6 ? 13.2 : 10" rx="2.2"
            :fill="RED_STICK[rank]?.includes(i) ? '#cf2f2b' : '#17924f'"
          />
          <line :x1="p.x - 2.4" :x2="p.x + 2.4" :y1="p.y" :y2="p.y" stroke="#e9f7ee" stroke-width="1" />
        </g>
      </template>
    </svg>
  </span>
</template>

<style scoped>
.tile {
  --w: var(--tw, 40px);
  position: relative; display: inline-block; flex: none; width: var(--w); aspect-ratio: 40 / 54;
  border-radius: calc(var(--w) * .14);
  background: linear-gradient(170deg, #fffef8 0%, #f5eedb 70%, #e7dcc0 100%);
  box-shadow:
    inset 0 calc(var(--w) * -.05) 0 #d6caa8,
    0 calc(var(--w) * .07) 0 #0f7a4c,
    0 calc(var(--w) * .1) calc(var(--w) * .16) rgba(0, 0, 0, .45);
}
.tile svg { position: absolute; inset: 6% 6% 8%; width: 88%; height: 86%; }
.wan-n { font: 900 17px/1 "PingFang SC", "Microsoft YaHei", serif; fill: #14213d; text-anchor: middle; }
.wan-s { font: 900 19px/1 "PingFang SC", "Microsoft YaHei", serif; fill: #c62a2a; text-anchor: middle; }
.is-back {
  background:
    radial-gradient(circle at 30% 20%, rgba(255, 255, 255, .35), transparent 45%),
    repeating-linear-gradient(45deg, rgba(255, 255, 255, .07) 0 3px, transparent 3px 7px),
    linear-gradient(160deg, #22c07a, #0b6b43);
  box-shadow:
    inset 0 0 0 calc(var(--w) * .05) rgba(255, 255, 255, .18),
    0 calc(var(--w) * .07) 0 #f0e6cc,
    0 calc(var(--w) * .1) calc(var(--w) * .16) rgba(0, 0, 0, .45);
}
</style>
