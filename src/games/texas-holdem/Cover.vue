<!-- 首页卡片动图：霓虹牌桌上翻开一手同花顺，筹码闪光 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs>
      <radialGradient id="thFelt" cx="50%" cy="45%" r="65%">
        <stop offset="0" stop-color="#3a1a80" />
        <stop offset="1" stop-color="#0e0624" />
      </radialGradient>
    </defs>
    <rect width="160" height="100" fill="#0b0518" />
    <ellipse cx="80" cy="52" rx="72" ry="40" fill="url(#thFelt)" class="rim" />
    <g v-for="(c, i) in CARDS" :key="i" class="card" :style="{ animationDelay: `${i * 0.18}s` }">
      <rect :x="27 + i * 22" y="36" width="18" height="25" rx="2.5" fill="#fff" />
      <text :x="30 + i * 22" y="45" class="rank">{{ c }}</text>
      <text :x="40 + i * 22" y="58" class="suit">♥</text>
    </g>
    <g class="chips">
      <circle cx="132" cy="76" r="6" class="c1" /><circle cx="132" cy="73" r="6" class="c2" /><circle cx="132" cy="70" r="6" class="c1" />
      <circle cx="28" cy="76" r="6" class="c2" /><circle cx="28" cy="73" r="6" class="c1" />
    </g>
  </svg>
</template>

<script setup lang="ts">
const CARDS = ['10', 'J', 'Q', 'K', 'A']
</script>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.rim { stroke: #d9a743; stroke-width: 2; filter: drop-shadow(0 0 6px rgba(170, 100, 255, .8)); }
.rank { font: 900 7px Arial, sans-serif; fill: #e0233f; }
.suit { font: 12px Arial, sans-serif; fill: #e0233f; text-anchor: middle; }
.card { animation: deal 3.6s cubic-bezier(.2, .9, .3, 1.2) infinite; transform-box: fill-box; transform-origin: center; }
@keyframes deal {
  0% { opacity: 0; transform: translateY(-14px) rotateY(90deg); }
  12%, 80% { opacity: 1; transform: none; filter: drop-shadow(0 0 3px rgba(255, 215, 120, .9)); }
  100% { opacity: 0; }
}
.c1 { fill: #b3122e; stroke: #fff; stroke-width: 1.2; stroke-dasharray: 2 2; }
.c2 { fill: #6a2cff; stroke: #fff; stroke-width: 1.2; stroke-dasharray: 2 2; }
.chips { animation: shine 1.8s ease-in-out infinite; }
@keyframes shine { 50% { filter: drop-shadow(0 0 4px #ffd77a); } }
@media (prefers-reduced-motion: reduce) { .card, .chips { animation: none; } }
</style>
