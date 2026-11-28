<!-- 首页卡片动图：星星和爱心交换 → 三个爱心消掉迸出粒子 → 新果冻掉下来 -->
<script setup lang="ts">
const HEART = 'M12 20.5s-7.6-4.6-9.4-9.3C1.4 7.9 3.5 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.4 0 5.5 3.4 4.3 6.7-1.8 4.7-9.4 9.3-9.4 9.3z'
const STAR = 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.1l-5.7 3.2 1.2-6.4-4.7-4.4 6.4-.8z'
const DIAMOND = 'M12 2.5l8 9.5-8 9.5-8-9.5z'
const TRI = 'M12 3.5l9 15.5H3z'
const CIRCLE = 'M12 4a8 8 0 1 1 0 16a8 8 0 1 1 0-16z'
const X = [20, 50, 80, 110] // 4 个格子左上角
const Y = 36
const tile = (cls: string, x: number, color: string, path: string) => ({ cls, x, color, path })
const tiles = [
  tile('t-a', X[0], '#ff5e7e', HEART),
  tile('t-b', X[1], '#ff5e7e', HEART),
  tile('t-s', X[2], '#ff9a1f', STAR),
  tile('t-c', X[3], '#ff5e7e', HEART),
  tile('t-n1', X[0], '#2e8bff', DIAMOND),
  tile('t-n2', X[1], '#22c37a', TRI),
  tile('t-n3', X[2], '#9a5cff', CIRCLE),
]
const sparks = [0, 1, 2].flatMap(i => [0, 1, 2, 3, 4, 5].map(k => {
  const a = (Math.PI * 2 * k) / 6 + i
  return { x: X[i] + 14, y: Y + 14, dx: Math.cos(a) * 20, dy: Math.sin(a) * 20, c: k % 2 ? '#ffa0a8' : '#fff' }
}))
</script>

<template>
  <svg class="cover" viewBox="12 4 136 85" aria-hidden="true">
    <rect x="14" y="30" width="132" height="40" rx="10" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.08)" />
    <g v-for="t in tiles" :key="t.cls" class="tile" :class="t.cls">
      <rect :x="t.x" :y="Y" width="28" height="28" rx="8" :fill="t.color" />
      <rect :x="t.x" :y="Y + 22" width="28" height="6" rx="3" fill="rgba(0,0,0,.16)" />
      <ellipse :cx="t.x + 9" :cy="Y + 7" rx="5" ry="3" fill="rgba(255,255,255,.45)" />
      <svg :x="t.x + 7" :y="Y + 7" width="14" height="14" viewBox="0 0 24 24"><path :d="t.path" fill="rgba(255,255,255,.95)" /></svg>
    </g>
    <circle
      v-for="(s, i) in sparks"
      :key="i"
      class="spark"
      :cx="s.x"
      :cy="s.y"
      r="2.2"
      :fill="s.c"
      :style="{ '--dx': s.dx + 'px', '--dy': s.dy + 'px' }"
    />
    <text x="80" y="22" text-anchor="middle" class="score">+30</text>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; overflow: visible; }
.tile { transform-box: fill-box; transform-origin: center; animation: 3s ease-in-out infinite; }
/* 星星提示晃动后和右边爱心交换 */
.t-s { animation-name: star; }
@keyframes star {
  0%, 6%, 14%, 20% { transform: none; }
  10% { transform: rotate(-12deg); }
  34%, 86% { transform: translateX(30px); }
  100% { transform: none; }
}
.t-c { animation-name: heart-c; }
@keyframes heart-c {
  0%, 20% { transform: none; opacity: 1; }
  34%, 40% { transform: translateX(-30px) scale(1); opacity: 1; }
  45% { transform: translateX(-30px) scale(1.25); opacity: 1; }
  52% { transform: translateX(-30px) scale(0) rotate(40deg); opacity: 0; }
  88% { transform: scale(0); opacity: 0; }
  100% { transform: none; opacity: 1; }
}
.t-a, .t-b { animation-name: heart; }
@keyframes heart {
  0%, 40% { transform: none; opacity: 1; }
  45% { transform: scale(1.25); opacity: 1; }
  52% { transform: scale(0) rotate(40deg); opacity: 0; }
  88% { transform: scale(0); opacity: 0; }
  100% { transform: none; opacity: 1; }
}
.t-n1, .t-n2, .t-n3 { animation-name: drop; opacity: 0; }
.t-n2 { animation-delay: .06s; }
.t-n3 { animation-delay: .12s; }
@keyframes drop {
  0%, 54% { transform: translateY(-46px); opacity: 0; }
  56% { opacity: 1; }
  64% { transform: translateY(3px); }
  68%, 84% { transform: none; opacity: 1; }
  94%, 100% { transform: none; opacity: 0; }
}
.spark { animation: spark 3s ease-out infinite; opacity: 0; }
@keyframes spark {
  0%, 46% { transform: none; opacity: 0; }
  48% { opacity: 1; }
  62%, 100% { transform: translate(var(--dx), var(--dy)) scale(.3); opacity: 0; }
}
.score { font-size: 12px; font-weight: 900; fill: #ffe27a; animation: score 3s ease-out infinite; opacity: 0; }
@keyframes score {
  0%, 46% { opacity: 0; transform: translateY(8px); }
  52% { opacity: 1; transform: none; }
  70%, 100% { opacity: 0; transform: translateY(-10px); }
}
@media (prefers-reduced-motion: reduce) {
  .tile, .spark, .score { animation: none; }
  .t-n1, .t-n2, .t-n3 { opacity: 0; }
}
</style>
