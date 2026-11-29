<!-- 友情链接的插画图标：每个站一张小插画（拼豆板 / 转盘 / 盲盒 / 签筒），悬停卡片时有小动画 -->
<script setup lang="ts">
export type FriendKind = 'pindou' | 'wheel' | 'blindbox' | 'fortune'
const props = defineProps<{ kind: FriendKind; size?: number }>()

// 拼豆板：5×5 钉板，拼出一颗心
const HEART = ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..']
// 心形用同一种颜色才看得出形状；左上角两颗换成黄色当高光
const pegs = HEART.flatMap((row, r) =>
  [...row].map((ch, c) => ({ x: 14 + c * 9, y: 14 + r * 9, on: ch === 'X', color: (r === 1 && c <= 1) || (r === 0 && c === 1) ? '#FFE14D' : '#FFFFFF', i: r * 5 + c })),
)

// 转盘：8 格扇形
const WHEEL = ['#FFE14D', '#FFFFFF', '#FF5A6E', '#FFFFFF', '#4DA3FF', '#FFFFFF', '#3DDC97', '#FFFFFF']
const cx = 32, cy = 35, R = 20
const wedges = WHEEL.map((fill, i) => {
  const a0 = (i / WHEEL.length) * Math.PI * 2, a1 = ((i + 1) / WHEEL.length) * Math.PI * 2
  const p = (a: number) => `${(cx + R * Math.sin(a)).toFixed(2)} ${(cy - R * Math.cos(a)).toFixed(2)}`
  return { fill, d: `M${cx} ${cy} L${p(a0)} A${R} ${R} 0 0 1 ${p(a1)} Z` }
})
const uid = `fi${Math.random().toString(36).slice(2, 8)}`
</script>

<template>
  <span class="fi" :data-kind="props.kind" :style="{ '--s': (props.size ?? 52) + 'px' }" aria-hidden="true">
    <svg viewBox="0 0 64 64" width="100%" height="100%">
      <defs>
        <linearGradient :id="`${uid}-box`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFD873" />
          <stop offset="1" stop-color="#F0A532" />
        </linearGradient>
        <linearGradient :id="`${uid}-tube`" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#7A1218" />
          <stop offset=".45" stop-color="#C3362F" />
          <stop offset="1" stop-color="#6B0F14" />
        </linearGradient>
      </defs>

      <!-- 拼豆工坊 -->
      <g v-if="kind === 'pindou'">
        <rect x="8" y="8" width="48" height="48" rx="9" fill="rgba(255,255,255,.16)" />
        <template v-for="p in pegs" :key="p.i">
          <g v-if="p.on" class="fi__bead" :style="{ '--d': p.i * 18 + 'ms', transformOrigin: `${p.x}px ${p.y}px` }">
            <circle :cx="p.x" :cy="p.y" r="4.1" :fill="p.color" />
            <circle :cx="p.x" :cy="p.y" r="1.5" fill="#C2185B" opacity=".75" />
            <circle :cx="p.x - 1.4" :cy="p.y - 1.5" r="1" fill="#fff" opacity=".7" />
          </g>
          <circle v-else :cx="p.x" :cy="p.y" r="1.4" fill="rgba(255,255,255,.35)" />
        </template>
      </g>

      <!-- 幸运大转盘 -->
      <g v-else-if="kind === 'wheel'">
        <circle :cx="cx" :cy="cy" :r="R + 3.5" fill="#7A2E0E" />
        <circle :cx="cx" :cy="cy" :r="R + 3.5" fill="none" stroke="#FFE14D" stroke-width="1.6" stroke-dasharray="1.6 3.2" />
        <g class="fi__spin" :style="{ transformOrigin: `${cx}px ${cy}px` }">
          <path v-for="(w, i) in wedges" :key="i" :d="w.d" :fill="w.fill" />
        </g>
        <circle :cx="cx" :cy="cy" r="4.2" fill="#FFE14D" stroke="#7A2E0E" stroke-width="1.6" />
        <path d="M32 18 L27 8.5 H37 Z" fill="#FFFFFF" stroke="#7A2E0E" stroke-width="1.6" stroke-linejoin="round" />
      </g>

      <!-- 拆盲盒 -->
      <g v-else-if="kind === 'blindbox'">
        <g class="fi__spark">
          <path d="M14 14 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 Z" fill="#FFE14D" />
          <path d="M50 11 l1.1 2.4 2.4 1.1 -2.4 1.1 -1.1 2.4 -1.1 -2.4 -2.4 -1.1 2.4 -1.1 Z" fill="#fff" />
        </g>
        <rect x="14" y="31" width="36" height="23" rx="3" :fill="`url(#${uid}-box)`" />
        <rect x="14" y="31" width="36" height="4" fill="#C9781B" opacity=".45" />
        <rect x="29" y="31" width="6" height="23" fill="#E63946" />
        <text x="22" y="50" font-size="11" font-weight="900" fill="#B5172B" font-family="system-ui, sans-serif" text-anchor="middle">?</text>
        <g class="fi__lid">
          <rect x="11" y="23" width="42" height="10" rx="3" fill="#FFE59A" />
          <rect x="29" y="23" width="6" height="10" fill="#FF5A6E" />
          <path d="M32 23 C26 14 19 17 23 22 Z" fill="#FF5A6E" />
          <path d="M32 23 C38 14 45 17 41 22 Z" fill="#FF5A6E" />
          <circle cx="32" cy="22.5" r="2.4" fill="#E63946" />
        </g>
      </g>

      <!-- 今日运势：签筒 -->
      <g v-else>
        <g class="fi__sticks">
          <rect x="23" y="13" width="3.4" height="24" rx="1.2" fill="#F6E2B3" transform="rotate(-14 24.7 37)" />
          <rect x="37.6" y="14" width="3.4" height="24" rx="1.2" fill="#F6E2B3" transform="rotate(13 39.3 38)" />
          <rect x="33" y="11" width="3.4" height="26" rx="1.2" fill="#EBD29B" transform="rotate(5 34.7 37)" />
        </g>
        <g class="fi__lucky">
          <rect x="28.3" y="7" width="3.6" height="30" rx="1.2" fill="#FFF3D1" />
          <rect x="28.3" y="7" width="3.6" height="7" rx="1.2" fill="#E63946" />
        </g>
        <rect x="19" y="30" width="26" height="25" rx="4" :fill="`url(#${uid}-tube)`" />
        <ellipse cx="32" cy="30.5" rx="13" ry="3" fill="#4A0A0E" />
        <rect x="19" y="36" width="26" height="2.4" fill="#F3C45A" />
        <rect x="19" y="48" width="26" height="2.4" fill="#F3C45A" />
        <text x="32" y="46.5" font-size="8" font-weight="900" fill="#F3C45A" text-anchor="middle" font-family="'Kaiti SC','STKaiti',serif">签</text>
      </g>
    </svg>
  </span>
</template>

<style scoped>
.fi {
  position: relative; flex: none; display: block;
  width: var(--s); height: var(--s); border-radius: calc(var(--s) * 0.28);
  overflow: hidden;
  box-shadow: 0 10px 24px -10px var(--glow), inset 0 1px 0 rgba(255,255,255,.4), inset 0 0 0 1px rgba(255,255,255,.12);
}
.fi::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(circle at 28% 18%, rgba(255,255,255,.45), transparent 55%);
  mix-blend-mode: soft-light;
}
.fi svg { position: relative; display: block; filter: drop-shadow(0 2px 3px rgba(0,0,0,.25)); }
.fi[data-kind='pindou']   { background: linear-gradient(140deg, #FF5C93, #C2185B); --glow: rgba(242,48,111,.8); }
.fi[data-kind='wheel']    { background: linear-gradient(140deg, #FFB55A, #E2622A); --glow: rgba(224,122,58,.8); }
.fi[data-kind='blindbox'] { background: linear-gradient(140deg, #FF6B7A, #B5172B); --glow: rgba(195,54,47,.8); }
.fi[data-kind='fortune']  { background: linear-gradient(140deg, #4CC59E, #1D6B55); --glow: rgba(58,164,131,.8); }

/* 悬停卡片（.friend）时的小动画 */
.fi__bead, .fi__spin, .fi__lid, .fi__lucky, .fi__spark { transform-box: view-box; transition: transform .5s cubic-bezier(.2,.9,.25,1.3), opacity .3s; }
.fi__spark { opacity: .55; transform-origin: 32px 18px; }
.fi__lid { transform-origin: 32px 30px; }
.friend:hover .fi__bead, .friend:focus-visible .fi__bead { animation: fi-pop .5s var(--d) both; }
.friend:hover .fi__spin, .friend:focus-visible .fi__spin { transform: rotate(405deg); transition-duration: 1.2s; transition-timing-function: cubic-bezier(.15,.8,.2,1); }
.friend:hover .fi__lid, .friend:focus-visible .fi__lid { transform: translate(-2px, -6px) rotate(-10deg); }
.friend:hover .fi__spark, .friend:focus-visible .fi__spark { opacity: 1; transform: scale(1.15); }
.friend:hover .fi__lucky, .friend:focus-visible .fi__lucky { transform: translateY(-5px); }
@keyframes fi-pop { 40% { transform: scale(1.35); } }
@media (prefers-reduced-motion: reduce) {
  .fi__bead, .fi__spin, .fi__lid, .fi__lucky, .fi__spark { transition: none; animation: none !important; }
}
</style>
