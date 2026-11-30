<!-- 首页卡片动图：橙色斗鱼游过珊瑚礁，一口吞掉迎面的小鱼，后面的鲨鱼影子在追 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs>
      <linearGradient id="bf-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3fb6cf" /><stop offset=".6" stop-color="#16628f" /><stop offset="1" stop-color="#0c3d63" />
      </linearGradient>
      <linearGradient id="bf-ray" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e6ffff" stop-opacity=".35" /><stop offset="1" stop-color="#e6ffff" stop-opacity="0" />
      </linearGradient>
    </defs>
    <rect width="160" height="100" fill="url(#bf-sea)" />
    <path class="ray" d="M30 0h10l30 100H44z" fill="url(#bf-ray)" />
    <path class="ray r2" d="M100 0h7l24 100h-18z" fill="url(#bf-ray)" />
    <g class="shark"><path d="M0 0c10-6 26-7 38-2l8-7v18l-8-6c-12 4-28 3-38-3z M16-4l6-9 3 9z" fill="#0b3554" opacity=".7" /></g>
    <path d="M0 88q20-6 40-2t40 0 40 1 40-3v16H0z" fill="#c9b98a" />
    <path d="M0 92q20-4 40-1t40 0 40 1 40-2v10H0z" fill="#a79868" />
    <g class="kelp"><path d="M18 90q-4-14 2-26t-1-26" stroke="#5f9a4a" stroke-width="3" fill="none" stroke-linecap="round" /></g>
    <g class="kelp k2"><path d="M142 90q4-12-2-24t2-22" stroke="#4f7a2a" stroke-width="3" fill="none" stroke-linecap="round" /></g>
    <path d="M56 88v-7m0 3l-4-5m4 3l4-6m-4 3l-2-4" stroke="#ff6f91" stroke-width="2.2" stroke-linecap="round" />
    <path d="M110 88v-9m0 4l5-5m-5 2l-4-4" stroke="#c77dff" stroke-width="2.2" stroke-linecap="round" />
    <ellipse cx="88" cy="88" rx="7" ry="4" fill="#d9e58a" />
    <g class="prey"><path d="M0 0c3-2 7-2 9 0l3-2v4l-3-2c-2 2-6 2-9 0z" fill="#ffd93b" /><circle cx="2" cy="-.4" r=".7" fill="#111" /></g>
    <g class="hero">
      <g class="body">
        <path d="M-8 0c-6-4-12-8-16-5 2 2 2 8 0 10 4 3 10-1 16-5z" fill="#ff7aa0" opacity=".9" />
        <path d="M-2-5c-2-5-8-6-12-3l6 4z M-2 5c-2 5-8 6-12 3l6-4z" fill="#b88cff" opacity=".8" />
        <path d="M-9 0c3-7 15-8 21-3 2 1 2 5 0 6-6 5-18 4-21-3z" fill="#ff9a3c" />
        <circle cx="7" cy="-1.5" r="1.8" fill="#fff" /><circle cx="7.5" cy="-1.5" r="1.1" fill="#0b1420" />
      </g>
    </g>
    <circle class="pop" cx="0" cy="0" r="4" fill="none" stroke="#fff" stroke-width="1" />
    <g class="bub"><circle cx="70" cy="70" r="1.6" fill="none" stroke="#e6ffff" /><circle cx="74" cy="60" r="1" fill="none" stroke="#e6ffff" /><circle cx="68" cy="50" r="1.3" fill="none" stroke="#e6ffff" /></g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.hero { animation: hero 3s ease-in-out infinite; }
.body { animation: wig .4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 70% 50%; }
.prey { animation: prey 3s linear infinite; }
.pop { animation: pop 3s ease-out infinite; }
.shark { animation: shark 6s linear infinite; }
.kelp { transform-box: fill-box; transform-origin: 50% 100%; animation: sway 3s ease-in-out infinite alternate; }
.k2 { animation-delay: -1.5s; }
.ray { animation: ray 4s ease-in-out infinite alternate; }
.r2 { animation-delay: -2s; }
.bub { animation: bub 3s linear infinite; }
@keyframes hero { 0% { transform: translate(28px, 52px) } 55% { transform: translate(92px, 46px) } 100% { transform: translate(28px, 52px) scaleX(1) } }
@keyframes wig { from { transform: skewY(-3deg) } to { transform: skewY(3deg) } }
@keyframes prey { 0% { transform: translate(150px, 44px); opacity: 1 } 52% { transform: translate(104px, 46px); opacity: 1 } 54%, 100% { transform: translate(104px, 46px); opacity: 0 } }
@keyframes pop { 0%, 52% { transform: translate(104px, 46px) scale(0); opacity: 0 } 56% { opacity: 1 } 75%, 100% { transform: translate(104px, 46px) scale(2); opacity: 0 } }
@keyframes shark { from { transform: translate(-60px, 22px) } to { transform: translate(180px, 18px) } }
@keyframes sway { from { transform: rotate(-6deg) } to { transform: rotate(6deg) } }
@keyframes ray { from { opacity: .5 } to { opacity: 1 } }
@keyframes bub { from { transform: translateY(0); opacity: .9 } to { transform: translateY(-40px); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .hero, .body, .prey, .pop, .shark, .kelp, .ray, .bub { animation: none } .hero { transform: translate(60px, 50px) } .prey { transform: translate(110px, 46px) } .pop { display: none } }
</style>
