<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { Lightbulb, RotateCcw, Volume2, VolumeX } from 'lucide-vue-next'
import { reportScore } from '../../leaderboard'
import { t } from '../../i18n'

// ---------------------------------------------------------------- 基础设置
const N = 8
const BEST_KEY = 'jelly-match:best'
/** 6 种果冻：颜色 + 白色图案（颜色和形状双重区分） */
const KINDS = [
  { a: '#ff5e7e', b: '#ffa0a8', path: 'M12 20.5s-7.6-4.6-9.4-9.3C1.4 7.9 3.5 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.4 0 5.5 3.4 4.3 6.7-1.8 4.7-9.4 9.3-9.4 9.3z' },
  { a: '#ff9a1f', b: '#ffd36b', path: 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.1l-5.7 3.2 1.2-6.4-4.7-4.4 6.4-.8z' },
  { a: '#22c37a', b: '#94f2c0', path: 'M12 3.5l9 15.5H3z' },
  { a: '#2e8bff', b: '#8fd0ff', path: 'M12 2.5l8 9.5-8 9.5-8-9.5z' },
  { a: '#9a5cff', b: '#d6b8ff', path: 'M12 4a8 8 0 1 1 0 16a8 8 0 1 1 0-16z' },
  { a: '#14c4c4', b: '#9ff7ef', path: 'M6.5 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z' },
]

interface Tile {
  id: number
  t: number
  r: number
  c: number
  bomb: boolean
  dying: boolean
  born: boolean
  hint: boolean
}

let uid = 0
let alive = true
const sleep = (ms: number) => new Promise<void>(res => setTimeout(res, ms))
const frame = () => new Promise<void>(res => requestAnimationFrame(() => requestAnimationFrame(() => res())))
const rand = (n: number) => Math.floor(Math.random() * n)

// ---------------------------------------------------------------- 状态
const tiles = ref<Tile[]>([])
let grid: (Tile | null)[][] = []
const busy = ref(false)
const sel = ref<Tile | null>(null)
const score = ref(0)
const best = ref(Number(localStorage.getItem(BEST_KEY)) || 0)
const combo = ref(0)
const muted = ref(false)

// 特效
interface Spark { id: number; x: number; y: number; dx: number; dy: number; s: number; color: string }
interface Pop { id: number; x: number; y: number; text: string; big: boolean }
interface Ring { id: number; x: number; y: number }
const sparks = ref<Spark[]>([])
const pops = ref<Pop[]>([])
const rings = ref<Ring[]>([])
const banner = ref<{ id: number; text: string } | null>(null)
const shaking = ref(false)
let fxId = 0

function make(r: number, c: number, t: number): Tile {
  return reactive({ id: ++uid, t, r, c, bomb: false, dying: false, born: false, hint: false }) as Tile
}

// ---------------------------------------------------------------- 判定
const typeAt = (r: number, c: number) => grid[r]?.[c]?.t ?? -1

function lineAt(r: number, c: number) {
  const t = typeAt(r, c)
  if (t < 0) return false
  let h = 1, v = 1
  for (let x = c - 1; typeAt(r, x) === t; x--) h++
  for (let x = c + 1; typeAt(r, x) === t; x++) h++
  for (let y = r - 1; typeAt(y, c) === t; y--) v++
  for (let y = r + 1; typeAt(y, c) === t; y++) v++
  return h >= 3 || v >= 3
}

function swapCells(a: Tile, b: Tile) {
  grid[a.r][a.c] = b
  grid[b.r][b.c] = a
}

/** 找一步能消的走法，没有就返回 null */
function findMove(): [Tile, Tile] | null {
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const a = grid[r][c]
        const b = grid[r + dr]?.[c + dc]
        if (!a || !b) continue
        // 只临时交换格子里的引用（不动坐标），试完换回来
        grid[r][c] = b
        grid[r + dr][c + dc] = a
        const ok = lineAt(r, c) || lineAt(r + dr, c + dc)
        grid[r][c] = a
        grid[r + dr][c + dc] = b
        if (ok) return [a, b]
      }
    }
  }
  return null
}

/** 找出所有要消的：clear 被消掉，keep 变成炸弹，blasts 是爆炸中心 */
function findMatches(prefer: Tile[] = []) {
  const runs: Tile[][] = []
  const scan = (get: (i: number, j: number) => Tile | null) => {
    for (let i = 0; i < N; i++) {
      let run: Tile[] = []
      for (let j = 0; j <= N; j++) {
        const t = j < N ? get(i, j) : null
        if (t && run.length && run[0].t === t.t) run.push(t)
        else {
          if (run.length >= 3) runs.push(run)
          run = t ? [t] : []
        }
      }
    }
  }
  scan((i, j) => grid[i][j])
  scan((i, j) => grid[j][i])

  const clear = new Set<Tile>()
  const keep = new Set<Tile>()
  for (const run of runs) {
    run.forEach(t => clear.add(t))
    if (run.length >= 4) {
      const k = run.find(t => prefer.includes(t)) ?? run[run.length >> 1]
      if (!k.bomb) keep.add(k)
    }
  }
  keep.forEach(k => clear.delete(k))

  const blasts: Tile[] = []
  const queue = [...clear].filter(t => t.bomb)
  while (queue.length) {
    const b = queue.pop()!
    blasts.push(b)
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const n = grid[b.r + dr]?.[b.c + dc]
        if (n && !clear.has(n) && !keep.has(n)) {
          clear.add(n)
          if (n.bomb) queue.push(n)
        }
      }
    }
  }
  return { clear, keep, blasts }
}

// ---------------------------------------------------------------- 开局 / 洗牌
function newGame() {
  if (busy.value) return
  grid = []
  for (let r = 0; r < N; r++) {
    grid.push([])
    for (let c = 0; c < N; c++) {
      let t: number
      do t = rand(KINDS.length)
      while ((c >= 2 && grid[r][c - 1]!.t === t && grid[r][c - 2]!.t === t) ||
             (r >= 2 && grid[r - 1][c]!.t === t && grid[r - 2][c]!.t === t))
      grid[r].push(make(r, c, t))
    }
  }
  if (!findMove()) return newGame()
  tiles.value = grid.flat() as Tile[]
  tiles.value.forEach(t => (t.born = true))
  setTimeout(() => tiles.value.forEach(t => (t.born = false)), 500)
  score.value = 0
  sel.value = null
  armHint()
}

async function shuffle() {
  showBanner(t('jm.shuffle'))
  await sleep(700)
  const all = tiles.value
  do {
    const types = all.map(t => t.t).sort(() => Math.random() - 0.5)
    all.forEach((t, i) => (t.t = types[i]))
  } while (all.some(t => lineAt(t.r, t.c)) || !findMove())
  all.forEach(t => (t.born = true))
  await sleep(450)
  all.forEach(t => (t.born = false))
}

// ---------------------------------------------------------------- 交换与连消
/** 果冻还在棋盘上（没被消掉、坐标对得上） */
const onBoard = (t: Tile) => grid[t.r]?.[t.c] === t

async function trySwap(a: Tile, b: Tile) {
  if (busy.value || !onBoard(a) || !onBoard(b) || Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return
  busy.value = true
  sel.value = null
  clearHint()
  move(a, b)
  await sleep(200)
  const m = findMatches([a, b])
  if (!m.clear.size && !m.keep.size) {
    tone(180, 0.12, 'triangle', 0.25)
    move(a, b)
    await sleep(200)
  } else {
    combo.value = 0
    await resolve(m)
    if (alive && !findMove()) await shuffle()
  }
  busy.value = false
  armHint()
}

function move(a: Tile, b: Tile) {
  swapCells(a, b)
  ;[a.r, b.r] = [b.r, a.r]
  ;[a.c, b.c] = [b.c, a.c]
}

async function resolve(m: ReturnType<typeof findMatches>) {
  while (alive && (m.clear.size || m.keep.size)) {
    combo.value++
    const gained = (m.clear.size + m.keep.size) * 10 * combo.value + m.blasts.length * 50
    score.value += gained
    if (score.value > best.value) {
      best.value = score.value
      localStorage.setItem(BEST_KEY, String(best.value))
      reportScore('jelly-match', best.value)
    }

    // 特效
    const cells = [...m.clear, ...m.keep]
    const cx = cells.reduce((s, t) => s + t.c, 0) / cells.length
    const cy = cells.reduce((s, t) => s + t.r, 0) / cells.length
    addPop(cx, cy, `+${gained}`, combo.value > 1 || m.blasts.length > 0)
    m.clear.forEach(t => burst(t))
    m.blasts.forEach(b => addRing(b.c, b.r))
    if (combo.value >= 2) showBanner(t(combo.value >= 4 ? 'jm.superCombo' : 'jm.combo', { n: combo.value }))
    if (m.blasts.length || combo.value >= 3) shake()
    tone(440 * 1.12 ** Math.min(combo.value, 10), 0.16, 'sine', 0.35)
    if (m.blasts.length) boom()
    navigator.vibrate?.(m.blasts.length ? 40 : 12)

    m.clear.forEach(t => (t.dying = true))
    m.keep.forEach(t => {
      t.bomb = true
      t.born = true
    })
    await sleep(280)
    m.keep.forEach(t => (t.born = false))
    m.clear.forEach(t => (grid[t.r][t.c] = null))
    tiles.value = tiles.value.filter(t => !m.clear.has(t))
    if (sel.value && m.clear.has(sel.value)) sel.value = null

    await gravity()
    await sleep(360)
    m = findMatches()
  }
}

/** 掉落 + 从上方补新果冻 */
async function gravity() {
  const fresh: [Tile, number][] = []
  for (let c = 0; c < N; c++) {
    let w = N - 1
    for (let r = N - 1; r >= 0; r--) {
      const t = grid[r][c]
      if (!t) continue
      grid[r][c] = null
      grid[w][c] = t
      t.r = w
      w--
    }
    const gap = w + 1
    for (let r = w; r >= 0; r--) {
      const t = make(r - gap, c, rand(KINDS.length))
      grid[r][c] = t
      fresh.push([t, r])
    }
  }
  tiles.value.push(...fresh.map(f => f[0]))
  await frame()
  fresh.forEach(([t, r]) => (t.r = r))
}

// ---------------------------------------------------------------- 输入：点两下 或 滑动
let start: { x: number; y: number; t: Tile } | null = null
function down(e: PointerEvent, t: Tile) {
  if (busy.value) return
  start = { x: e.clientX, y: e.clientY, t }
}
function onMove(e: PointerEvent) {
  if (!start) return
  const dx = e.clientX - start.x
  const dy = e.clientY - start.y
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return
  const t = start.t
  start = null
  const [dr, dc] = Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0]
  const n = grid[t.r + dr]?.[t.c + dc]
  if (n) trySwap(t, n)
}
function onUp() {
  if (!start) return
  const t = start.t
  start = null
  if (busy.value) return
  const s = sel.value && onBoard(sel.value) ? sel.value : null
  if (s && s !== t && Math.abs(s.r - t.r) + Math.abs(s.c - t.c) === 1) trySwap(s, t)
  else sel.value = s === t ? null : t
}

// ---------------------------------------------------------------- 提示
let hintTimer = 0
function clearHint() {
  clearTimeout(hintTimer)
  tiles.value.forEach(t => (t.hint = false))
}
function armHint(delay = 7000) {
  clearHint()
  hintTimer = window.setTimeout(showHint, delay)
}
function showHint() {
  if (busy.value) return
  const mv = findMove()
  mv?.forEach(t => (t.hint = true))
}

// ---------------------------------------------------------------- 特效函数
const pct = (n: number) => ((n + 0.5) / N) * 100

function burst(t: Tile) {
  const k = KINDS[t.t]
  const list: Spark[] = []
  for (let i = 0; i < 7; i++) {
    const ang = (Math.PI * 2 * i) / 7 + Math.random() * 0.6
    const dist = 30 + Math.random() * 40
    list.push({
      id: ++fxId, x: pct(t.c), y: pct(t.r),
      dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist,
      s: 5 + Math.random() * 6, color: i % 2 ? k.a : k.b,
    })
  }
  sparks.value.push(...list)
  const ids = new Set(list.map(s => s.id))
  setTimeout(() => (sparks.value = sparks.value.filter(s => !ids.has(s.id))), 700)
}
function addPop(c: number, r: number, text: string, big: boolean) {
  const p = { id: ++fxId, x: pct(c), y: pct(r), text, big }
  pops.value.push(p)
  setTimeout(() => (pops.value = pops.value.filter(x => x.id !== p.id)), 900)
}
function addRing(c: number, r: number) {
  const g = { id: ++fxId, x: pct(c), y: pct(r) }
  rings.value.push(g)
  setTimeout(() => (rings.value = rings.value.filter(x => x.id !== g.id)), 600)
}
function showBanner(text: string) {
  const b = { id: ++fxId, text }
  banner.value = b
  setTimeout(() => banner.value?.id === b.id && (banner.value = null), 1000)
}
function shake() {
  shaking.value = false
  requestAnimationFrame(() => {
    shaking.value = true
    setTimeout(() => (shaking.value = false), 420)
  })
}

// ---------------------------------------------------------------- 声音
let ctx: AudioContext | null = null
function audio() {
  if (muted.value) return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}
function tone(freq: number, dur: number, type: OscillatorType, vol: number) {
  const a = audio()
  if (!a) return
  const t = a.currentTime
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur * 0.6)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur)
}
function boom() {
  const a = audio()
  if (!a) return
  const len = Math.floor(a.sampleRate * 0.4)
  const buf = a.createBuffer(1, len, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  const src = a.createBufferSource()
  src.buffer = buf
  const f = a.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = 600
  const g = a.createGain()
  g.gain.value = 0.9
  src.connect(f).connect(g).connect(a.destination)
  src.start()
}

onMounted(() => {
  reportScore('jelly-match', best.value)
  newGame()
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
})
onBeforeUnmount(() => {
  alive = false
  clearTimeout(hintTimer)
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerup', onUp)
  ctx?.close()
})
</script>

<template>
  <div class="jm">
    <div class="jm__bar">
      <span class="jm__stat">{{ t('jm.score') }} <b class="num">{{ score }}</b></span>
      <span class="jm__stat">{{ t('jm.best') }} <b class="num">{{ best }}</b></span>
      <span class="jm__tools">
        <button type="button" class="jm__btn" :aria-label="muted ? t('sound.on') : t('sound.off')" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button type="button" class="jm__btn" :aria-label="t('jm.hint')" @click="showHint"><Lightbulb :size="18" /></button>
        <button type="button" class="jm__btn" @click="newGame"><RotateCcw :size="18" /> {{ t('jm.restart') }}</button>
      </span>
    </div>

    <div class="jm__area">
      <div class="jm__wrap" :class="{ 'is-shaking': shaking }">
        <div class="jm__board">
          <span class="jm__cells" aria-hidden="true" />
          <div
            v-for="t in tiles"
            :key="t.id"
            class="tile"
            :class="{ 'is-sel': sel === t, 'is-dying': t.dying, 'is-born': t.born, 'is-hint': t.hint, 'is-bomb': t.bomb }"
            :style="{ transform: `translate(${t.c * 100}%, ${t.r * 100}%)`, '--a': KINDS[t.t].a, '--b': KINDS[t.t].b }"
            @pointerdown.prevent="down($event, t)"
          >
            <span class="tile__in">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="KINDS[t.t].path" /></svg>
            </span>
          </div>
        </div>

        <!-- 特效层（不裁剪，粒子可以飞出棋盘） -->
        <div class="fx" aria-hidden="true">
          <span
            v-for="s in sparks"
            :key="s.id"
            class="spark"
            :style="{ left: s.x + '%', top: s.y + '%', '--dx': s.dx + 'px', '--dy': s.dy + 'px', width: s.s + 'px', height: s.s + 'px', background: s.color }"
          />
          <span v-for="g in rings" :key="g.id" class="ring" :style="{ left: g.x + '%', top: g.y + '%' }" />
          <span v-for="p in pops" :key="p.id" class="pop num" :class="{ 'is-big': p.big }" :style="{ left: p.x + '%', top: p.y + '%' }">{{ p.text }}</span>
          <Transition name="banner">
            <span v-if="banner" :key="banner.id" class="banner">{{ banner.text }}</span>
          </Transition>
        </div>
      </div>
    </div>
    <p class="jm__tip">{{ t('jm.tip') }}</p>
  </div>
</template>

<style scoped>
.jm { height: 100%; display: flex; flex-direction: column; gap: 12px; }
.jm__bar { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.jm__stat { color: var(--muted); font-size: 14px; }
.jm__stat b { color: var(--text); font-size: 22px; margin-left: 4px; }
.jm__tools { margin-left: auto; display: flex; gap: 8px; }
.jm__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer; font-weight: 700; font-size: 14px;
}
.jm__btn:hover { background: rgba(255,255,255,.12); }

.jm__area { flex: 1; min-height: 0; display: grid; place-items: center; container-type: size; }
.jm__wrap { position: relative; width: min(100cqw, 100cqh); aspect-ratio: 1; }
.jm__wrap.is-shaking { animation: shake .42s cubic-bezier(.36,.07,.19,.97); }
@keyframes shake {
  20% { transform: translate(-6px, 3px) rotate(-.6deg); }
  40% { transform: translate(6px, -3px) rotate(.6deg); }
  60% { transform: translate(-4px, 2px); }
  80% { transform: translate(3px, -1px); }
}
.jm__board {
  position: absolute; inset: 0; overflow: hidden; border-radius: 20px; touch-action: none;
  background: linear-gradient(160deg, #1e1838, #120f24);
  border: 1px solid rgba(255,159,252,.22);
  box-shadow: 0 30px 80px -30px rgba(166,107,255,.6), inset 0 0 0 1px rgba(255,255,255,.03);
}
.jm__cells {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px);
  background-size: 12.5% 12.5%;
}

/* ---------- 果冻 ---------- */
.tile {
  position: absolute; left: 0; top: 0; width: 12.5%; height: 12.5%; padding: .75%;
  transition: transform .34s cubic-bezier(.3,1.3,.5,1);
  cursor: pointer; user-select: none; -webkit-user-select: none;
}
.tile__in {
  position: relative; display: grid; place-items: center; width: 100%; height: 100%; border-radius: 30%;
  background:
    radial-gradient(circle at 30% 22%, rgba(255,255,255,.75) 0 8%, rgba(255,255,255,.2) 22%, transparent 40%),
    linear-gradient(160deg, var(--b), var(--a) 70%);
  box-shadow: inset 0 -5px 0 rgba(0,0,0,.16), inset 0 2px 0 rgba(255,255,255,.35), 0 5px 12px -4px color-mix(in srgb, var(--a) 70%, black);
  transition: transform .15s;
}
.tile__in svg { width: 52%; height: 52%; fill: rgba(255,255,255,.92); filter: drop-shadow(0 1px 1px rgba(0,0,0,.25)); }
.tile:hover .tile__in { transform: scale(1.05); }
.tile.is-sel .tile__in { transform: scale(1.12); box-shadow: 0 0 0 3px #fff, 0 0 22px 4px var(--b); animation: jiggle .9s ease-in-out infinite; }
.tile.is-hint .tile__in { animation: hint 1s ease-in-out infinite; }
.tile.is-born .tile__in { animation: born .45s cubic-bezier(.2,1.6,.4,1); }
.tile.is-dying { pointer-events: none; }
.tile.is-dying .tile__in { animation: die .28s ease-in forwards; }
.tile.is-bomb .tile__in::after {
  content: ''; position: absolute; inset: -2px; border-radius: inherit;
  border: 3px solid #fff; box-shadow: 0 0 14px 3px #fff, inset 0 0 10px rgba(255,255,255,.8);
  animation: glow 1.1s ease-in-out infinite;
}
@keyframes jiggle { 50% { transform: scale(1.12) rotate(-5deg); } }
@keyframes hint { 25% { transform: rotate(-10deg) scale(1.06); } 75% { transform: rotate(10deg) scale(1.06); } }
@keyframes born { 0% { transform: scale(.2) rotate(-20deg); } }
@keyframes die {
  40% { transform: scale(1.3); filter: brightness(1.8); }
  100% { transform: scale(0) rotate(40deg); opacity: 0; filter: brightness(2); }
}
@keyframes glow { 50% { opacity: .45; transform: scale(1.06); } }

/* ---------- 特效 ---------- */
.fx { position: absolute; inset: 0; pointer-events: none; }
.spark {
  position: absolute; border-radius: 50%; translate: -50% -50%;
  box-shadow: 0 0 8px rgba(255,255,255,.6);
  animation: spark .65s cubic-bezier(.15,.7,.3,1) forwards;
}
@keyframes spark {
  0% { transform: translate(0, 0) scale(1); opacity: 1; }
  100% { transform: translate(var(--dx), calc(var(--dy) + 24px)) scale(.2); opacity: 0; }
}
.ring {
  position: absolute; width: 37.5%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%;
  border: 4px solid #fff; box-shadow: 0 0 30px 8px rgba(255,220,255,.8), inset 0 0 30px rgba(255,255,255,.6);
  animation: ring .55s ease-out forwards;
}
@keyframes ring { from { transform: scale(.2); opacity: 1; } to { transform: scale(1.3); opacity: 0; } }
.pop {
  position: absolute; translate: -50% -50%; font-weight: 700; font-size: 20px; color: #fff; white-space: nowrap;
  text-shadow: 0 2px 0 rgba(0,0,0,.35), 0 0 16px rgba(255,159,252,.9);
  animation: pop .9s ease-out forwards;
}
.pop.is-big { font-size: 28px; color: #ffe27a; }
@keyframes pop {
  0% { transform: translateY(8px) scale(.5); opacity: 0; }
  20% { transform: translateY(0) scale(1.15); opacity: 1; }
  100% { transform: translateY(-60px) scale(1); opacity: 0; }
}
.banner {
  position: absolute; left: 50%; top: 42%; translate: -50% -50%; white-space: nowrap;
  font-size: clamp(26px, 7cqw, 46px); font-weight: 900; letter-spacing: .04em;
  background: linear-gradient(120deg, #fff, #ffe27a 40%, #ff9ffc); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 4px 0 rgba(82,39,255,.7)) drop-shadow(0 0 24px rgba(255,159,252,.8));
}
.banner-enter-active { animation: banner-in .45s cubic-bezier(.2,1.6,.4,1); }
.banner-leave-active { transition: opacity .3s, transform .3s; }
.banner-leave-to { opacity: 0; transform: translateY(-20px); }
@keyframes banner-in { from { transform: scale(.3) rotate(-8deg); opacity: 0; } }

.jm__tip { margin: 0; text-align: center; color: var(--muted); font-size: 13px; }

@media (prefers-reduced-motion: reduce) {
  .jm__wrap.is-shaking { animation: none; }
}
</style>
