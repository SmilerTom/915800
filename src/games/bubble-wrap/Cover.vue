<!-- 首页卡片动图：手指划过中间一排，泡泡挨个被捏爆 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <g v-for="row in 3" :key="row">
      <g
        v-for="col in 5"
        :key="col"
        class="b"
        :class="{ 'b--pop': row === 2 }"
        :style="{ animationDelay: `${(col - 1) * 0.25}s` }"
      >
        <circle :cx="32 + (col - 1) * 24" :cy="26 + (row - 1) * 24" r="10" class="b__body" />
        <circle :cx="29 + (col - 1) * 24" :cy="22 + (row - 1) * 24" r="3" class="b__shine" />
      </g>
    </g>
    <g class="finger">
      <circle cx="32" cy="50" r="9" class="finger__ring" />
      <circle cx="32" cy="50" r="5" class="finger__dot" />
    </g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.b { transform-box: fill-box; transform-origin: center; }
.b__body { fill: rgba(170, 225, 255, .35); stroke: rgba(220, 245, 255, .75); stroke-width: 1.4; }
.b__shine { fill: rgba(255, 255, 255, .9); }
.b--pop { animation: pop 3s ease-out infinite; }
@keyframes pop {
  0% { transform: scale(1); opacity: 1; }
  4% { transform: scale(1.28); }
  9% { transform: scale(.62, .5); opacity: .35; }
  80% { transform: scale(.62, .5); opacity: .35; }
  92%, 100% { transform: scale(1); opacity: 1; }
}
.finger { animation: swipe 3s cubic-bezier(.4, 0, .6, 1) infinite; }
.finger__ring { fill: none; stroke: #fff; stroke-width: 2; opacity: .8; }
.finger__dot { fill: #fff; }
@keyframes swipe {
  0% { transform: translateX(0); opacity: 0; }
  3% { opacity: 1; }
  33% { transform: translateX(96px); opacity: 1; }
  42%, 100% { transform: translateX(96px); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) { .b--pop, .finger { animation: none; } .finger { opacity: 0; } }
</style>
