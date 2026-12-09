<!-- 首页卡片动图：俯视的火山岛上，一条小虫原地进化成迅猛龙、再变成霸王龙，每次进化闪一圈光 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs>
      <radialGradient id="di-lava" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffe68a" /><stop offset=".5" stop-color="#ff9a3a" /><stop offset="1" stop-color="#d4401a" />
      </radialGradient>
    </defs>
    <rect width="160" height="100" fill="#1b6d92" />
    <path d="M-10 18q30-22 70-12t70-8 40 20v90H-10z" fill="#ead69e" />
    <path d="M-10 24q30-20 70-10t70-8 40 20v80H-10z" fill="#7db446" />
    <path d="M0 6q10 2 20-2" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" fill="none" stroke-linecap="round" />
    <circle cx="134" cy="28" r="22" fill="#5a4a44" />
    <circle cx="134" cy="28" r="15" fill="#3a2521" />
    <circle class="lava" cx="134" cy="28" r="9" fill="url(#di-lava)" />
    <path d="M124 38q-6 10-14 14t-10 12" stroke="#ff6a24" stroke-width="4" fill="none" stroke-linecap="round" />
    <g class="smoke"><circle cx="138" cy="14" r="5" fill="#cfc6bd" opacity=".55" /><circle cx="142" cy="8" r="4" fill="#cfc6bd" opacity=".4" /></g>
    <g fill="#2f6d35"><circle cx="20" cy="44" r="11" /><circle cx="30" cy="38" r="8" /><circle cx="18" cy="84" r="10" /><circle cx="148" cy="80" r="12" /></g>
    <g fill="#58a845" opacity=".7"><circle cx="17" cy="41" r="6" /><circle cx="15" cy="81" r="5" /><circle cx="145" cy="77" r="6" /></g>
    <g fill="#d8344a"><circle cx="54" cy="80" r="2" /><circle cx="57" cy="82" r="2" /><circle cx="110" cy="44" r="2" /></g>
    <g transform="translate(80 62)">
      <g class="f f1">
        <g class="wig">
          <path d="M-13 0q3-3 6 0t6 0 6 0 6 0" stroke="#e8909f" stroke-width="5" fill="none" stroke-linecap="round" />
          <circle cx="11" cy="-1.3" r="1" fill="#111" /><circle cx="11" cy="1.3" r="1" fill="#111" />
        </g>
      </g>
      <g class="f f2">
        <path d="M2-3l-3-7M2 3l-3 7" stroke="#8a4a26" stroke-width="2.4" stroke-linecap="round" />
        <path d="M-26 0Q-12-2-4-5Q6-7 10-3L18-2Q21 0 18 2L10 3Q6 7-4 5Q-12 2-26 0z" fill="#c87a3a" />
        <path d="M-6-4v8M-1-5v10M4-4v8" stroke="#5a2c16" stroke-width="1.2" opacity=".5" />
        <circle cx="14" cy="-1.6" r="1" fill="#111" /><circle cx="14" cy="1.6" r="1" fill="#111" />
      </g>
      <g class="f f3">
        <path d="M0-6l-4-9M0 6l-4 9M10-4l3-4M10 4l3 4" stroke="#4a3426" stroke-width="3.4" stroke-linecap="round" />
        <path d="M-34 0Q-16-3-6-9Q8-11 12-6L22-6Q28 0 22 6L12 6Q8 11-6 9Q-16 3-34 0z" fill="#6f4e3a" />
        <path d="M-10-7v14M-4-9v18M2-9v18" stroke="#3a2a20" stroke-width="1.6" opacity=".5" />
        <circle cx="18" cy="-3" r="1.2" fill="#ffd23f" /><circle cx="18" cy="3" r="1.2" fill="#ffd23f" />
      </g>
      <circle class="ring r1" r="10" fill="none" stroke="#e8ffc4" stroke-width="2" />
      <circle class="ring r2" r="10" fill="none" stroke="#e8ffc4" stroke-width="2" />
    </g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.f { opacity: 0; transform-box: fill-box; transform-origin: 50% 50%; }
.f1 { animation: f1 6s infinite; }
.f2 { animation: f2 6s infinite; }
.f3 { animation: f3 6s infinite; }
.wig { animation: wig .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 50%; }
.ring { opacity: 0; transform-box: fill-box; transform-origin: 50% 50%; }
.r1 { animation: ring 6s infinite; }
.r2 { animation: ring 6s 2s infinite; }
.lava { animation: glow 1.6s ease-in-out infinite alternate; }
.smoke { animation: smoke 3s ease-out infinite; }
@keyframes f1 { 0%, 30% { opacity: 1; transform: scale(1) } 33%, 100% { opacity: 0; transform: scale(1.4) } }
@keyframes f2 { 0%, 31% { opacity: 0; transform: scale(.5) } 35%, 63% { opacity: 1; transform: scale(1) } 66%, 100% { opacity: 0; transform: scale(1.3) } }
@keyframes f3 { 0%, 64% { opacity: 0; transform: scale(.6) } 68%, 96% { opacity: 1; transform: scale(1) } 100% { opacity: 0; transform: scale(1.1) } }
@keyframes ring { 0%, 31% { opacity: 0; transform: scale(.5) } 33% { opacity: 1 } 42%, 100% { opacity: 0; transform: scale(3.2) } }
@keyframes wig { from { transform: skewX(-6deg) } to { transform: skewX(6deg) } }
@keyframes glow { from { opacity: .75 } to { opacity: 1 } }
@keyframes smoke { from { transform: translateY(0); opacity: 1 } to { transform: translateY(-10px); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .f1, .f2, .f3, .wig, .ring, .lava, .smoke { animation: none } .f3 { opacity: 1 } }
</style>
