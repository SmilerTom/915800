<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Volume2, VolumeX } from 'lucide-vue-next'
import { reportScore } from '../../leaderboard'

const EATEN_KEY = 'slime:eaten'

// ---------------------------------------------------------------- 食物与反应
type React = 'sweet' | 'sparkle' | 'seeds' | 'rainbow' | 'big' | 'spicy' | 'ice' | 'crumbs'
interface Food { e: string; name: string; c: [string, string]; r: React }
const FOODS: Food[] = [
  { e: '🍓', name: '草莓', c: ['#ff6b81', '#ffb3bf'], r: 'sweet' },
  { e: '🍇', name: '葡萄', c: ['#9a5cff', '#d6b8ff'], r: 'sparkle' },
  { e: '🍉', name: '西瓜', c: ['#ff5e7e', '#9be15d'], r: 'seeds' },
  { e: '🍩', name: '甜甜圈', c: ['#ff9ec4', '#ffd76a'], r: 'rainbow' },
  { e: '🍔', name: '汉堡', c: ['#e0a040', '#9be15d'], r: 'big' },
  { e: '🌶️', name: '辣椒', c: ['#ff3b30', '#ff9a45'], r: 'spicy' },
  { e: '🧊', name: '冰块', c: ['#7bc8ff', '#e3f6ff'], r: 'ice' },
  { e: '🍪', name: '饼干', c: ['#c98a4b', '#f0c890'], r: 'crumbs' },
  { e: '🍬', name: '糖果', c: ['#ff7eb3', '#7be2ff'], r: 'sweet' },
  { e: '🍕', name: '披萨', c: ['#ffb347', '#ff6a3d'], r: 'big' },
  { e: '🍦', name: '冰淇淋', c: ['#ffc6e0', '#fff6dc'], r: 'ice' },
  { e: '🧁', name: '纸杯蛋糕', c: ['#c9a0ff', '#ffc6e0'], r: 'rainbow' },
]
const WORDS: Record<React, string[]> = {
  sweet: ['好甜~', '喜欢！', '嗯~♥'],
  sparkle: ['好吃！', '亮晶晶~', '哇哦'],
  seeds: ['噗噗噗！', '有籽！'],
  rainbow: ['变色啦！', '彩虹味~'],
  big: ['嗷呜！', '大口吃！'],
  spicy: ['好辣！！', '辣辣辣！'],
  ice: ['好冰~', '冻住了…'],
  crumbs: ['咔嚓咔嚓', '酥酥的~'],
}
const BASE: [string, string] = ['#7be25a', '#2fb38f']

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)]

// ---------------------------------------------------------------- 状态
const stage = ref<HTMLElement | null>(null)
const slimeEl = ref<HTMLElement | null>(null)
const bodyEl = ref<HTMLElement | null>(null)
const eaten = ref(Number(localStorage.getItem(EATEN_KEY)) || 0)
const muted = ref(false)
const color = ref<[string, string]>(BASE)
const grow = ref(1) // 吃得越多越胖，慢慢会消下去
const mood = ref<React | ''>('')
const opening = ref(0) // 有几口吃的正在飞过来（>0 就张嘴）
const chewing = ref(false)
let moodTimer = 0
let colorTimer = 0
let chewTimer = 0
let sinceBurp = 0

interface Flying { id: number; e: string; x: number; y: number; tx: number; ty: number }
interface Bit { dx: number; dy: number; rot: number; delay: number; ch: string; size: number }
interface Fx { id: number; kind: React | 'burp'; bits: Bit[]; word: string }
const flying = ref<Flying[]>([])
const fxs = ref<Fx[]>([])
let fid = 0

// ---------------------------------------------------------------- 声音
let ctx: AudioContext | null = null
function audio() {
  if (muted.value) return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}
function tone(f1: number, f2: number, dur: number, type: OscillatorType, vol: number, at = 0) {
  const a = audio()
  if (!a) return
  const t = a.currentTime + at
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(f1, t)
  o.frequency.exponentialRampToValueAtTime(f2, t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur)
}
const SOUNDS: Record<React | 'burp' | 'gulp', () => void> = {
  gulp: () => tone(260, 620, 0.12, 'sine', 0.45),
  sweet: () => { tone(880, 1320, 0.15, 'triangle', 0.15, 0.1); tone(1175, 1760, 0.15, 'triangle', 0.12, 0.2) },
  sparkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, f, 0.2, 'sine', 0.1, 0.08 + i * 0.06)),
  seeds: () => [0, 0.1, 0.2].forEach(at => tone(500, 200, 0.06, 'square', 0.08, 0.15 + at)),
  rainbow: () => tone(400, 1600, 0.5, 'sine', 0.15, 0.1),
  big: () => tone(180, 120, 0.2, 'sine', 0.4),
  spicy: () => tone(900, 300, 0.4, 'sawtooth', 0.07, 0.1),
  ice: () => tone(2400, 1800, 0.3, 'sine', 0.08, 0.1),
  crumbs: () => [0, 0.08, 0.16, 0.24].forEach(at => tone(1800, 900, 0.04, 'square', 0.05, at)),
  burp: () => tone(110, 70, 0.45, 'sawtooth', 0.18),
}

// ---------------------------------------------------------------- 喂食
/** 嘴巴在舞台里的位置 */
function mouthPos() {
  const s = stage.value!.getBoundingClientRect()
  const b = bodyEl.value!.getBoundingClientRect()
  return { x: b.left - s.left + b.width / 2, y: b.top - s.top + b.height * 0.6 }
}

function feed(food: Food, from?: { x: number; y: number }) {
  const s = stage.value!.getBoundingClientRect()
  const start = from ?? { x: rnd(0.15, 0.85) * s.width, y: -30 }
  const m = mouthPos()
  const f: Flying = { id: ++fid, e: food.e, x: start.x, y: start.y, tx: m.x - start.x, ty: m.y - start.y }
  flying.value.push(f)
  opening.value++
  setTimeout(() => {
    flying.value = flying.value.filter(x => x.id !== f.id)
    opening.value = Math.max(0, opening.value - 1)
    eat(food)
  }, 520)
}

function onStage(e: PointerEvent) {
  const s = stage.value!.getBoundingClientRect()
  const m = mouthPos()
  const x = e.clientX - s.left
  const y = e.clientY - s.top
  // 点到史莱姆身上 = 戳它一下；点别处 = 从那里扔一个随机食物
  const b = bodyEl.value!.getBoundingClientRect()
  if (e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom) return poke()
  if (Math.hypot(x - m.x, y - m.y) < 30) return
  feed(pick(FOODS), { x, y })
}

function poke() {
  slimeEl.value?.animate(
    [{ transform: 'scale(1,1)' }, { transform: 'scale(1.18,.78)' }, { transform: 'scale(.9,1.12)' }, { transform: 'scale(1.04,.96)' }, { transform: 'scale(1,1)' }],
    { duration: 600, easing: 'ease-out' },
  )
  tone(300, 500, 0.15, 'sine', 0.25)
}

function eat(food: Food) {
  eaten.value++
  localStorage.setItem(EATEN_KEY, String(eaten.value))
  reportScore('slime', eaten.value)
  SOUNDS.gulp()
  SOUNDS[food.r]()
  navigator.vibrate?.(15)

  // 嚼几下
  chewing.value = true
  clearTimeout(chewTimer)
  chewTimer = window.setTimeout(() => (chewing.value = false), 600)
  slimeEl.value?.animate(
    [{ transform: 'scale(1,1)' }, { transform: 'scale(1.12,.88)' }, { transform: 'scale(.95,1.06)' }, { transform: 'scale(1.05,.95)' }, { transform: 'scale(1,1)' }],
    { duration: 500, easing: 'ease-out' },
  )

  // 变成食物的颜色，过几秒变回绿色
  color.value = food.c
  clearTimeout(colorTimer)
  colorTimer = window.setTimeout(() => (color.value = BASE), 4000)

  // 心情（影响表情和身体动画）
  mood.value = food.r
  clearTimeout(moodTimer)
  moodTimer = window.setTimeout(() => (mood.value = ''), 1600)

  grow.value = Math.min(1.6, grow.value + (food.r === 'big' ? 0.12 : 0.04))
  spawnFx(food.r)

  sinceBurp++
  if (sinceBurp >= 6 && Math.random() < 0.5) {
    sinceBurp = 0
    setTimeout(() => {
      spawnFx('burp')
      SOUNDS.burp()
    }, 700)
  }
}

function spawnFx(kind: React | 'burp') {
  const bits: Bit[] = []
  const add = (n: number, f: (i: number) => Partial<Bit>) => {
    for (let i = 0; i < n; i++) bits.push({ dx: 0, dy: 0, rot: 0, delay: 0, ch: '', size: 1, ...f(i) })
  }
  switch (kind) {
    case 'sweet': add(6, () => ({ ch: pick(['💖', '💕', '💗']), dx: rnd(-90, 90), dy: rnd(-150, -90), delay: rnd(0, 250), size: rnd(.8, 1.3) })); break
    case 'sparkle': add(10, i => { const a = (Math.PI * 2 * i) / 10; return { ch: pick(['✨', '⭐']), dx: Math.cos(a) * 110, dy: Math.sin(a) * 80 - 40, size: rnd(.7, 1.2) } }); break
    case 'seeds': add(7, i => ({ dx: (i % 2 ? 1 : -1) * rnd(80, 170), dy: rnd(-90, -20), rot: rnd(-200, 200), delay: i * 60 })); break
    case 'rainbow': add(8, () => ({ ch: '✨', dx: rnd(-110, 110), dy: rnd(-140, -40), delay: rnd(0, 300) })); break
    case 'big': add(1, () => ({})); break
    case 'spicy': add(5, i => ({ dx: (i - 2) * 30, dy: rnd(-150, -110), delay: i * 70, size: rnd(.8, 1.3) })); add(3, i => ({ ch: '🔥', dx: (i - 1) * 50, dy: -60, delay: 100 + i * 80 })); break
    case 'ice': add(9, () => ({ ch: '❄️', dx: rnd(-130, 130), dy: rnd(-130, 20), rot: rnd(-180, 180), delay: rnd(0, 300), size: rnd(.6, 1.2) })); break
    case 'crumbs': add(10, () => ({ dx: rnd(-50, 50), dy: rnd(60, 130), rot: rnd(-180, 180), delay: rnd(0, 250), size: rnd(.6, 1.2) })); break
    case 'burp': add(1, () => ({})); break
  }
  const fx: Fx = { id: ++fid, kind, bits, word: kind === 'burp' ? '嗝~' : pick(WORDS[kind]) }
  fxs.value.push(fx)
  if (fxs.value.length > 8) fxs.value.shift()
  setTimeout(() => (fxs.value = fxs.value.filter(f => f.id !== fx.id)), 1800)
}

// 慢慢消下去
let deflate = 0
onMounted(() => {
  reportScore('slime', eaten.value)
  deflate = window.setInterval(() => (grow.value = Math.max(1, grow.value - 0.01)), 250)
})
onBeforeUnmount(() => {
  clearInterval(deflate)
  clearTimeout(moodTimer)
  clearTimeout(colorTimer)
  clearTimeout(chewTimer)
  ctx?.close()
})

const slimeStyle = computed(() => ({ '--c1': color.value[0], '--c2': color.value[1], '--grow': grow.value }))
</script>

<template>
  <div class="sl">
    <div class="sl__bar">
      <span class="sl__stat">已经吃了 <b class="num">{{ eaten }}</b> 口</span>
      <span class="sl__tools">
        <button type="button" class="sl__btn" :aria-label="muted ? '打开声音' : '关闭声音'" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
      </span>
    </div>

    <div ref="stage" class="sl__stage" @pointerdown.prevent="onStage">
      <!-- 史莱姆 -->
      <div class="sl__home">
        <span class="sl__shadow" :style="{ '--grow': grow }" />
        <div ref="slimeEl" class="slime" :style="slimeStyle">
          <div
            ref="bodyEl"
            class="slime__body"
            :class="[mood && `is-${mood}`, { 'is-open': opening > 0, 'is-chew': chewing }]"
          >
            <span class="slime__shine" />
            <span class="slime__eye slime__eye--l" />
            <span class="slime__eye slime__eye--r" />
            <span class="slime__blush slime__blush--l" />
            <span class="slime__blush slime__blush--r" />
            <span class="slime__mouth" />
          </div>

          <!-- 反应特效：以史莱姆头顶为中心 -->
          <span class="fx-layer" aria-hidden="true">
            <span v-for="f in fxs" :key="f.id" class="fx" :class="`fx--${f.kind}`">
              <span class="fx__word">{{ f.word }}</span>
              <span
                v-for="(b, i) in f.bits"
                :key="i"
                class="bit"
                :style="{ '--dx': b.dx + 'px', '--dy': b.dy + 'px', '--rot': b.rot + 'deg', '--s': b.size, animationDelay: b.delay + 'ms' }"
              >{{ b.ch }}</span>
            </span>
          </span>
        </div>
      </div>

      <!-- 飞向嘴巴的食物 -->
      <span
        v-for="f in flying"
        :key="f.id"
        class="food-fly"
        :style="{ left: f.x + 'px', top: f.y + 'px', '--tx': f.tx + 'px', '--ty': f.ty + 'px' }"
        aria-hidden="true"
      ><span>{{ f.e }}</span></span>
    </div>

    <div class="sl__tray" role="toolbar" aria-label="选择食物">
      <button v-for="f in FOODS" :key="f.e" type="button" class="sl__food" :title="f.name" :aria-label="`喂${f.name}`" @click="feed(f)">
        {{ f.e }}
      </button>
    </div>
    <p class="sl__tip">点下面的食物喂它，或点屏幕任意位置扔一个 · 戳史莱姆身体它会弹一下</p>
  </div>
</template>

<style scoped>
.sl { height: 100%; display: flex; flex-direction: column; gap: 10px; }
.sl__bar { display: flex; align-items: center; gap: 14px; min-height: 38px; }
.sl__stat { color: var(--muted); font-size: 14px; }
.sl__stat b { color: #b9ff8a; font-size: 22px; margin: 0 2px; }
.sl__tools { margin-left: auto; display: flex; gap: 8px; }
.sl__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer;
}

.sl__stage {
  position: relative; flex: 1; min-height: 0; border-radius: 20px; overflow: hidden; cursor: pointer;
  touch-action: manipulation; user-select: none; -webkit-user-select: none;
  background: radial-gradient(ellipse at 50% 100%, rgba(67,198,172,.22), transparent 60%), linear-gradient(#101a22, #0b1016);
  border: 1px solid rgba(123,226,90,.22);
}
.sl__home { position: absolute; left: 50%; bottom: 8%; width: min(44%, 260px); translate: -50% 0; }
.sl__shadow {
  position: absolute; left: 50%; bottom: -4%; width: calc(90% * var(--grow)); height: 12%; translate: -50% 0;
  border-radius: 50%; background: rgba(0,0,0,.4); transition: width .4s;
}
.slime { position: relative; transform-origin: 50% 100%; }
.slime__body {
  position: relative; width: 100%; aspect-ratio: 1.2;
  transform: scale(var(--grow)); transform-origin: 50% 100%;
  background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--c1) 30%, white), var(--c1) 45%, var(--c2));
  box-shadow: inset 0 -14px 24px rgba(0,0,0,.25), 0 14px 40px -10px var(--c1);
  border-radius: 48% 52% 42% 44% / 62% 58% 38% 36%;
  transition: transform .45s cubic-bezier(.2,1.5,.4,1), background .6s, box-shadow .6s;
  animation: idle 3s ease-in-out infinite;
}
@keyframes idle { 50% { border-radius: 52% 48% 44% 42% / 58% 62% 36% 38%; } }
.slime__shine { position: absolute; left: 18%; top: 12%; width: 24%; height: 14%; border-radius: 50%; background: rgba(255,255,255,.65); filter: blur(1px); }
.slime__eye {
  position: absolute; top: 36%; width: 9%; aspect-ratio: .8; border-radius: 50%; background: #123a2c;
  animation: blink 4s infinite; transition: transform .2s;
}
.slime__eye::after { content: ''; position: absolute; left: 20%; top: 15%; width: 35%; height: 35%; border-radius: 50%; background: #fff; }
.slime__eye--l { left: 30%; }
.slime__eye--r { right: 30%; }
@keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
.slime__blush { position: absolute; top: 50%; width: 13%; height: 7%; border-radius: 50%; background: #ff7eb3; opacity: 0; transition: opacity .3s; }
.slime__blush--l { left: 17%; }
.slime__blush--r { right: 17%; }
.slime__mouth {
  position: absolute; left: 50%; top: 52%; width: 16%; height: 8%; translate: -50% 0;
  border: 3px solid #123a2c; border-top: 0; border-radius: 0 0 50% 50% / 0 0 100% 100%;
  transition: all .18s cubic-bezier(.2,1.5,.4,1);
}
/* 张大嘴等吃的 */
.slime__body.is-open .slime__mouth { width: 26%; height: 22%; top: 48%; border: 0; border-radius: 45% 45% 50% 50%; background: #3a0f1a; box-shadow: inset 0 -6px 0 #ff6b81; }
.slime__body.is-open .slime__eye { transform: scale(1.2); }
/* 嚼 */
.slime__body.is-chew .slime__mouth { animation: chew .2s ease-in-out 3; }
@keyframes chew { 50% { width: 10%; height: 5%; } }

/* 各种心情 */
.slime__body.is-sweet .slime__blush, .slime__body.is-rainbow .slime__blush { opacity: .8; }
.slime__body.is-sweet .slime__eye { background: none; transform: scale(1.4); }
.slime__body.is-sweet .slime__eye::after { content: '♥'; left: -20%; top: -40%; width: auto; height: auto; background: none; color: #ff3d7f; font-size: clamp(14px, 4vw, 26px); line-height: 1; }
.slime__body.is-rainbow { animation: hue 1.4s linear, idle 3s ease-in-out infinite; }
@keyframes hue { to { filter: hue-rotate(360deg); } }
.slime__body.is-spicy { animation: spicy-shake .12s linear 10, idle 3s ease-in-out infinite; }
.slime__body.is-spicy .slime__eye { height: 2px; aspect-ratio: auto; border-radius: 2px; top: 40%; }
@keyframes spicy-shake { 25% { translate: -4px 0; } 75% { translate: 4px 0; } }
.slime__body.is-ice { animation: shiver .08s linear 14, idle 3s ease-in-out infinite; filter: saturate(.7) brightness(1.1); }
@keyframes shiver { 50% { translate: 2px 0; } }
.slime__body.is-big .slime__eye { transform: scale(.6); }
.slime__body.is-sparkle .slime__eye::after { width: 55%; height: 55%; box-shadow: 0 0 6px #fff; }

/* ---------- 特效 ---------- */
.fx-layer { position: absolute; left: 50%; top: 10%; width: 0; height: 0; pointer-events: none; z-index: 2; }
.fx { position: absolute; left: 0; top: 0; }
.fx__word {
  position: absolute; translate: -50% -50%; white-space: nowrap; font-size: clamp(20px, 4vw, 28px); font-weight: 900; color: #fff;
  text-shadow: 0 2px 0 rgba(0,0,0,.35), 0 0 16px rgba(155,225,93,.8);
  animation: word 1.2s cubic-bezier(.2,1.6,.4,1) both;
}
@keyframes word { 0% { transform: translateY(0) scale(.3); opacity: 0; } 20% { transform: translateY(-50px) scale(1.15); opacity: 1; } 75% { opacity: 1; } 100% { transform: translateY(-80px); opacity: 0; } }
.fx--spicy .fx__word { color: #ff5a3c; text-shadow: 0 0 16px rgba(255,90,60,.9); }
.fx--ice .fx__word { color: #c9ecff; text-shadow: 0 0 16px rgba(123,200,255,.9); }
.fx--burp .fx__word {
  font-size: 30px; padding: 10px 18px; border-radius: 50%; background: rgba(255,255,255,.12); border: 2px solid rgba(255,255,255,.5);
  animation: burp 1.6s ease-out both; left: 60px;
}
@keyframes burp { 0% { transform: scale(0); opacity: 0; } 25% { transform: translateY(-40px) scale(1.15); opacity: 1; } 80% { transform: translateY(-80px); opacity: 1; } 100% { transform: translateY(-100px) scale(1.3); opacity: 0; } }

.bit { position: absolute; left: 0; top: 0; translate: -50% -50%; font-size: calc(24px * var(--s)); animation: pop-up 1.3s ease-out both; }
@keyframes pop-up {
  0% { transform: translate(0, 30px) scale(.2); opacity: 0; }
  25% { opacity: 1; transform: translate(calc(var(--dx) * .5), calc(var(--dy) * .5)) scale(1.1) rotate(calc(var(--rot) * .5)); }
  100% { transform: translate(var(--dx), var(--dy)) scale(.9) rotate(var(--rot)); opacity: 0; }
}
/* 西瓜籽 */
.fx--seeds .bit { width: 8px; height: 12px; border-radius: 50%; background: #1a1a1a; top: 60px; animation: spit .9s cubic-bezier(.2,.7,.4,1) both; }
@keyframes spit { 0% { transform: translate(0, 0); opacity: 1; } 100% { transform: translate(var(--dx), calc(var(--dy) + 80px)) rotate(var(--rot)); opacity: 0; } }
/* 辣：头顶冒蒸汽 */
.fx--spicy .bit:not(:empty) { font-size: 28px; }
.fx--spicy .bit:empty { width: calc(26px * var(--s)); height: calc(26px * var(--s)); border-radius: 50%; background: rgba(255,255,255,.55); filter: blur(2px); animation: steam 1.2s ease-out both; }
@keyframes steam { 0% { transform: translate(0, 20px) scale(.3); opacity: 0; } 30% { opacity: .9; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.6); opacity: 0; } }
/* 饼干渣往下掉 */
.fx--crumbs .bit { width: calc(8px * var(--s)); height: calc(7px * var(--s)); border-radius: 3px; background: #d9a066; top: 70px; animation: crumb 1s ease-in both; }
@keyframes crumb { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--rot)); opacity: 0; } }

/* ---------- 飞行的食物：外层横向匀速，内层纵向先上后下 = 抛物线 ---------- */
.food-fly { position: absolute; pointer-events: none; z-index: 3; animation: fly-x .52s linear both; }
.food-fly span { display: block; translate: -50% -50%; font-size: 40px; animation: fly-y .52s cubic-bezier(.3,0,.7,1) both; }
@keyframes fly-x { to { transform: translateX(var(--tx)); } }
@keyframes fly-y {
  0% { transform: translateY(0) rotate(0) scale(1); }
  40% { transform: translateY(calc(var(--ty) * .2 - 60px)) rotate(180deg) scale(1.1); }
  100% { transform: translateY(var(--ty)) rotate(360deg) scale(.4); }
}

/* ---------- 食物托盘 ---------- */
.sl__tray { display: flex; gap: 6px; overflow-x: auto; padding: 2px; scrollbar-width: none; justify-content: safe center; }
.sl__tray::-webkit-scrollbar { display: none; }
.sl__food {
  flex: none; width: 48px; height: 48px; border-radius: 14px; font-size: 26px; cursor: pointer;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); transition: transform .15s, background .15s;
}
.sl__food:hover { transform: translateY(-3px) scale(1.08); background: rgba(255,255,255,.12); }
.sl__food:active { transform: scale(.9); }
.sl__tip { margin: 0; text-align: center; color: var(--muted); font-size: 13px; }
@media (prefers-reduced-motion: reduce) { .fx-layer { display: none; } }
</style>
