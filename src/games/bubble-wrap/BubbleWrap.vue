<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RotateCcw, Volume2, VolumeX } from 'lucide-vue-next'
import { reportScore } from '../../leaderboard'
import { t, tl } from '../../i18n'

const TOTAL_KEY = 'bubble-wrap:total'
const LUCKY_RATE = 0.06 // 金色幸运泡泡的概率

const sheet = ref<HTMLElement | null>(null)
const cols = ref(0)
const rows = ref(0)
const popped = ref<boolean[]>([])
const lucky = ref<Set<number>>(new Set())
const total = ref(Number(localStorage.getItem(TOTAL_KEY)) || 0)
const muted = ref(false)
const fresh = ref(0) // 换纸时触发入场动画

const left = computed(() => popped.value.filter(p => !p).length)

function newSheet() {
  const n = cols.value * rows.value
  popped.value = Array(n).fill(false)
  const s = new Set<number>()
  for (let i = 0; i < n; i++) if (Math.random() < LUCKY_RATE) s.add(i)
  lucky.value = s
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

// ---------------------------------------------------------------- 特效
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)]
const EMOJI = ['⭐', '💖', '🌸', '🍬', '🎈', '🐟', '✨', '🦋', '🍀', '🫧', '🍭', '🌈']
const CONFETTI = ['#ff7eb3', '#ffd76a', '#7be2ff', '#b9ff8a', '#c9a0ff', '#ffffff']
type Kind = 'emoji' | 'word' | 'confetti' | 'ring'

interface Bit { dx: number; dy: number; rot: number; color: string; ch: string; delay: number }
interface Fx { id: number; kind: Kind | 'lucky'; x: number; y: number; bits: Bit[] }
const fxs = ref<Fx[]>([])
const party = ref(0) // 整张捏完的庆祝
let fid = 0

function confettiBits(n: number, spread: number): Bit[] {
  return Array.from({ length: n }, () => {
    const a = rnd(0, Math.PI * 2)
    const r = rnd(spread * 0.4, spread)
    return { dx: Math.cos(a) * r, dy: Math.sin(a) * r - 20, rot: rnd(-400, 400), color: pick(CONFETTI), ch: '', delay: rnd(0, 60) }
  })
}

function spawnFx(i: number, isLucky: boolean) {
  const x = ((i % cols.value) + 0.5) / cols.value * 100
  const y = (Math.floor(i / cols.value) + 0.5) / rows.value * 100
  let fx: Fx
  if (isLucky) {
    fx = { id: ++fid, kind: 'lucky', x, y, bits: confettiBits(18, 90) }
  } else {
    const kind = pick<Kind>(['emoji', 'emoji', 'word', 'confetti', 'ring'])
    const bits: Bit[] =
      kind === 'emoji' ? [{ dx: rnd(-20, 20), dy: rnd(-70, -45), rot: rnd(-30, 30), color: '', ch: pick(EMOJI), delay: 0 }]
      : kind === 'word' ? [{ dx: 0, dy: -36, rot: rnd(-15, 15), color: pick(CONFETTI), ch: pick(tl('bw.sounds')) + '!', delay: 0 }]
      : kind === 'confetti' ? confettiBits(8, 46)
      : [{ dx: 0, dy: 0, rot: 0, color: pick(CONFETTI), ch: '', delay: 0 }]
    fx = { id: ++fid, kind, x, y, bits }
  }
  fxs.value.push(fx)
  if (fxs.value.length > 40) fxs.value.shift() // 滑得再快也不卡
  setTimeout(() => (fxs.value = fxs.value.filter(f => f.id !== fx.id)), 1100)
}

// ---------------------------------------------------------------- 声音
let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null
function audio() {
  if (muted.value) return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}
/** 一小段带通滤波的噪声 = “啪” */
function popSound() {
  const a = audio()
  if (!a) return
  if (!noise) {
    const len = Math.floor(a.sampleRate * 0.07)
    noise = a.createBuffer(1, len, a.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 5
  }
  const src = a.createBufferSource()
  src.buffer = noise
  src.playbackRate.value = 0.8 + Math.random() * 0.5
  const f = a.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 1100 + Math.random() * 1600
  f.Q.value = 1.4
  const g = a.createGain()
  g.gain.value = 1.4
  src.connect(f).connect(g).connect(a.destination)
  src.start()
}
/** 叮咚：幸运泡泡 / 整张捏完 */
function sparkle(notes: number[]) {
  const a = audio()
  if (!a) return
  const t = a.currentTime
  notes.forEach((f, i) => {
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = 'triangle'
    o.frequency.value = f
    g.gain.setValueAtTime(0, t + i * 0.07)
    g.gain.linearRampToValueAtTime(0.22, t + i * 0.07 + 0.01)
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.5)
    o.connect(g).connect(a.destination)
    o.start(t + i * 0.07)
    o.stop(t + i * 0.07 + 0.55)
  })
}

// ---------------------------------------------------------------- 捏
function burst(i: number) {
  if (popped.value[i] !== false) return
  popped.value[i] = true
  const isLucky = lucky.value.has(i)
  total.value++
  localStorage.setItem(TOTAL_KEY, String(total.value))
  reportScore('bubble-wrap', total.value)
  popSound()
  if (isLucky) sparkle([880, 1175, 1568])
  navigator.vibrate?.(isLucky ? 25 : 8)
  spawnFx(i, isLucky)
  if (left.value === 0) {
    party.value++
    sparkle([523, 659, 784, 1047, 1319])
    setTimeout(newSheet, 1600)
  }
}

// ---------------------------------------------------------------- 按住拖动连续捏
let pressing = false
function hit(e: PointerEvent) {
  const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-i]')
  if (el) burst(Number(el.dataset.i))
}
function down(e: PointerEvent) { pressing = true; hit(e) }
function move(e: PointerEvent) { if (pressing) hit(e) }
function up() { pressing = false }

const partyBits = computed(() =>
  party.value ? Array.from({ length: 60 }, (_, k) => ({
    k, x: rnd(0, 100), delay: rnd(0, 700), dur: rnd(1300, 2000), rot: rnd(-720, 720), color: pick(CONFETTI), w: rnd(6, 12),
  })) : [],
)

let ro: ResizeObserver | null = null
onMounted(() => {
  reportScore('bubble-wrap', total.value)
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
      <span class="bw__stat">{{ t('bw.left') }} <b class="num">{{ left }}</b></span>
      <span class="bw__stat">{{ t('bw.total') }} <b class="num">{{ total }}</b></span>
      <span class="bw__tools">
        <button type="button" class="bw__btn" :aria-label="muted ? t('sound.on') : t('sound.off')" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button type="button" class="bw__btn" @click="newSheet"><RotateCcw :size="18" /> {{ t('bw.newSheet') }}</button>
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
          :class="{ 'is-popped': p, 'is-lucky': lucky.has(i) }"
          :style="{ animationDelay: `${(i % cols + Math.floor(i / cols)) * 12}ms` }"
        />
      </div>

      <!-- 特效层 -->
      <div class="fx-layer" aria-hidden="true">
        <span v-for="f in fxs" :key="f.id" class="fx" :class="`fx--${f.kind}`" :style="{ left: f.x + '%', top: f.y + '%' }">
          <span v-if="f.kind === 'lucky'" class="lucky-text">{{ t('bw.lucky') }}</span>
          <span
            v-for="(b, k) in f.bits"
            :key="k"
            class="bit"
            :style="{ '--dx': b.dx + 'px', '--dy': b.dy + 'px', '--rot': b.rot + 'deg', '--c': b.color, animationDelay: b.delay + 'ms' }"
          >{{ b.ch }}</span>
        </span>
      </div>

      <!-- 整张捏完：彩纸雨 -->
      <div v-if="party" :key="party" class="party" aria-hidden="true">
        <span class="party__text">{{ t('bw.party') }}</span>
        <i
          v-for="b in partyBits"
          :key="b.k"
          :style="{ left: b.x + '%', background: b.color, width: b.w + 'px', animationDelay: b.delay + 'ms', animationDuration: b.dur + 'ms', '--rot': b.rot + 'deg' }"
        />
      </div>
    </div>
    <p class="bw__tip">{{ t('bw.tip') }}</p>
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
  position: relative; flex: 1; min-height: 0; border-radius: 20px; padding: 10px; overflow: hidden;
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
.bubble.is-lucky:not(.is-popped) {
  background:
    radial-gradient(circle at 32% 28%, #fff 0 9%, rgba(255,255,255,.5) 16%, transparent 34%),
    radial-gradient(circle at 50% 60%, rgba(255,230,140,.55), rgba(255,190,60,.35) 60%, rgba(255,215,106,.8) 100%);
  box-shadow: 0 0 14px 2px rgba(255,200,80,.55), inset 0 -4px 8px rgba(140,80,0,.35);
  animation: inflate .35s cubic-bezier(.2,1.4,.4,1) backwards, shimmer 1.6s ease-in-out infinite .4s;
}
@keyframes shimmer { 50% { box-shadow: 0 0 22px 6px rgba(255,200,80,.8), inset 0 -4px 8px rgba(140,80,0,.35); } }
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

/* ---------- 特效 ---------- */
.fx-layer { position: absolute; inset: 10px; pointer-events: none; }
.fx { position: absolute; width: 0; height: 0; }
.bit { position: absolute; left: 0; top: 0; translate: -50% -50%; white-space: nowrap; animation-fill-mode: both; }

.fx--emoji .bit { font-size: 26px; animation: float 1s ease-out both; }
@keyframes float {
  0% { transform: translate(0, 0) scale(.3) rotate(0); opacity: 0; }
  25% { transform: translate(calc(var(--dx) * .4), calc(var(--dy) * .5)) scale(1.25) rotate(var(--rot)); opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)) scale(1) rotate(var(--rot)); opacity: 0; }
}
.fx--word .bit {
  font-size: 22px; font-weight: 900; color: var(--c); -webkit-text-stroke: 1px rgba(0,0,0,.25);
  text-shadow: 0 2px 8px rgba(0,0,0,.4); animation: word .8s cubic-bezier(.2,1.6,.4,1) both;
}
@keyframes word {
  0% { transform: scale(.2) rotate(0); opacity: 0; }
  30% { transform: translate(0, -18px) scale(1.2) rotate(var(--rot)); opacity: 1; }
  100% { transform: translate(0, var(--dy)) scale(1) rotate(var(--rot)); opacity: 0; }
}
.fx--confetti .bit, .fx--lucky .bit {
  width: 7px; height: 11px; border-radius: 2px; background: var(--c);
  animation: confetti .9s cubic-bezier(.15,.7,.3,1) both;
}
@keyframes confetti {
  0% { transform: translate(0, 0) rotate(0) scale(.5); opacity: 1; }
  100% { transform: translate(var(--dx), calc(var(--dy) + 40px)) rotate(var(--rot)) scale(1); opacity: 0; }
}
.fx--ring .bit {
  width: 40px; height: 40px; border-radius: 50%; border: 3px solid var(--c);
  box-shadow: 0 0 12px var(--c); animation: ring .6s ease-out both;
}
@keyframes ring { from { transform: scale(.3); opacity: 1; } to { transform: scale(2.2); opacity: 0; } }
.fx--lucky .bit { width: 8px; height: 13px; animation-duration: 1.1s; }
.lucky-text {
  position: absolute; translate: -50% -50%; white-space: nowrap; font-size: 26px; font-weight: 900; color: #ffd76a;
  text-shadow: 0 0 16px rgba(255,200,80,.9), 0 2px 0 #b86f00; animation: word 1s cubic-bezier(.2,1.6,.4,1) both; --rot: -8deg; --dy: -60px;
}

/* ---------- 彩纸雨 ---------- */
.party { position: absolute; inset: 0; pointer-events: none; overflow: hidden; display: grid; place-items: center; }
.party__text {
  position: relative; z-index: 1; font-size: clamp(28px, 7vw, 48px); font-weight: 900;
  background: linear-gradient(120deg, #fff, #7be2ff, #ff7eb3); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 4px 0 rgba(61,123,255,.7)) drop-shadow(0 0 20px rgba(123,226,255,.7));
  animation: party-text 1.6s cubic-bezier(.2,1.6,.4,1) both;
}
@keyframes party-text { 0% { transform: scale(.3); opacity: 0; } 20% { transform: scale(1.1); opacity: 1; } 30% { transform: none; } 85% { opacity: 1; } 100% { opacity: 0; } }
.party i { position: absolute; top: -20px; height: 14px; border-radius: 2px; animation: rain linear both; }
@keyframes rain { to { transform: translateY(calc(100cqh + 600px)) rotate(var(--rot)); } }
.party { container-type: size; }

.bw__tip { margin: 0; text-align: center; color: var(--muted); font-size: 13px; }
@media (prefers-reduced-motion: reduce) { .fx-layer, .party i { display: none; } }
</style>
