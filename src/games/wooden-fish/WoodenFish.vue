<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Volume2, VolumeX, Repeat } from 'lucide-vue-next'
import { reportScore } from '../../leaderboard'
import { t, tl } from '../../i18n'

const MERIT_KEY = 'wooden-fish:merit'
const merit = ref(Number(localStorage.getItem(MERIT_KEY)) || 0)
const combo = ref(0)
const muted = ref(false)
const auto = ref(false)
const knock = ref(0) // 每敲一次 +1，用来重播木鱼/木槌动画
let comboTimer = 0

// ---------------------------------------------------------------- 每敲一下随机一种特效
const KINDS = ['coins', 'lotus', 'ripple', 'petals', 'blessing', 'firework', 'rainbow', 'stars'] as const
type Kind = (typeof KINDS)[number]
const BLESS = ['福', '禄', '寿', '喜', '财', '安']
const FIRE = ['#ffd76a', '#ff7eb3', '#7be2ff', '#b9ff8a', '#ffffff']

interface Bit { dx: number; dy: number; rot: number; delay: number; size: number; color: string; ch: string }
interface Fx { id: number; kind: Kind; x: number; bits: Bit[] }
const fxs = ref<Fx[]>([])
const words = ref<{ id: number; x: number; text: string }[]>([])
const milestone = ref<{ id: number; n: number } | null>(null)
let fid = 0
let lastKind: Kind | null = null

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)]

function makeBits(kind: Kind): Bit[] {
  const bits: Bit[] = []
  const add = (n: number, f: (i: number) => Partial<Bit>) => {
    for (let i = 0; i < n; i++) bits.push({ dx: 0, dy: 0, rot: 0, delay: 0, size: 1, color: '', ch: '', ...f(i) })
  }
  switch (kind) {
    case 'coins': // 金币往上喷再落下
      add(12, () => ({ dx: rnd(-160, 160), dy: rnd(-220, -120), rot: rnd(-540, 540), delay: rnd(0, 80), size: rnd(.8, 1.2) }))
      break
    case 'lotus': // 莲花从木鱼上方升起绽放
      add(1, () => ({}))
      break
    case 'ripple': // 三圈金色光环
      add(3, i => ({ delay: i * 120 }))
      break
    case 'petals': // 樱花从上往下飘
      add(14, () => ({ dx: rnd(-200, 200), dy: rnd(220, 360), rot: rnd(-360, 360), delay: rnd(0, 400), size: rnd(.7, 1.3), ch: pick(['🌸', '🌸', '💮']) }))
      break
    case 'blessing': // 福禄寿喜飞出
      add(4, i => {
        const a = -Math.PI / 2 + (i - 1.5) * 0.55
        return { dx: Math.cos(a) * 170, dy: Math.sin(a) * 150, delay: i * 60, ch: pick(BLESS), rot: rnd(-20, 20) }
      })
      break
    case 'firework': // 烟花炸开
      add(24, i => {
        const a = (Math.PI * 2 * i) / 24
        const r = rnd(110, 160)
        return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, color: pick(FIRE), size: rnd(.7, 1.2) }
      })
      break
    case 'rainbow':
      add(1, () => ({}))
      break
    case 'stars': // 小星星四散闪烁
      add(10, () => ({ dx: rnd(-180, 180), dy: rnd(-160, 60), delay: rnd(0, 200), size: rnd(.6, 1.4), rot: rnd(0, 180) }))
      break
  }
  return bits
}

function spawnFx() {
  let kind = pick(KINDS)
  if (kind === lastKind) kind = pick(KINDS) // 尽量别连着两次一样
  lastKind = kind
  const fx: Fx = { id: ++fid, kind, x: rnd(-20, 20), bits: makeBits(kind) }
  fxs.value.push(fx)
  // 同时最多留 6 个，敲太快也不会卡
  if (fxs.value.length > 6) fxs.value.shift()
  setTimeout(() => (fxs.value = fxs.value.filter(f => f.id !== fx.id)), 1800)

  const w = { id: fx.id, x: rnd(-90, 90), text: pick(tl('wf.words')) }
  words.value.push(w)
  setTimeout(() => (words.value = words.value.filter(x => x.id !== w.id)), 1000)
}

// ---------------------------------------------------------------- 声音：“笃”
let ctx: AudioContext | null = null
function tok(pitch = 1) {
  if (muted.value) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  const t = ctx.currentTime
  const out = ctx.createGain()
  out.gain.setValueAtTime(0.9, t)
  out.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
  out.connect(ctx.destination)
  const base = 520 * pitch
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
/** 里程碑：一串上行的钟声 */
function chime() {
  if (muted.value || !ctx) return
  const t = ctx.currentTime
  ;[660, 880, 990, 1320].forEach((f, i) => {
    const o = ctx!.createOscillator()
    const g = ctx!.createGain()
    o.type = 'sine'
    o.frequency.value = f
    g.gain.setValueAtTime(0, t + i * 0.09)
    g.gain.linearRampToValueAtTime(0.25, t + i * 0.09 + 0.01)
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.9)
    o.connect(g).connect(ctx!.destination)
    o.start(t + i * 0.09)
    o.stop(t + i * 0.09 + 1)
  })
}

function hit() {
  merit.value++
  localStorage.setItem(MERIT_KEY, String(merit.value))
  reportScore('wooden-fish', merit.value)
  combo.value++
  clearTimeout(comboTimer)
  comboTimer = window.setTimeout(() => (combo.value = 0), 1200)
  knock.value++
  tok(0.96 + Math.random() * 0.1)
  navigator.vibrate?.(12)
  spawnFx()
  if (merit.value % 100 === 0) {
    const m = { id: ++fid, n: merit.value }
    milestone.value = m
    chime()
    setTimeout(() => milestone.value === m && (milestone.value = null), 2200)
  }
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
onMounted(() => {
  window.addEventListener('keydown', onKey)
  reportScore('wooden-fish', merit.value)
})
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
      <span class="wf__stat">{{ t('wf.merit') }} <b class="num">{{ merit }}</b></span>
      <span v-if="combo > 1" class="wf__combo num">{{ t('wf.combo', { n: combo }) }}</span>
      <span class="wf__tools">
        <button type="button" class="wf__btn" :aria-label="muted ? t('sound.on') : t('sound.off')" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button type="button" class="wf__btn" :aria-pressed="auto" @click="auto = !auto">
          <Repeat :size="18" /> {{ auto ? t('wf.autoOn') : t('wf.autoOff') }}
        </button>
      </span>
    </div>

    <div class="wf__stage" role="button" tabindex="-1" :aria-label="t('wf.aria')" @pointerdown.prevent="hit">
      <!-- 每满 100 功德：佛光 -->
      <Transition name="ms">
        <div v-if="milestone" :key="milestone.id" class="ms" aria-hidden="true">
          <span class="ms__rays" />
          <span class="ms__text">{{ t('wf.milestone', { n: milestone.n }) }}</span>
        </div>
      </Transition>

      <span class="wf__toy">
        <!-- 特效层：以木鱼为中心 -->
        <span class="fx-layer" aria-hidden="true">
          <span v-for="f in fxs" :key="f.id" class="fx" :class="`fx--${f.kind}`" :style="{ '--x': f.x + 'px' }">
            <template v-if="f.kind === 'lotus'">
              <svg class="lotus" viewBox="0 0 120 80">
                <g fill="#ff9ec4" stroke="#ff6fa5" stroke-width="1.5">
                  <path class="petal p1" d="M60 70 C40 50 38 22 60 6 C82 22 80 50 60 70 Z" />
                  <path class="petal p2" d="M60 70 C30 64 14 40 22 20 C46 26 58 46 60 70 Z" />
                  <path class="petal p3" d="M60 70 C90 64 106 40 98 20 C74 26 62 46 60 70 Z" />
                  <path class="petal p4" d="M60 72 C30 76 6 62 2 48 C26 44 48 56 60 72 Z" />
                  <path class="petal p5" d="M60 72 C90 76 114 62 118 48 C94 44 72 56 60 72 Z" />
                </g>
                <ellipse cx="60" cy="66" rx="10" ry="6" fill="#ffe27a" />
              </svg>
            </template>
            <span v-else-if="f.kind === 'rainbow'" class="rainbow" />
            <template v-else>
              <span
                v-for="(b, i) in f.bits"
                :key="i"
                class="bit"
                :style="{
                  '--dx': b.dx + 'px', '--dy': b.dy + 'px', '--rot': b.rot + 'deg', '--s': b.size,
                  '--c': b.color, animationDelay: b.delay + 'ms',
                }"
              >{{ b.ch }}</span>
            </template>
          </span>
        </span>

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
          <g fill="none" stroke="#5a2a0a" stroke-opacity=".45" stroke-width="3" stroke-linecap="round">
            <path d="M78 62 q14 -14 28 0 M106 62 q14 -14 28 0 M134 62 q14 -14 28 0" />
            <path d="M92 82 q14 -14 28 0 M120 82 q14 -14 28 0" />
            <circle cx="178" cy="86" r="9" />
          </g>
          <circle cx="178" cy="86" r="3.5" fill="#3a1805" />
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

        <span class="words" aria-hidden="true">
          <span v-for="w in words" :key="w.id" class="word" :style="{ '--x': w.x + 'px' }">{{ w.text }}</span>
        </span>
      </span>
    </div>

    <p class="wf__tip">{{ t('wf.tip') }}</p>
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
  display: grid; place-items: center; overflow: hidden; outline: none;
  border-radius: 20px; border: 1px solid rgba(246,211,101,.2); cursor: pointer;
  background: radial-gradient(circle at 50% 70%, rgba(246,190,101,.22), transparent 60%), #120c08;
  touch-action: manipulation; user-select: none; -webkit-user-select: none;
}
.wf__toy { position: relative; width: min(62%, 340px); margin-top: 18%; }
.wf__fish { position: relative; display: block; width: 100%; animation: thump .22s ease-out; transform-origin: 50% 90%; }
@keyframes thump { 30% { transform: scale(1.04, .95); } }
.wf__mallet { position: absolute; width: 58%; left: 40%; top: -34%; transform-origin: 96% 44%; transform: rotate(14deg); }
.wf__mallet.is-hit { animation: swing .26s ease-out; }
@keyframes swing { 35% { transform: rotate(-20deg); } 100% { transform: rotate(14deg); } }

/* ---------- 飘字 ---------- */
.words { position: absolute; left: 50%; top: 0; pointer-events: none; z-index: 3; }
.word {
  position: absolute; left: var(--x); white-space: nowrap; translate: -50% 0;
  font-weight: 900; font-size: 22px; color: #ffe2a3; text-shadow: 0 2px 12px rgba(246,190,101,.8);
  animation: rise 1s ease-out forwards;
}
@keyframes rise {
  from { opacity: 0; transform: translateY(20px) scale(.8); }
  20% { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(-70px); }
}

/* ---------- 特效 ---------- */
.fx-layer { position: absolute; left: 50%; top: 45%; width: 0; height: 0; pointer-events: none; z-index: 2; }
.fx { position: absolute; left: var(--x); top: 0; }
.bit { position: absolute; left: 0; top: 0; translate: -50% -50%; animation-fill-mode: both; }

/* 金币 */
.fx--coins .bit {
  width: calc(22px * var(--s)); height: calc(22px * var(--s)); border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff6c4, #ffd23f 45%, #c98a00);
  box-shadow: inset 0 0 0 2px rgba(150,95,0,.6), 0 0 10px rgba(255,210,63,.6);
  animation: coin 1.3s cubic-bezier(.2,.6,.4,1) both;
}
.fx--coins .bit::after { content: '¥'; position: absolute; inset: 0; display: grid; place-items: center; font-size: 12px; font-weight: 900; color: #8a5a00; }
@keyframes coin {
  0% { transform: translate(0, 0) rotate(0) scale(.3); opacity: 0; }
  10% { opacity: 1; }
  45% { transform: translate(calc(var(--dx) * .8), var(--dy)) rotate(calc(var(--rot) * .5)) scale(1); }
  100% { transform: translate(var(--dx), 160px) rotate(var(--rot)); opacity: 0; }
}

/* 莲花 */
.lotus { position: absolute; width: 150px; left: -75px; top: -150px; overflow: visible; animation: lotus-rise 1.7s ease-out both; filter: drop-shadow(0 0 16px rgba(255,158,196,.7)); }
.petal { transform-box: fill-box; transform-origin: 50% 100%; animation: bloom .6s cubic-bezier(.2,1.5,.4,1) both; }
.p2, .p3 { animation-delay: .08s; }
.p4, .p5 { animation-delay: .16s; }
@keyframes bloom { from { transform: scale(0); } }
@keyframes lotus-rise { 0% { transform: translateY(30px); opacity: 0; } 15% { opacity: 1; } 70% { opacity: 1; } 100% { transform: translateY(-50px); opacity: 0; } }

/* 光环涟漪 */
.fx--ripple .bit {
  width: 160px; height: 120px; border-radius: 50%; border: 3px solid #ffd76a;
  box-shadow: 0 0 20px rgba(255,215,106,.6), inset 0 0 14px rgba(255,215,106,.4);
  animation: ripple 1.1s ease-out both;
}
@keyframes ripple { from { transform: scale(.3); opacity: 1; } to { transform: scale(2.6); opacity: 0; } }

/* 樱花 */
.fx--petals .bit { top: -260px; font-size: calc(22px * var(--s)); animation: fall 1.7s ease-in both; }
@keyframes fall {
  0% { transform: translate(calc(var(--dx) * .3), 0) rotate(0); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)) rotate(var(--rot)); opacity: 0; }
}

/* 福禄寿喜 */
.fx--blessing .bit {
  width: 46px; height: 46px; display: grid; place-items: center; border-radius: 10px;
  background: #e0242f; box-shadow: 0 0 0 3px #ffd76a inset, 0 6px 20px rgba(224,36,47,.5);
  font-size: 26px; font-weight: 900; color: #ffd76a; font-family: 'Noto Sans SC', serif;
  animation: bless 1.4s cubic-bezier(.2,.9,.3,1) both;
}
@keyframes bless {
  0% { transform: translate(0, 0) scale(.2); opacity: 0; }
  25% { opacity: 1; }
  60% { transform: translate(var(--dx), var(--dy)) scale(1.1); opacity: 1; }
  100% { transform: translate(var(--dx), calc(var(--dy) - 30px)) scale(1); opacity: 0; }
}

/* 烟花 */
.fx--firework .bit {
  width: calc(8px * var(--s)); height: calc(8px * var(--s)); border-radius: 50%; top: -120px;
  background: var(--c); box-shadow: 0 0 10px 2px var(--c);
  animation: firework 1.3s cubic-bezier(.1,.7,.3,1) both;
}
@keyframes firework {
  0% { transform: translate(0, 60px) scale(.4); opacity: 0; }
  12% { transform: translate(0, 0) scale(1); opacity: 1; }
  70% { opacity: 1; }
  100% { transform: translate(var(--dx), calc(var(--dy) + 50px)) scale(.3); opacity: 0; }
}

/* 彩虹 */
.rainbow {
  position: absolute; width: 360px; height: 180px; left: -180px; top: -200px; border-radius: 180px 180px 0 0;
  background: radial-gradient(circle at 50% 100%, transparent 54%, #9b5cff 55%, #3d8bff 62%, #22c37a 69%, #ffd23f 76%, #ff9a1f 83%, #ff4d6d 90%, transparent 91%);
  filter: blur(1px) drop-shadow(0 0 12px rgba(255,255,255,.4));
  animation: rainbow 1.6s ease-out both; transform-origin: 50% 100%;
}
@keyframes rainbow { 0% { transform: scaleX(.2) scaleY(0); opacity: 0; } 30% { transform: none; opacity: .9; } 75% { opacity: .9; } 100% { opacity: 0; } }

/* 星星 */
.fx--stars .bit {
  width: calc(18px * var(--s)); height: calc(18px * var(--s)); top: -40px;
  background: #fff6c4; clip-path: polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%);
  filter: drop-shadow(0 0 6px #ffd76a); animation: star 1.2s ease-out both;
}
@keyframes star {
  0% { transform: translate(0, 0) scale(0) rotate(0); opacity: 0; }
  30% { opacity: 1; transform: translate(calc(var(--dx) * .6), calc(var(--dy) * .6)) scale(1.2) rotate(var(--rot)); }
  60% { transform: translate(var(--dx), var(--dy)) scale(.7) rotate(var(--rot)); opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
}

/* ---------- 里程碑佛光 ---------- */
.ms { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; z-index: 4; }
.ms__rays {
  position: absolute; width: 160%; aspect-ratio: 1;
  background: repeating-conic-gradient(rgba(255,215,106,.22) 0 8deg, transparent 8deg 20deg);
  mask-image: radial-gradient(circle, #000 10%, transparent 60%);
  animation: rays 2.2s linear both;
}
@keyframes rays { from { transform: rotate(0) scale(.6); opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } to { transform: rotate(60deg) scale(1.1); opacity: 0; } }
.ms__text {
  position: relative; top: -30%; font-size: clamp(26px, 6vw, 44px); font-weight: 900; letter-spacing: .08em;
  background: linear-gradient(120deg, #fff, #ffd76a, #ffb347); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 0 20px rgba(255,200,80,.9)); animation: ms-text 2.2s ease-out both;
}
@keyframes ms-text { 0% { transform: scale(.4); opacity: 0; } 15% { transform: scale(1.1); opacity: 1; } 25% { transform: none; } 80% { opacity: 1; } 100% { opacity: 0; } }

.wf__tip { margin: 0; text-align: center; color: var(--muted); font-size: 13px; }
@media (prefers-reduced-motion: reduce) { .fx, .ms { display: none; } }
</style>
