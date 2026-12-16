<!-- 首页卡片动图：黄昏的草原上，晨星在天边闪烁，持剑骑士挥剑劈向扑来的灰狼，村民头顶的「!」上下跳动 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs>
      <linearGradient id="ds-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2a2350" />
        <stop offset=".55" stop-color="#a8506a" />
        <stop offset="1" stop-color="#f0a55a" />
      </linearGradient>
      <radialGradient id="ds-star">
        <stop offset="0" stop-color="#fffbe6" />
        <stop offset=".3" stop-color="#ffe27a" />
        <stop offset="1" stop-color="#ffe27a" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="160" height="100" fill="url(#ds-sky)" />
    <circle class="tw" cx="128" cy="20" r="14" fill="url(#ds-star)" />
    <path d="M128 11l1.6 7.4L137 20l-7.4 1.6L128 29l-1.6-7.4L119 20l7.4-1.6z" fill="#fffbe6" class="tw" />
    <circle cx="20" cy="14" r=".8" fill="#fff" /><circle cx="52" cy="8" r=".6" fill="#fff" /><circle cx="84" cy="18" r=".7" fill="#fff" />
    <path d="M0 62l18-12 14 8 20-16 18 14 16-10 22 14 20-12 32 14v38H0z" fill="#3a3450" opacity=".7" />
    <rect y="66" width="160" height="34" fill="#5d8a44" />
    <path d="M0 66h160v4H0z" fill="#6f9e4e" />
    <path d="M0 84c30-4 60 6 92 2s50-6 68-2v16H0z" fill="#b89462" />
    <g transform="translate(24 66)">
      <rect x="-3" y="-18" width="6" height="18" fill="#5a3d26" />
      <circle cx="-7" cy="-22" r="9" fill="#356b31" /><circle cx="7" cy="-23" r="9" fill="#3f7d3a" /><circle cx="0" cy="-30" r="10" fill="#4f9a45" />
    </g>
    <g transform="translate(140 74)">
      <path d="M-14 -14h28v14h-28z" fill="#d9c6a0" /><path d="M-18 -13L-8 -26h16l10 13z" fill="#a8423a" />
      <rect x="-3" y="-8" width="6" height="8" fill="#5a3a22" />
    </g>
    <g transform="translate(140 50)">
      <text class="bang" x="0" y="0" text-anchor="middle" font-size="11" font-weight="900" fill="#ffd24a" stroke="#000" stroke-width=".6">!</text>
    </g>
    <g class="wolf" transform="translate(104 80)">
      <ellipse cx="0" cy="1" rx="13" ry="3" fill="#000" opacity=".25" />
      <path d="M-9 -7l-3 7M-4 -7l2 7M6 -7l3 7M10 -7l-2 7" stroke="#5c5f68" stroke-width="2.4" stroke-linecap="round" />
      <ellipse cx="0" cy="-10" rx="12" ry="6" fill="#8d9098" />
      <path d="M11 -10l-4 -7 2-1 4 5z" fill="#8d9098" />
      <ellipse cx="-12" cy="-14" rx="6" ry="5" fill="#8d9098" />
      <ellipse cx="-17" cy="-12" rx="4.5" ry="2.6" fill="#8d9098" />
      <path d="M-10 -18l-1 -5 3 3zM-14 -18l-1 -5 3 3z" fill="#5c5f68" />
      <rect x="-15" y="-16" width="2" height="1.6" fill="#ffd84a" />
    </g>
    <g transform="translate(66 82)">
      <ellipse cx="0" cy="1" rx="10" ry="3" fill="#000" opacity=".25" />
      <path d="M-5 -24q-9 10 -6 22l12 -2z" fill="#a3302a" />
      <rect x="-5" y="-9" width="4" height="9" fill="#4a4f5a" /><rect x="1" y="-9" width="4" height="9" fill="#4a4f5a" />
      <rect x="-7" y="-26" width="14" height="18" rx="4" fill="#8d9098" />
      <rect x="-7" y="-14" width="14" height="2.4" fill="#e2b75a" />
      <path d="M-14 -24h9v10q-2 6 -5 7q-4 -3 -4 -7z" fill="#3d5f8f" stroke="#e2b75a" stroke-width="1" />
      <circle cx="1" cy="-31" r="6.5" fill="#f0c9a0" />
      <path d="M-6.5 -31a7.5 7.5 0 0 1 15 0z" fill="#aeb8c4" /><rect x="0" y="-41" width="2.5" height="5" fill="#e2b75a" />
      <rect x="4" y="-32" width="2" height="2.4" fill="#1a1410" />
      <g class="sword"><path d="M6 -20l2 -1 16 -14 1 3 -15 15z" fill="#dfe6ee" /><path d="M4 -22l6 6" stroke="#e2b75a" stroke-width="2.4" /></g>
    </g>
    <path class="slash" d="M78 58q14 4 18 20" fill="none" stroke="#fff6d0" stroke-width="2.4" stroke-linecap="round" />
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.tw { transform-box: fill-box; transform-origin: center; animation: tw 2.4s ease-in-out infinite; }
.bang { animation: bang 1s ease-in-out infinite; }
.sword { transform-box: view-box; transform-origin: 70px 62px; animation: sword 1.4s ease-in-out infinite; }
.slash { opacity: 0; animation: slash 1.4s ease-out infinite; }
.wolf { animation: wolf 1.4s ease-in-out infinite; }
@keyframes tw { 50% { transform: scale(.75); opacity: .75 } }
@keyframes bang { 50% { transform: translateY(-3px) } }
@keyframes sword { 0%, 35% { transform: rotate(-60deg) } 50%, 100% { transform: rotate(10deg) } }
@keyframes slash { 0%, 42% { opacity: 0 } 50% { opacity: 1 } 75%, 100% { opacity: 0 } }
@keyframes wolf { 0%, 40% { transform: translate(110px, 80px) } 55% { transform: translate(98px, 78px) } 62% { transform: translate(112px, 80px) } 100% { transform: translate(110px, 80px) } }
@media (prefers-reduced-motion: reduce) { .tw, .bang, .sword, .slash, .wolf { animation: none } }
</style>
