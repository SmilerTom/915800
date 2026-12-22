<!-- 圣诞特效：全屏飘雪（画布，不挡点击）+ 首页顶部的一串彩灯 -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { openSlug } from '../store'

// 彩灯只挂首页：别的页面顶上有返回链接，会挡住
defineProps<{ stringLights: boolean }>()

interface Flake { x: number; y: number; r: number; vy: number; sway: number; phase: number; rot: number; spin: number; crystal: boolean; alpha: number }

const canvas = ref<HTMLCanvasElement | null>(null)
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

let ctx: CanvasRenderingContext2D | null = null
let W = 0, H = 0, raf = 0, last = 0
let flakes: Flake[] = []
let dot: HTMLCanvasElement, star: HTMLCanvasElement

function make(anywhere: boolean): Flake {
  const crystal = Math.random() < 0.16
  const r = crystal ? rnd(6, 11) : rnd(1.4, 4.2)
  return {
    x: rnd(0, W), y: anywhere ? rnd(0, H) : -20, r, crystal,
    vy: crystal ? rnd(26, 44) : 16 + r * 13, // 像素 / 秒，大的近、落得快
    sway: rnd(8, 26), phase: rnd(0, 6.3), rot: rnd(0, 6.3), spin: rnd(-0.6, 0.6),
    alpha: crystal ? rnd(0.45, 0.8) : rnd(0.4, 0.9),
  }
}

/** 雪点和雪花先各画一张小图，之后每帧只贴图，省电 */
function sprites() {
  const mk = (n: number) => Object.assign(document.createElement('canvas'), { width: n, height: n })
  dot = mk(32)
  const d = dot.getContext('2d')!, g = d.createRadialGradient(16, 16, 0, 16, 16, 16)
  g.addColorStop(0, '#fff'); g.addColorStop(0.45, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)')
  d.fillStyle = g; d.fillRect(0, 0, 32, 32)
  star = mk(64)
  const s = star.getContext('2d')!
  s.translate(32, 32); s.strokeStyle = '#eaf4ff'; s.lineWidth = 3; s.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    s.beginPath(); s.moveTo(0, 0); s.lineTo(0, -28)
    for (const [y, l] of [[-12, 7], [-20, 6]]) { s.moveTo(0, y); s.lineTo(-l, y - l); s.moveTo(0, y); s.lineTo(l, y - l) }
    s.stroke(); s.rotate(Math.PI / 3)
  }
}

function resize() {
  const c = canvas.value
  if (!c || !ctx) return
  const dpr = Math.min(devicePixelRatio || 1, 2)
  W = innerWidth; H = innerHeight
  c.width = W * dpr; c.height = H * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  // 按屏幕面积定数量：手机约 40 片，电脑最多 160 片
  const n = Math.round(Math.min(160, Math.max(36, (W * H) / 7500)))
  while (flakes.length < n) flakes.push(make(true))
  flakes.length = n
}

function frame(now: number) {
  raf = requestAnimationFrame(frame)
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (!ctx) return
  ctx.clearRect(0, 0, W, H)
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i]
    f.y += f.vy * dt; f.phase += dt; f.rot += f.spin * dt
    if (f.y > H + 20) { flakes[i] = make(false); continue }
    if (f.x > W) f.x = rnd(0, W) // 窗口变窄后留在右边外面的
    const x = f.x + Math.sin(f.phase) * f.sway
    ctx.globalAlpha = f.alpha
    if (f.crystal) {
      ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.rot)
      ctx.drawImage(star, -f.r, -f.r, f.r * 2, f.r * 2)
      ctx.restore()
    } else ctx.drawImage(dot, x - f.r, f.y - f.r, f.r * 2, f.r * 2)
  }
}

/** 玩游戏、切到别的标签页时停下，不和游戏抢性能 */
function sync() {
  cancelAnimationFrame(raf)
  if (reduced || document.hidden || openSlug.value) return
  last = performance.now()
  raf = requestAnimationFrame(frame)
}
watch(openSlug, sync)

const lights = ref(0)
const onResize = () => { lights.value = Math.ceil(innerWidth / 200); resize() }

onMounted(() => {
  ctx = canvas.value?.getContext('2d') ?? null
  sprites()
  onResize()
  addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', sync)
  sync()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', sync)
})

const BULBS = [
  { x: 18, y: 14, c: '#ff4d5e' }, { x: 58, y: 25, c: '#ffd257' }, { x: 100, y: 29, c: '#3ddc84' },
  { x: 142, y: 25, c: '#4aa8ff' }, { x: 182, y: 14, c: '#ff8ad8' },
]
</script>

<template>
  <canvas ref="canvas" class="xmas-snow" aria-hidden="true" />
  <div v-if="stringLights" class="lights" aria-hidden="true">
    <svg v-for="n in lights" :key="n" width="200" height="52" viewBox="0 0 200 52">
      <path d="M0 0 Q100 56 200 0" fill="none" stroke="#2f5a45" stroke-width="2" />
      <g v-for="(b, i) in BULBS" :key="i" class="bulb" :style="{ color: b.c, animationDelay: `${-((i + n) % 3) * 0.8}s` }">
        <circle :cx="b.x" :cy="b.y + 10" r="11" fill="currentColor" opacity=".22" />
        <rect :x="b.x - 2.5" :y="b.y - 2" width="5" height="5" rx="1" fill="#2f5a45" />
        <ellipse :cx="b.x" :cy="b.y + 9" rx="4.5" ry="6.5" fill="currentColor" />
        <ellipse :cx="b.x - 1.5" :cy="b.y + 7" rx="1.2" ry="2.2" fill="#fff" opacity=".8" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
/* 在内容上面、顶部滚动条和底部导航（40 以上）下面 */
.xmas-snow { position: fixed; inset: 0; z-index: 30; width: 100%; height: 100%; pointer-events: none; }
/* 挂在页面最上面，往下滚就跟着走，不挡内容 */
.lights {
  position: absolute; top: var(--ticker-h, 0px); left: 0; right: 0; z-index: 2;
  display: flex; height: 52px; overflow: hidden; pointer-events: none;
}
.lights svg { flex: none; }
.bulb { animation: bulb 2.4s ease-in-out infinite; }
@keyframes bulb { 50% { opacity: .35; } }
@media (prefers-reduced-motion: reduce) {
  .xmas-snow { display: none; }
  .bulb { animation: none; }
}
</style>
