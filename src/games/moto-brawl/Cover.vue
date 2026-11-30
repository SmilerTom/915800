<!-- 首页卡片动图：黄昏公路上，橙色摩托追上对手一拳打过去，路边灯杆和车道线往后飞 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs>
      <linearGradient id="mb-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3a1650" /><stop offset=".55" stop-color="#ff7a3d" /><stop offset="1" stop-color="#ffc46b" />
      </linearGradient>
    </defs>
    <rect width="160" height="100" fill="url(#mb-sky)" />
    <circle cx="118" cy="30" r="9" fill="#ffe3a0" opacity=".9" />
    <path d="M0 46l18-10 14 6 20-14 18 12 16-8 20 10 22-12 32 16v4H0z" fill="#4a2350" opacity=".85" />
    <rect y="48" width="160" height="52" fill="#2b2a33" />
    <path d="M0 100L74 48h12l74 52z" fill="#55565e" />
    <path d="M0 100L74 48h2L6 100z M160 100L86 48h-2l70 52z" fill="#d23b2f" />
    <g class="lanes"><path d="M79 52h2l1 6h-4z M78 64h4l1.5 9h-7z M76.5 80h7l2.5 14h-12z" fill="#f2f2f2" /></g>
    <g class="pole l"><rect x="-1" y="-22" width="2" height="22" fill="#2b2f34" /><rect x="-1" y="-22" width="8" height="2" fill="#2b2f34" /></g>
    <g class="pole r"><rect x="-1" y="-22" width="2" height="22" fill="#2b2f34" /><rect x="-7" y="-22" width="8" height="2" fill="#2b2f34" /></g>
    <g class="rival">
      <rect x="-3" y="-6" width="6" height="7" rx="2" fill="#111" />
      <path d="M-7-10h14l-3 5h-8z" fill="#1d4ed8" />
      <path d="M-5-20h10l-1 10h-8z" fill="#e5e7eb" />
      <circle cy="-23" r="3.6" fill="#3b82f6" />
      <rect x="-2.5" y="-9" width="5" height="1.6" fill="#ff3030" />
    </g>
    <g class="hero">
      <rect x="-6" y="-14" width="12" height="16" rx="5" fill="#0c0c0e" />
      <path d="M-15-26h30l-7 12h-16z" fill="#ff5a1f" />
      <rect x="-6" y="-21" width="12" height="3" rx="1.5" fill="#ff3030" />
      <path d="M-11-50h22l-3 24h-16z" fill="#1e1e24" />
      <rect x="-1.5" y="-50" width="3" height="24" fill="#ff5a1f" />
      <path d="M-10-26l-9-4m28 4l9-4" stroke="#1b1c22" stroke-width="5" stroke-linecap="round" />
      <g class="fist"><path d="M-10-46l-14-1" stroke="#2a2a30" stroke-width="5" stroke-linecap="round" /><circle cx="-26" cy="-47" r="3.4" fill="#0d0d0f" /></g>
      <path d="M10-46l7 10" stroke="#2a2a30" stroke-width="5" stroke-linecap="round" />
      <circle cy="-56" r="7.5" fill="#ff8a3d" />
      <rect x="-1" y="-63" width="2" height="14" fill="#fff" opacity=".6" />
    </g>
    <g class="pow"><path d="M0-6l2 4 5-2-3 4 5 2-5 1 2 5-4-3-3 4v-5l-5 1 4-3-4-3 5 0z" fill="#ffe14d" /></g>
    <g class="speed" stroke="#fff" stroke-width=".8" opacity=".55">
      <path d="M8 70l-8 4 M14 88l-10 6 M152 70l8 4 M146 88l10 6" />
    </g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.hero { animation: hero 2.4s ease-in-out infinite; }
.fist { animation: fist 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: 100% 50%; }
.rival { animation: rival 2.4s ease-in-out infinite; }
.pow { animation: pow 2.4s ease-out infinite; }
.lanes { animation: lanes .45s linear infinite; }
.pole.l { animation: pl 1.2s linear infinite; }
.pole.r { animation: pr 1.2s linear infinite; animation-delay: -.6s; }
.speed { animation: sp .3s linear infinite alternate; }
@keyframes hero { 0%, 100% { transform: translate(88px, 98px) } 45%, 70% { transform: translate(92px, 96px) rotate(-3deg) } }
@keyframes fist { 0%, 42% { transform: scaleX(.35) } 50%, 62% { transform: scaleX(1) } 72%, 100% { transform: scaleX(.35) } }
@keyframes rival { 0%, 100% { transform: translate(64px, 76px) scale(1.15) } 50% { transform: translate(62px, 76px) scale(1.15) } 58% { transform: translate(54px, 78px) scale(1.15) rotate(-14deg) } 80% { transform: translate(60px, 76px) scale(1.15) rotate(-4deg) } }
@keyframes pow { 0%, 48% { transform: translate(64px, 52px) scale(0); opacity: 0 } 52% { opacity: 1 } 66%, 100% { transform: translate(64px, 52px) scale(1.6); opacity: 0 } }
@keyframes lanes { from { transform: translateY(0) } to { transform: translateY(6px) } }
@keyframes pl { from { transform: translate(66px, 52px) scale(.3); opacity: 0 } 20% { opacity: 1 } to { transform: translate(-6px, 104px) scale(2.2); opacity: 1 } }
@keyframes pr { from { transform: translate(94px, 52px) scale(.3); opacity: 0 } 20% { opacity: 1 } to { transform: translate(166px, 104px) scale(2.2); opacity: 1 } }
@keyframes sp { from { opacity: .25 } to { opacity: .7 } }
</style>
