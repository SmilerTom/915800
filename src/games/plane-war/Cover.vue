<!-- 首页卡片动图：战机在城市上空向上飞，三路散射子弹打中迎面而来的敌机 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <rect width="160" height="100" fill="#2b4a3a" />
    <g class="ground">
      <rect x="0" y="0" width="160" height="200" fill="#3d6b4a" />
      <rect x="70" y="0" width="20" height="200" fill="#5a5a5e" />
      <rect x="78" y="0" width="4" height="200" fill="#e8d86a" stroke-dasharray="6 6" />
      <rect x="12" y="10" width="22" height="18" fill="#8e949a" /><rect x="40" y="50" width="18" height="24" fill="#a8786a" />
      <rect x="104" y="20" width="26" height="20" fill="#7a8a9a" /><rect x="122" y="70" width="20" height="16" fill="#b8a06a" />
      <rect x="18" y="110" width="22" height="18" fill="#8e949a" /><rect x="40" y="150" width="18" height="24" fill="#a8786a" />
      <rect x="104" y="120" width="26" height="20" fill="#7a8a9a" /><rect x="122" y="170" width="20" height="16" fill="#b8a06a" />
    </g>
    <g class="enemy"><path d="M0 8 L-10 -2 L-3 0 L0 -6 L3 0 L10 -2 Z" fill="#d9553f" /></g>
    <g class="shots">
      <circle cx="80" cy="66" r="2" fill="#ffe08a" /><circle cx="72" cy="68" r="2" fill="#ffe08a" /><circle cx="88" cy="68" r="2" fill="#ffe08a" />
    </g>
    <circle class="boom" cx="80" cy="22" r="10" fill="#ffb25a" />
    <g transform="translate(80 82)">
      <path d="M0 -12 L3 -4 L14 2 L14 5 L3 3 L2 9 L6 12 L-6 12 L-2 9 L-3 3 L-14 5 L-14 2 L-3 -4 Z" fill="#e8eef4" />
      <path d="M0 -8 L1.6 -2 L-1.6 -2 Z" fill="#4fb3ff" />
      <rect class="flame" x="-1.5" y="12" width="3" height="5" fill="#ff8a3a" />
    </g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.ground { animation: scroll 4s linear infinite; }
.shots { animation: shoot .8s linear infinite; }
.enemy { animation: enemy 1.6s ease-in infinite; }
.boom { transform-box: fill-box; transform-origin: center; animation: boom 1.6s ease-out infinite; }
.flame { animation: flame .15s steps(2) infinite; }
@keyframes scroll { from { transform: translateY(-100px) } to { transform: translateY(0) } }
@keyframes shoot { from { transform: translateY(0); opacity: 1 } to { transform: translateY(-50px); opacity: .2 } }
@keyframes enemy { 0% { transform: translate(80px, -10px) } 60% { transform: translate(80px, 22px); opacity: 1 } 62%, 100% { transform: translate(80px, 22px); opacity: 0 } }
@keyframes boom { 0%, 58% { transform: scale(0); opacity: 0 } 64% { transform: scale(1); opacity: 1 } 90%, 100% { transform: scale(1.6); opacity: 0 } }
@keyframes flame { 50% { transform: scaleY(.5) } }
@media (prefers-reduced-motion: reduce) { .ground, .shots, .enemy, .boom, .flame { animation: none } }
</style>
