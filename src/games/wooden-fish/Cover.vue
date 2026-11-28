<!-- 首页卡片动图：木槌一下下敲木鱼，飘出 +1 -->
<script setup lang="ts">
import { t } from '../../i18n'
</script>

<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <ellipse cx="78" cy="88" rx="38" ry="4" fill="rgba(0,0,0,.35)" />
    <g class="fish">
      <path d="M40 62 C40 36 58 24 78 24 C98 24 116 36 116 62 C116 80 100 88 78 88 C56 88 40 80 40 62 Z" fill="#c27330" />
      <path d="M46 66 C60 76 96 76 110 66 C106 80 94 84 78 84 C62 84 50 80 46 66 Z" fill="#3a1805" />
      <path d="M60 42 q6 -6 12 0 M72 42 q6 -6 12 0 M66 50 q6 -6 12 0" fill="none" stroke="#6e3510" stroke-width="2" stroke-linecap="round" opacity=".6" />
      <circle cx="98" cy="46" r="4" fill="none" stroke="#6e3510" stroke-width="2" opacity=".7" />
      <ellipse cx="62" cy="34" rx="12" ry="5" fill="#fff" opacity=".22" transform="rotate(-18 62 34)" />
    </g>
    <g class="mallet">
      <rect x="84" y="9" width="48" height="5" rx="2.5" fill="#8a4b1c" />
      <ellipse cx="80" cy="11.5" rx="11" ry="9" fill="#a65a22" />
    </g>
    <text x="154" y="40" text-anchor="end" class="plus">{{ t('wf.cover') }}</text>
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.fish { transform-box: fill-box; transform-origin: 50% 100%; animation: thump 1.2s ease-out infinite; }
@keyframes thump { 0%, 22%, 50%, 100% { transform: scale(1); } 30% { transform: scale(1.05, .93); } }
.mallet { transform-box: fill-box; transform-origin: 100% 50%; animation: swing 1.2s ease-in-out infinite; }
@keyframes swing { 0%, 60%, 100% { transform: rotate(18deg); } 28% { transform: rotate(-14deg); } }
.plus { font-size: 11px; font-weight: 900; fill: #ffe2a3; animation: rise 1.2s ease-out infinite; }
@keyframes rise {
  0%, 26% { opacity: 0; transform: translateY(6px); }
  36% { opacity: 1; }
  90%, 100% { opacity: 0; transform: translateY(-18px); }
}
@media (prefers-reduced-motion: reduce) { .fish, .mallet, .plus { animation: none; } }
</style>
