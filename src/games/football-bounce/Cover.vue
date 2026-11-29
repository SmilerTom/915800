<!-- 首页卡片动图：足球从横杠上弹起，撞碎中间一根彩色横杠，再落回横杠 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <rect x="0" y="0" width="160" height="100" class="pitch" />
    <line x1="0" y1="50" x2="160" y2="50" class="chalk" />
    <circle cx="80" cy="50" r="14" class="chalk" />
    <g v-for="(row, r) in ROWS" :key="r">
      <rect
        v-for="(c, i) in row"
        :key="i"
        :x="14 + i * 23"
        :y="12 + r * 9"
        width="20"
        height="6"
        rx="1.5"
        :fill="c"
        :class="{ hit: r === 2 && i === 4 }"
      />
    </g>
    <rect x="66" y="88" width="28" height="5" rx="2.5" class="paddle" />
    <g class="ball">
      <circle r="4" class="ball__body" />
      <circle r="1.5" class="ball__dot" />
    </g>
  </svg>
</template>

<script setup lang="ts">
const W = '#f2f5f0', B = '#4fb3ff', Y = '#ffd23f', O = '#ff8a3d', R = '#ff3d5a'
const ROWS = [
  [Y, R, Y, Y, O, Y],
  [B, B, O, B, B, B],
  [W, W, W, W, W, W],
]
</script>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.pitch { fill: #2f7d3b; }
.chalk { fill: none; stroke: rgba(255, 255, 255, .18); stroke-width: 1; }
.paddle { fill: #f6f7f3; }
.ball__body { fill: #fbfbf8; }
.ball__dot { fill: #1c1f1d; }
.hit { animation: hit 2.4s infinite; transform-box: fill-box; transform-origin: center; }
@keyframes hit {
  0%, 44% { opacity: 1; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.25); }
  58%, 92% { opacity: 0; transform: scale(.4); }
  100% { opacity: 1; transform: scale(1); }
}
/* 球：从横杠出发 → 撞到中间那根 → 落回横杠 */
.ball { animation: fly 2.4s linear infinite; }
@keyframes fly {
  0% { transform: translate(80px, 83px); }
  50% { transform: translate(117px, 37px); }
  100% { transform: translate(80px, 83px); }
}
@media (prefers-reduced-motion: reduce) {
  .ball { animation: none; transform: translate(80px, 83px); }
  .hit { animation: none; }
}
</style>
