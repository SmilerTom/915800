<!-- 首屏动画背景：泡泡、果冻、星星、爱心慢慢往上飘，鼠标移动时有景深视差。圣诞特效开着时收起来，免得和飘雪一上一下显得乱 -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { xmas } from '../christmas'

type Kind = 'bubble' | 'jelly' | 'star' | 'heart' | 'ring'
interface Toy { id: number; kind: Kind; x: number; size: number; dur: number; delay: number; depth: number; spin: number; color: [string, string]; drift: number }

const JELLY: [string, string][] = [
  ['#ff5e7e', '#ffa0a8'], ['#ff9a1f', '#ffd36b'], ['#22c37a', '#94f2c0'],
  ['#2e8bff', '#8fd0ff'], ['#9a5cff', '#d6b8ff'], ['#14c4c4', '#9ff7ef'],
]
const KINDS: Kind[] = ['bubble', 'bubble', 'bubble', 'jelly', 'jelly', 'star', 'heart', 'ring']
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

// 窄屏少放一点，省电也不挡字
const count = typeof window !== 'undefined' && window.innerWidth < 640 ? 14 : 24
const toys: Toy[] = Array.from({ length: count }, (_, i) => {
  const kind = KINDS[i % KINDS.length]
  const depth = rnd(0.3, 1) // 越大越近：更大、更快、视差更明显
  return {
    id: i,
    kind,
    x: rnd(0, 100),
    size: (kind === 'bubble' ? rnd(18, 54) : kind === 'jelly' ? rnd(26, 46) : rnd(14, 26)) * (0.6 + depth * 0.6),
    dur: rnd(14, 26) / (0.6 + depth * 0.5),
    delay: -rnd(0, 26), // 负延迟：一打开页面就已经满屏在飘
    depth,
    spin: rnd(-180, 180),
    color: JELLY[i % JELLY.length],
    drift: rnd(-40, 40),
  }
})

const root = ref<HTMLElement | null>(null)
let raf = 0
let tx = 0, ty = 0, cx = 0, cy = 0
function onMove(e: PointerEvent) {
  tx = (e.clientX / window.innerWidth - 0.5) * 2
  ty = (e.clientY / window.innerHeight - 0.5) * 2
}
function loop() {
  cx += (tx - cx) * 0.06
  cy += (ty - cy) * 0.06
  root.value?.style.setProperty('--mx', cx.toFixed(3))
  root.value?.style.setProperty('--my', cy.toFixed(3))
  raf = requestAnimationFrame(loop)
}
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
onMounted(() => {
  if (reduced) return
  window.addEventListener('pointermove', onMove, { passive: true })
  raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  cancelAnimationFrame(raf)
})
</script>

<template>
  <div ref="root" class="hb" aria-hidden="true">
    <span class="hb__glow hb__glow--a" />
    <span class="hb__glow hb__glow--b" />
    <span
      v-for="t in xmas ? [] : toys"
      :key="t.id"
      class="hb__toy"
      :style="{
        left: t.x + '%',
        '--size': t.size + 'px',
        '--dur': t.dur + 's',
        '--delay': t.delay + 's',
        '--depth': t.depth,
        '--spin': t.spin + 'deg',
        '--drift': t.drift + 'px',
        '--c1': t.color[0],
        '--c2': t.color[1],
        opacity: 0.35 + t.depth * 0.55,
        filter: t.depth < 0.5 ? 'blur(1.5px)' : 'none',
      }"
    >
      <span class="hb__rise">
        <svg v-if="t.kind === 'heart'" class="hb__shape hb__shape--heart" viewBox="0 0 24 24">
          <path d="M12 21s-7.6-4.6-9.4-9.3C1.4 8.4 3.5 5 6.9 5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.4 0 5.5 3.4 4.3 6.7C19.6 16.4 12 21 12 21z" />
        </svg>
        <span v-else class="hb__shape" :class="`hb__shape--${t.kind}`" />
      </span>
    </span>
  </div>
</template>

<style scoped>
.hb {
  /* 铺满整屏宽度（首屏容器本身有最大宽度） */
  position: absolute !important; z-index: 0 !important; top: 0; bottom: 0; left: 50%; width: 100vw; translate: -50% 0;
  overflow: hidden; pointer-events: none;
  --mx: 0; --my: 0;
  mask-image: linear-gradient(to bottom, transparent 0, #000 12%, #000 80%, transparent 100%);
}
/* 两团缓慢呼吸的光晕 */
.hb__glow { position: absolute; border-radius: 50%; filter: blur(60px); opacity: .55; animation: breathe 9s ease-in-out infinite; }
.hb__glow--a { width: 46vmax; height: 46vmax; left: -10vmax; top: 10%; background: radial-gradient(circle, rgba(82,39,255,.55), transparent 65%); }
.hb__glow--b { width: 40vmax; height: 40vmax; right: -12vmax; top: 30%; background: radial-gradient(circle, rgba(255,159,252,.45), transparent 65%); animation-delay: -4.5s; }
@keyframes breathe { 50% { transform: scale(1.15) translate(3%, -4%); opacity: .8; } }

/* 外层负责视差，内层负责往上飘，最里层负责形状和自转 */
.hb__toy {
  position: absolute; bottom: 0; width: var(--size); height: var(--size);
  transform: translate(calc(var(--mx) * var(--depth) * -28px), calc(var(--my) * var(--depth) * -20px));
}
.hb__rise { position: absolute; inset: 0; animation: rise var(--dur) linear var(--delay) infinite; }
@keyframes rise {
  0% { transform: translate(0, 10vh); opacity: 0; }
  8% { opacity: 1; }
  50% { transform: translate(var(--drift), -55vh); }
  92% { opacity: 1; }
  100% { transform: translate(0, -120vh); opacity: 0; }
}
.hb__shape { position: absolute; inset: 0; animation: spin calc(var(--dur) * .8) ease-in-out var(--delay) infinite alternate; }
@keyframes spin { to { transform: rotate(var(--spin)); } }

/* 泡泡：透明 + 高光 */
.hb__shape--bubble {
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 28%, rgba(255,255,255,.9) 0 8%, rgba(255,255,255,.25) 16%, transparent 34%),
    radial-gradient(circle at 50% 60%, rgba(180,220,255,.08), rgba(160,200,255,.12) 60%, rgba(220,200,255,.45) 100%);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.25), 0 0 18px rgba(177,158,239,.25);
}
/* 果冻方块 */
.hb__shape--jelly {
  border-radius: 30%;
  background:
    radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 8%, rgba(255,255,255,.18) 22%, transparent 40%),
    linear-gradient(160deg, var(--c2), var(--c1) 70%);
  box-shadow: inset 0 -4px 0 rgba(0,0,0,.18), 0 6px 18px -6px var(--c1);
}
/* 星星 */
.hb__shape--star {
  background: #fff3c4;
  clip-path: polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%);
  filter: drop-shadow(0 0 6px #ffd76a);
  animation: spin calc(var(--dur) * .8) ease-in-out var(--delay) infinite alternate, twinkle 2.4s ease-in-out infinite;
}
@keyframes twinkle { 50% { opacity: .35; } }
/* 爱心 */
.hb__shape--heart { width: 100%; height: 100%; fill: #ff7e9c; filter: drop-shadow(0 0 8px rgba(255,94,126,.6)); }
/* 光圈 */
.hb__shape--ring { border-radius: 50%; border: 2px solid rgba(255,159,252,.6); box-shadow: 0 0 12px rgba(255,159,252,.4); }

@media (prefers-reduced-motion: reduce) {
  .hb__rise, .hb__shape, .hb__glow { animation: none; }
  .hb__toy { display: none; }
}
</style>
