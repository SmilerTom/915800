<!-- 首页卡片动图：金顶府衙在城墙后，旗子飘动，铜钱气泡上下浮动 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs><linearGradient id="cl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#79b9e2" /><stop offset="1" stop-color="#ddeff3" /></linearGradient></defs>
    <rect width="160" height="100" fill="url(#cl-sky)" />
    <path d="M0 46 Q30 30 60 42 T120 36 T160 42 V60 H0Z" fill="#9db8c6" />
    <rect x="0" y="54" width="160" height="46" fill="#7fb35a" />
    <rect x="0" y="44" width="160" height="12" fill="#8e949a" />
    <g fill="#767c82"><rect x="4" y="40" width="7" height="5" /><rect x="18" y="40" width="7" height="5" /><rect x="32" y="40" width="7" height="5" /><rect x="120" y="40" width="7" height="5" /><rect x="134" y="40" width="7" height="5" /><rect x="148" y="40" width="7" height="5" /></g>
    <rect x="58" y="62" width="44" height="22" fill="#f2e8d0" />
    <g fill="#b0231a"><rect x="58" y="62" width="3" height="22" /><rect x="70" y="62" width="3" height="22" /><rect x="87" y="62" width="3" height="22" /><rect x="99" y="62" width="3" height="22" /></g>
    <rect x="76" y="70" width="8" height="14" fill="#5a3424" />
    <path d="M48 64 Q58 62 62 52 H98 Q102 62 112 64 Z" fill="#d9a23a" />
    <rect x="66" y="42" width="28" height="12" fill="#f2e8d0" />
    <path d="M58 44 Q66 42 70 34 H90 Q94 42 102 44 Z" fill="#d9a23a" />
    <rect x="52" y="84" width="56" height="5" fill="#a89a84" />
    <g class="flag"><rect x="22" y="56" width="2" height="30" fill="#4a3424" /><path d="M24 57 Q32 55 38 58 L37 68 Q31 66 24 67 Z" fill="#c2412f" /></g>
    <g class="bub">
      <circle cx="128" cy="60" r="9" fill="#fffdf4" stroke="#e0b354" stroke-width="1.5" />
      <circle cx="128" cy="60" r="5" fill="#f2c34e" /><rect x="126.5" y="58.5" width="3" height="3" fill="#7a5418" />
    </g>
    <g class="coin"><circle cx="128" cy="60" r="3" fill="#f2c34e" /></g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.flag path { transform-box: fill-box; transform-origin: 0 50%; animation: wave 1.2s ease-in-out infinite; }
.bub { animation: bob 1.6s ease-in-out infinite; }
.coin { animation: up 1.6s ease-in infinite; }
@keyframes wave { 50% { transform: skewY(6deg) scaleX(.9) } }
@keyframes bob { 50% { transform: translateY(-4px) } }
@keyframes up { 0%, 40% { transform: none; opacity: 0 } 50% { opacity: 1 } 100% { transform: translate(10px, -50px); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .flag path, .bub, .coin { animation: none } }
</style>
