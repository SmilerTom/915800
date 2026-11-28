<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Volume2, VolumeX, Repeat } from 'lucide-vue-next'

const KEY = 'wooden-fish:merit'
const merit = ref(Number(localStorage.getItem(KEY)) || 0)
const combo = ref(0)
const muted = ref(false)
const auto = ref(false)
const knock = ref(0) // 每敲一次 +1，用来重播动画
const floats = ref<{ id: number; x: number }[]>([])
let fid = 0
let comboTimer = 0

// ---------- 声音：快速降调的正弦 + 一点高频泛音 = “笃” ----------
let ctx: AudioContext | null = null
function tok() {
  if (muted.value) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  const t = ctx.currentTime
  const out = ctx.createGain()
  out.gain.setValueAtTime(0.9, t)
  out.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
  out.connect(ctx.destination)
  const base = 520 + Math.random() * 30
  for (const [mul, vol] of [[1, 1], [2.7, 0.25]] as const) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(base * mul * 1.6, t)
    o.frequency.exponentialRampToValueAtTime(base * mul, t + 0.03)
    g.gain.value = vol
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 0.3)
  }
}

function hit() {
  merit.value++
  localStorage.setItem(KEY, String(merit.value))
  combo.value++
  clearTimeout(comboTimer)
  comboTimer = window.setTimeout(() => (combo.value = 0), 1200)
  knock.value++
  tok()
  navigator.vibrate?.(12)
  const id = ++fid
  floats.value.push({ id, x: (Math.random() - 0.5) * 120 })
  setTimeout(() => (floats.value = floats.value.filter(f => f.id !== id)), 1000)
}

let autoTimer = 0
watch(auto, on => {
  clearInterval(autoTimer)
  if (on) autoTimer = window.setInterval(hit, 650)
})

function onKey(e: KeyboardEvent) {
  if (e.code === 'Space' || e.key === 'Enter') {
    e.preventDefault()
    if (!e.repeat) hit()
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearInterval(autoTimer)
  clearTimeout(comboTimer)
  ctx?.close()
})
</script>

<template>
  <div class="wf">
    <div class="wf__bar">
      <span class="wf__stat">功德 <b class="num">{{ merit }}</b></span>
      <span v-if="combo > 1" class="wf__combo num">连敲 ×{{ combo }}</span>
      <span class="wf__tools">
        <button type="button" class="wf__btn" :aria-label="muted ? '打开声音' : '关闭声音'" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button type="button" class="wf__btn" :aria-pressed="auto" @click="auto = !auto">
          <Repeat :size="18" /> {{ auto ? '停止自动' : '自动敲' }}
        </button>
      </span>
    </div>

    <button type="button" class="wf__stage" aria-label="敲木鱼" @pointerdown.prevent="hit">
      <span class="wf__floats" aria-hidden="true">
        <span v-for="f in floats" :key="f.id" class="wf__float" :style="{ '--x': f.x + 'px' }">功德 +1</span>
      </span>

      <span class="wf__toy">
      <svg :key="'fish' + knock" class="wf__fish" viewBox="0 0 260 210" aria-hidden="true">
        <defs>
          <radialGradient id="wf-body" cx="38%" cy="30%" r="80%">
            <stop offset="0" stop-color="#e9a25a" />
            <stop offset=".55" stop-color="#b8682a" />
            <stop offset="1" stop-color="#6e3510" />
          </radialGradient>
          <linearGradient id="wf-slot" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stop-color="#1c0b02" />
            <stop offset="1" stop-color="#4a2208" />
          </linearGradient>
        </defs>
        <ellipse cx="130" cy="196" rx="92" ry="10" fill="rgba(0,0,0,.35)" />
        <path d="M30 120 C30 52 80 22 130 22 C180 22 230 52 230 120 C230 170 190 192 130 192 C70 192 30 170 30 120 Z" fill="url(#wf-body)" />
        <!-- 鱼鳞雕花 -->
        <g fill="none" stroke="#5a2a0a" stroke-opacity=".45" stroke-width="3" stroke-linecap="round">
          <path d="M78 62 q14 -14 28 0 M106 62 q14 -14 28 0 M134 62 q14 -14 28 0" />
          <path d="M92 82 q14 -14 28 0 M120 82 q14 -14 28 0" />
          <circle cx="178" cy="86" r="9" />
        </g>
        <circle cx="178" cy="86" r="3.5" fill="#3a1805" />
        <!-- 鱼嘴开口 -->
        <path d="M44 128 C80 150 180 150 216 128 C206 160 176 174 130 174 C84 174 54 160 44 128 Z" fill="url(#wf-slot)" />
        <path d="M44 128 C80 150 180 150 216 128" fill="none" stroke="#f0b877" stroke-opacity=".5" stroke-width="2.5" />
        <ellipse cx="96" cy="58" rx="34" ry="14" fill="#fff" opacity=".18" transform="rotate(-18 96 58)" />
      </svg>

      <svg :key="'mallet' + knock" class="wf__mallet" :class="{ 'is-hit': knock }" viewBox="0 0 160 160" aria-hidden="true">
        <rect x="58" y="64" width="98" height="12" rx="6" fill="#8a4b1c" />
        <rect x="58" y="64" width="98" height="4" rx="2" fill="#c27c40" />
        <ellipse cx="44" cy="70" rx="26" ry="22" fill="#a65a22" />
        <ellipse cx="38" cy="62" rx="10" ry="6" fill="#fff" opacity=".22" />
      </svg>
      </span>
    </button>

    <p class="wf__tip">点木鱼或按空格键敲一下</p>
  </div>
</template>

<style scoped>
.wf { height: 100%; display: flex; flex-direction: column; gap: 12px; }
.wf__bar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; min-height: 38px; }
.wf__stat { color: var(--muted); font-size: 14px; }
.wf__stat b { color: #ffd98a; font-size: 24px; margin-left: 4px; }
.wf__combo {
  font-weight: 700; font-size: 13px; padding: 3px 10px; border-radius: 999px;
  background: rgba(246,211,101,.16); color: #ffd98a; border: 1px solid rgba(246,211,101,.35);
}
.wf__tools { margin-left: auto; display: flex; gap: 8px; }
.wf__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer; font-weight: 700; font-size: 14px;
}
.wf__btn:hover { background: rgba(255,255,255,.12); }
.wf__btn[aria-pressed='true'] { color: #ffd98a; border-color: rgba(246,211,101,.45); background: rgba(246,211,101,.12); }

.wf__stage {
  position: relative; flex: 1; min-height: 0; width: 100%;
  display: grid; place-items: center; overflow: hidden;
  border-radius: 20px; border: 1px solid rgba(246,211,101,.2); cursor: pointer;
  background: radial-gradient(circle at 50% 70%, rgba(246,190,101,.22), transparent 60%), #120c08;
  touch-action: manipulation; user-select: none; -webkit-user-select: none; padding: 0;
}
.wf__toy { position: relative; width: min(62%, 340px); margin-top: 18%; }
.wf__fish { display: block; width: 100%; animation: thump .22s ease-out; transform-origin: 50% 90%; }
@keyframes thump { 30% { transform: scale(1.04, .95); } }

.wf__mallet {
  position: absolute; width: 58%;
  left: 40%; top: -34%;
  transform-origin: 96% 44%; transform: rotate(14deg);
}
.wf__mallet.is-hit { animation: swing .26s ease-out; }
@keyframes swing { 35% { transform: rotate(-20deg); } 100% { transform: rotate(14deg); } }

.wf__floats { position: absolute; left: 50%; top: 22%; pointer-events: none; }
.wf__float {
  position: absolute; left: var(--x); white-space: nowrap; transform: translateX(-50%);
  font-weight: 900; font-size: 22px; color: #ffe2a3; text-shadow: 0 2px 12px rgba(246,190,101,.7);
  animation: rise 1s ease-out forwards;
}
@keyframes rise {
  from { opacity: 0; transform: translate(-50%, 20px) scale(.8); }
  20% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  to { opacity: 0; transform: translate(-50%, -70px); }
}
.wf__tip { margin: 0; text-align: center; color: var(--muted); font-size: 13px; }
</style>
