<!-- 首页卡片动图：小猪从弹弓飞出，划一道弧线撞向右边的木头堡垒 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs><linearGradient id="ap-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec4ea" /><stop offset="1" stop-color="#d9eef7" /></linearGradient></defs>
    <rect width="160" height="100" fill="url(#ap-sky)" />
    <ellipse cx="40" cy="22" rx="16" ry="5" fill="#fff" opacity=".8" />
    <ellipse cx="118" cy="16" rx="12" ry="4" fill="#fff" opacity=".7" />
    <path d="M0 78 Q40 70 80 78 T160 74 V100 H0Z" fill="#7fb35a" />
    <rect x="0" y="84" width="160" height="16" fill="#8a6a44" />
    <path d="M22 84 L26 62 M30 84 L26 62" stroke="#6b4a2e" stroke-width="3" stroke-linecap="round" />
    <path d="M22 64 Q26 70 30 64" stroke="#3a2416" stroke-width="1.5" fill="none" />
    <g class="fort">
      <rect x="112" y="60" width="5" height="24" fill="#c9965a" />
      <rect x="135" y="60" width="5" height="24" fill="#c9965a" />
      <rect x="108" y="55" width="36" height="5" fill="#b07c44" />
      <rect class="top" x="120" y="42" width="12" height="13" fill="#a7b0b8" />
      <circle cx="126" cy="76" r="6" fill="#6ec06a" /><circle cx="124" cy="75" r="1" fill="#222" /><circle cx="128" cy="75" r="1" fill="#222" />
    </g>
    <path class="trail" d="M26 64 Q70 6 120 50" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 4" />
    <g class="pig">
      <circle r="7" fill="#ff9aa8" /><ellipse cx="4" cy="1" rx="3" ry="2.2" fill="#ef7a8c" />
      <circle cx="-1" cy="-2.5" r="1" fill="#222" /><circle cx="2.5" cy="-3" r="1" fill="#222" />
      <path d="M-5 -6 L-3 -9 L-1 -6 Z M1 -7 L3 -10 L4 -6 Z" fill="#ef7a8c" />
    </g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.pig { offset-path: path('M26 64 Q70 6 120 50'); animation: fly 2.6s cubic-bezier(.3,.1,.6,1) infinite; }
.trail { animation: trail 2.6s linear infinite; }
.top { transform-box: fill-box; transform-origin: 0 100%; animation: topple 2.6s ease-in infinite; }
@keyframes fly { 0%, 10% { offset-distance: 0%; opacity: 1 } 60% { offset-distance: 100%; opacity: 1 } 61%, 100% { offset-distance: 100%; opacity: 0 } }
@keyframes trail { 0%, 10% { opacity: 0 } 30%, 60% { opacity: .7 } 80%, 100% { opacity: 0 } }
@keyframes topple { 0%, 58% { transform: none } 75%, 92% { transform: translate(10px, 24px) rotate(80deg) } 100% { transform: none } }
@media (prefers-reduced-motion: reduce) { .pig, .trail, .top { animation: none } }
</style>
