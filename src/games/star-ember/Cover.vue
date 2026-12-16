<!-- 首页卡片动图：星舰在深空里朝右上方开火，激光打爆迎面飞来的虚空无人机，背景是带光环的行星和闪烁的星星 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs>
      <radialGradient id="se-neb" cx="30%" cy="35%" r="80%">
        <stop offset="0" stop-color="#3a2466" />
        <stop offset=".55" stop-color="#12142e" />
        <stop offset="1" stop-color="#05070f" />
      </radialGradient>
      <radialGradient id="se-glow">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset=".35" stop-color="#7fe8ff" />
        <stop offset="1" stop-color="#7fe8ff" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="se-boom">
        <stop offset="0" stop-color="#fff6d0" />
        <stop offset=".4" stop-color="#ffb347" />
        <stop offset="1" stop-color="#ff3b55" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="160" height="100" fill="url(#se-neb)" />
    <g fill="#ffffff">
      <circle class="tw" cx="14" cy="12" r=".9" /><circle cx="40" cy="30" r=".6" /><circle class="tw d2" cx="72" cy="9" r=".8" />
      <circle cx="96" cy="44" r=".5" /><circle class="tw d3" cx="150" cy="58" r=".9" /><circle cx="22" cy="70" r=".6" />
      <circle class="tw" cx="58" cy="88" r=".7" /><circle cx="138" cy="90" r=".6" /><circle class="tw d2" cx="8" cy="46" r=".7" />
    </g>
    <g transform="translate(124 26)">
      <circle r="13" fill="#2b5a8a" /><path d="M-13 0a13 13 0 0 0 26 0" fill="#1c3b62" />
      <ellipse rx="22" ry="5" fill="none" stroke="#e8c88a" stroke-width="1.6" opacity=".8" transform="rotate(-18)" />
    </g>
    <g class="shots" stroke="#7fe8ff" stroke-width="1.8" stroke-linecap="round">
      <line x1="0" y1="0" x2="8" y2="-4.4" /><line x1="2" y1="4" x2="10" y2="-0.4" />
    </g>
    <g class="drone"><path d="M0 -6 L2 -2 L6 0 L2 2 L0 6 L-2 2 L-6 0 L-2 -2 Z" fill="#1a1220" stroke="#ff3b8a" stroke-width="1" /><circle r="2.2" fill="#ff3b8a" /></g>
    <circle class="boom" cx="118" cy="62" r="11" fill="url(#se-boom)" />
    <g transform="translate(44 80) rotate(-28)">
      <ellipse class="flame" cx="-15" cy="0" rx="9" ry="4" fill="url(#se-glow)" />
      <path d="M17 0 L5 -4 L-3 -14 L-9 -14 L-6 -5 L-11 -4 L-11 4 L-6 5 L-9 14 L-3 14 L5 4 Z" fill="#e3eaee" />
      <path d="M-11 1 L11 1 L5 4 L-6 5 Z" fill="#8797a3" />
      <ellipse cx="6" cy="0" rx="4" ry="2.1" fill="#0b1a22" /><circle cx="6" cy="0" r="1.6" fill="#7fe8ff" />
      <rect x="-7" y="-12.5" width="5" height="1.6" fill="#ffd24a" /><rect x="-7" y="10.9" width="5" height="1.6" fill="#ffd24a" />
    </g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.tw { animation: tw 1.8s ease-in-out infinite; }
.d2 { animation-delay: .6s; }
.d3 { animation-delay: 1.2s; }
.shots { animation: shoot .5s linear infinite; }
.drone { animation: drone 1.6s ease-in infinite; }
.boom { transform-box: fill-box; transform-origin: center; animation: boom 1.6s ease-out infinite; }
.flame { transform-box: fill-box; transform-origin: right center; animation: flame .12s steps(2) infinite; }
@keyframes tw { 50% { opacity: .2 } }
@keyframes shoot { from { transform: translate(60px, 70px); opacity: 1 } to { transform: translate(112px, 42px); opacity: 0 } }
@keyframes drone { 0% { transform: translate(168px, 30px) rotate(0deg) } 58% { transform: translate(118px, 62px) rotate(300deg); opacity: 1 } 60%, 100% { transform: translate(118px, 62px); opacity: 0 } }
@keyframes boom { 0%, 56% { transform: scale(0); opacity: 0 } 62% { transform: scale(1); opacity: 1 } 90%, 100% { transform: scale(1.7); opacity: 0 } }
@keyframes flame { 50% { transform: scaleX(.6) } }
@media (prefers-reduced-motion: reduce) { .tw, .shots, .drone, .boom, .flame { animation: none } }
</style>
