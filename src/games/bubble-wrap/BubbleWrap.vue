<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RotateCcw, Volume2, VolumeX } from 'lucide-vue-next'

const KEY = 'bubble-wrap:total'
const sheet = ref<HTMLElement | null>(null)
const cols = ref(0)
const rows = ref(0)
const popped = ref<boolean[]>([])
const total = ref(Number(localStorage.getItem(KEY)) || 0)
const muted = ref(false)
const fresh = ref(0) // 换纸时触发入场动画

const left = computed(() => popped.value.filter(p => !p).length)

function newSheet() {
  popped.value = Array(cols.value * rows.value).fill(false)
  fresh.value++
}

function layout() {
  const el = sheet.value
  if (!el) return
  const size = el.clientWidth < 520 ? 46 : 58
  const c = Math.max(4, Math.floor(el.clientWidth / size))
  const r = Math.max(4, Math.floor(el.clientHeight / size))
  if (c === cols.value && r === rows.value) return
  cols.value = c
  rows.value = r
  newSheet()
}

// ---------- 声音：一小段带通滤波的噪声 = “啪” ----------
let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null
function pop() {
  if (muted.value) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  if (!noise) {
    const len = Math.floor(ctx.sampleRate * 0.07)
    noise = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 5
  }
  const src = ctx.createBufferSource()
  src.buffer = noise
  src.playbackRate.value = 0.8 + Math.random() * 0.5
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 1100 + Math.random() * 1600
  f.Q.value = 1.4
  const g = ctx.createGain()
  g.gain.value = 1.4
  src.connect(f).connect(g).connect(ctx.destination)
  src.start()
}

function burst(i: number) {
  if (popped.value[i] !== false) return
  popped.value[i] = true
  total.value++
  localStorage.setItem(KEY, String(total.value))
  pop()
  navigator.vibrate?.(8)
  if (left.value === 0) setTimeout(newSheet, 700)
}

// ---------- 按住拖动连续捏 ----------
let pressing = false
function hit(e: PointerEvent) {
  const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-i]')
  if (el) burst(Number(el.dataset.i))
}
function down(e: PointerEvent) { pressing = true; hit(e) }
function move(e: PointerEvent) { if (pressing) hit(e) }
function up() { pressing = false }

let ro: ResizeObserver | null = null
onMounted(() => {
  layout()
  ro = new ResizeObserver(layout)
  if (sheet.value) ro.observe(sheet.value)
  window.addEventListener('pointerup', up)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  window.removeEventListener('pointerup', up)
  ctx?.close()
})
</script>

<template>
  <div class="bw">
    <div class="bw__bar">
      <span class="bw__stat">还剩 <b class="num">{{ left }}</b> 个</span>
      <span class="bw__stat">累计捏爆 <b class="num">{{ total }}</b></span>
      <span class="bw__tools">
        <button type="button" class="bw__btn" :aria-label="muted ? '打开声音' : '关闭声音'" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button type="button" class="bw__btn" @click="newSheet"><RotateCcw :size="18" /> 换一张</button>
      </span>
    </div>

    <div
      ref="sheet"
      class="bw__sheet"
      @pointerdown.prevent="down"
      @pointermove="move"
      @pointercancel="up"
    >
      <div
        :key="fresh"
        class="bw__grid"
        :style="{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }"
      >
        <span
          v-for="(p, i) in popped"
          :key="i"
          :data-i="i"
          class="bubble"
          :class="{ 'is-popped': p }"
          :style="{ animationDelay: `${(i % cols + Math.floor(i / cols)) * 12}ms` }"
        />
      </div>
    </div>
    <p class="bw__tip">点一下捏一个，按住滑动可以连着捏</p>
  </div>
</template>

<style scoped>
.bw { height: 100%; display: flex; flex-direction: column; gap: 12px; }
.bw__bar { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.bw__stat { color: var(--muted); font-size: 14px; }
.bw__stat b { color: var(--text); font-size: 20px; margin: 0 2px; }
.bw__tools { margin-left: auto; display: flex; gap: 8px; }
.bw__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer; font-weight: 700; font-size: 14px;
}
.bw__btn:hover { background: rgba(255,255,255,.12); }

.bw__sheet {
  flex: 1; min-height: 0; border-radius: 20px; padding: 10px;
  background: linear-gradient(160deg, rgba(137,247,254,.16), rgba(102,166,255,.10)), #0e1424;
  border: 1px solid rgba(137,247,254,.22);
  touch-action: none; user-select: none; -webkit-user-select: none; cursor: pointer;
}
.bw__grid { height: 100%; display: grid; gap: 4px; }

.bubble {
  position: relative; border-radius: 50%; place-self: center; width: 88%; aspect-ratio: 1; max-height: 100%;
  background:
    radial-gradient(circle at 32% 28%, rgba(255,255,255,.95) 0 9%, rgba(255,255,255,.35) 16%, transparent 34%),
    radial-gradient(circle at 50% 60%, rgba(190,235,255,.30), rgba(120,190,255,.16) 60%, rgba(160,220,255,.45) 100%);
  box-shadow: inset 0 -4px 8px rgba(0,30,80,.35), inset 0 2px 3px rgba(255,255,255,.4), 0 3px 6px rgba(0,0,0,.25);
  animation: inflate .35s cubic-bezier(.2,1.4,.4,1) backwards;
  transition: transform .12s, opacity .25s, box-shadow .2s;
}
.bubble:hover:not(.is-popped) { transform: scale(1.05); }
.bubble.is-popped {
  transform: scale(.82, .7); opacity: .4;
  background: radial-gradient(circle at 50% 50%, rgba(200,230,255,.18), rgba(140,190,255,.08) 70%);
  box-shadow: inset 0 1px 2px rgba(0,0,0,.4);
  animation: squish .18s ease-out;
}
.bubble.is-popped::after {
  content: ''; position: absolute; inset: 30% 22%;
  border-top: 2px solid rgba(255,255,255,.35); border-radius: 50%; transform: rotate(-12deg);
}
@keyframes inflate { from { transform: scale(0); } }
@keyframes squish { 0% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(.82, .7); } }
.bw__tip { margin: 0; text-align: center; color: var(--muted); font-size: 13px; }
</style>
