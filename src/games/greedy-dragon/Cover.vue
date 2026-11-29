<!-- 首页卡片动图：一条红色小龙在夜空里游动，追着发光的龙珠 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <rect width="160" height="100" class="sky" />
    <g class="cloud">
      <path d="M20 78 a7 7 0 0 1 12 -6 a8 8 0 0 1 14 2 M18 80 h34" />
      <path d="M112 26 a7 7 0 0 1 12 -6 a8 8 0 0 1 14 2 M110 28 h34" />
    </g>
    <circle cx="128" cy="52" r="10" class="halo" />
    <circle cx="128" cy="52" r="4.5" class="pearl" />
    <g class="dragon">
      <path d="M18 52 C 34 34, 50 70, 66 52 S 98 34, 108 50" class="body-out" />
      <path d="M18 52 C 34 34, 50 70, 66 52 S 98 34, 108 50" class="body" />
      <path d="M18 52 C 34 34, 50 70, 66 52 S 98 34, 108 50" class="spine" />
      <g transform="translate(110 50) rotate(20)">
        <path d="M-4 -5 L-12 -12 M-4 5 L-12 12" class="horn" />
        <ellipse cx="0" cy="0" rx="8" ry="6.5" class="head" />
        <ellipse cx="6" cy="0" rx="4" ry="4" class="snout" />
        <circle cx="1" cy="-3.4" r="1.8" class="eye" />
        <circle cx="1" cy="3.4" r="1.8" class="eye" />
        <path d="M9 -2 q6 -4 12 -2 M9 2 q6 4 12 2" class="whisker" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.sky { fill: #18193a; }
.cloud path { fill: none; stroke: rgba(255, 214, 140, .18); stroke-width: 1.4; }
.halo { fill: rgba(160, 220, 255, .25); animation: glow 1.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.pearl { fill: #e8f6ff; }
.body-out { fill: none; stroke: #5a0f12; stroke-width: 11; stroke-linecap: round; }
.body { fill: none; stroke: #d8332a; stroke-width: 8; stroke-linecap: round; }
.spine { fill: none; stroke: #ffc53d; stroke-width: 2; stroke-dasharray: 3 5; stroke-linecap: round; animation: slither .6s linear infinite; }
.head { fill: #d8332a; stroke: #5a0f12; stroke-width: 1.2; }
.snout { fill: #e85a3c; }
.eye { fill: #fff8e0; }
.horn, .whisker { fill: none; stroke: #ffc53d; stroke-width: 1.4; stroke-linecap: round; }
.dragon { animation: swim 2.4s ease-in-out infinite; }
@keyframes swim { 50% { transform: translate(4px, -3px); } }
@keyframes slither { to { stroke-dashoffset: -8; } }
@keyframes glow { 50% { transform: scale(1.3); opacity: .6; } }
@media (prefers-reduced-motion: reduce) { .dragon, .spine, .halo { animation: none; } }
</style>
