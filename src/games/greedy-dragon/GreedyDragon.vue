<!-- 贪吃龙：控制一条中国龙吃各色龙珠变长（颜色越稀有分越高），金元宝限时出现；穿墙从另一边飞出，咬到自己就结束 -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RotateCcw, Volume2, VolumeX } from 'lucide-vue-next'
import { t } from '../../i18n'
import { reportScore } from '../../leaderboard'
import { endRound } from '../../challenge'

const BEST_KEY = 'greedy-dragon:best'
const N = 20 // 20×20 格
const CELL = 24
const S = N * CELL // 逻辑尺寸 480
const TAU = Math.PI * 2
const INGOT_PTS = 100
const INGOT_LIFE = 7 // 秒
const PEARL_COUNT = 2 // 场上同时有几颗龙珠

// 龙珠：越稀有分越高。core/mid/edge 是珠子的渐变色，glow 是光晕
interface PearlType { pts: number; w: number; core: string; mid: string; edge: string; glow: string }
const PEARLS: PearlType[] = [
  { pts: 10, w: 40, core: '#ffffff', mid: '#e6f1ff', edge: '#9fb4d6', glow: '220,235,255' },
  { pts: 20, w: 25, core: '#f2fff2', mid: '#7ef0a0', edge: '#1f9a55', glow: '110,240,150' },
  { pts: 30, w: 17, core: '#f0fbff', mid: '#6cc8ff', edge: '#1f63c9', glow: '100,190,255' },
  { pts: 50, w: 11, core: '#fbf2ff', mid: '#c792ff', edge: '#6a2cff', glow: '190,140,255' },
  { pts: 80, w: 7, core: '#fff3f0', mid: '#ff7a6a', edge: '#c8102e', glow: '255,110,100' },
]
function pickPearl() {
  let r = Math.random() * PEARLS.reduce((a, p) => a + p.w, 0)
  for (let i = 0; i < PEARLS.length; i++) { r -= PEARLS[i].w; if (r <= 0) return i }
  return 0
}

interface P { x: number; y: number }
const DIRS: Record<'up' | 'down' | 'left' | 'right', P> = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
}

const area = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const score = ref(0)
const best = ref(Number(localStorage.getItem(BEST_KEY)) || 0)
const length = ref(4)
const muted = ref(false)

type State = 'ready' | 'play' | 'over'
let state: State = 'ready'
let paused = false
let body: P[] = [] // 龙头在前
let prev: P[] = [] // 上一拍每节的位置，用来平滑移动
let dir: P = DIRS.right
let queue: P[] = []
let grow = 0
let eaten = 0
let acc = 0
let tickMs = 140
let pearls: (P & { t: number })[] = []
let ingot: (P & { ttl: number }) | null = null
let time = 0
let shake = 0
let deadT = 0

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; sz: number }
interface Floater { x: number; y: number; txt: string; life: number; color: string }
let particles: Particle[] = []
let floaters: Floater[] = []

// ---------------------------------------------------------------- 声音
let actx: AudioContext | null = null
function tone(f1: number, f2: number, dur: number, type: OscillatorType, vol: number, at = 0) {
  if (muted.value) return
  try {
    actx ??= new AudioContext()
    if (actx.state === 'suspended') actx.resume()
    const a = actx
    const s = a.currentTime + at
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = type
    o.frequency.setValueAtTime(f1, s)
    o.frequency.exponentialRampToValueAtTime(f2, s + dur)
    g.gain.setValueAtTime(vol, s)
    g.gain.exponentialRampToValueAtTime(0.001, s + dur)
    o.connect(g).connect(a.destination)
    o.start(s)
    o.stop(s + dur)
  } catch { /* 不支持声音就算了 */ }
}
const sfx = {
  pearl: (k: number) => { const f = 660 * 2 ** (k / 4); tone(f, f * 1.5, 0.09, 'triangle', 0.18); tone(f * 1.5, f * 2, 0.08, 'sine', 0.1, 0.06) },
  ingot: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f * 1.01, 0.14, 'triangle', 0.16, i * 0.06)),
  turn: () => tone(300, 340, 0.03, 'sine', 0.05),
  over: () => { tone(330, 110, 0.6, 'sawtooth', 0.14); tone(220, 70, 0.7, 'square', 0.06, 0.05) },
}

// ---------------------------------------------------------------- 规则
const same = (a: P, b: P) => a.x === b.x && a.y === b.y
function freeCell(): P {
  for (let i = 0; i < 500; i++) {
    const c = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }
    if (body.some(b => same(b, c)) || pearls.some(p => same(c, p)) || (ingot && same(c, ingot))) continue
    return c
  }
  return { x: 0, y: 0 }
}
function newGame() {
  const y = Math.floor(N / 2)
  body = [{ x: 7, y }, { x: 6, y }, { x: 5, y }, { x: 4, y }]
  prev = body.map(p => ({ ...p }))
  dir = DIRS.right
  queue = []
  grow = 0
  eaten = 0
  score.value = 0
  length.value = body.length
  tickMs = 140
  acc = 0
  ingot = null
  particles = []
  floaters = []
  paused = false
  pearls = []
  for (let k = 0; k < PEARL_COUNT; k++) pearls.push({ ...freeCell(), t: k === 0 ? 0 : pickPearl() })
  state = 'ready'
}
function saveBest() {
  if (score.value <= best.value) return
  best.value = score.value
  try { localStorage.setItem(BEST_KEY, String(best.value)) } catch { /* 隐私模式 */ }
  reportScore('greedy-dragon', best.value)
}

/** 转向：不能直接掉头，最多攒 3 个，快速连按也不会丢 */
function turn(d: P) {
  if (paused) return
  if (state === 'over') return
  const last = queue.length ? queue[queue.length - 1] : dir
  if ((d.x === last.x && d.y === last.y) || (d.x === -last.x && d.y === -last.y)) {
    if (state === 'ready' && d.x === last.x && d.y === last.y) state = 'play'
    return
  }
  if (queue.length < 3) queue.push(d)
  if (state === 'ready') state = 'play'
  sfx.turn()
}

function cellCenter(p: P) { return { x: p.x * CELL + CELL / 2, y: p.y * CELL + CELL / 2 } }
function burst(p: P, colors: string[], n: number) {
  const c = cellCenter(p)
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, s = 40 + Math.random() * 160
    particles.push({ x: c.x, y: c.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.4, color: colors[i % colors.length], sz: 2 + Math.random() * 3 })
  }
}
function pop(p: P, txt: string, color: string) {
  const c = cellCenter(p)
  floaters.push({ x: c.x, y: c.y - 6, txt, life: 1, color })
}

function tick() {
  if (queue.length) dir = queue.shift()!
  const h = body[0]
  const head = { x: (h.x + dir.x + N) % N, y: (h.y + dir.y + N) % N }
  const growing = grow > 0
  const hit = (growing ? body : body.slice(0, -1)).some(b => same(b, head))
  if (hit) { die(); return }
  prev = body.map(p => ({ ...p }))
  body.unshift(head)
  if (growing) { grow--; prev.push({ ...prev[prev.length - 1] }) } else body.pop()

  const pi = pearls.findIndex(p => same(head, p))
  if (pi >= 0) {
    const T = PEARLS[pearls[pi].t]
    score.value += T.pts
    grow += 1
    eaten++
    tickMs = Math.max(62, 140 - eaten * 2.5)
    burst(head, [T.mid, T.core, T.edge], 10 + pearls[pi].t * 4)
    pop(head, '+' + T.pts, T.mid)
    sfx.pearl(pearls[pi].t)
    pearls.splice(pi, 1)
    pearls.push({ ...freeCell(), t: pickPearl() })
    if (!ingot && eaten >= 3 && Math.random() < 0.22) ingot = { ...freeCell(), ttl: INGOT_LIFE }
    saveBest()
  } else if (ingot && same(head, ingot)) {
    score.value += INGOT_PTS
    grow += 2
    burst(head, ['#ffd23f', '#ffb000', '#fff2b0'], 22)
    pop(head, '+' + INGOT_PTS, '#ffd23f')
    shake = 3
    sfx.ingot()
    ingot = null
    saveBest()
  }
  length.value = body.length + grow
}
function die() {
  state = 'over'
  deadT = 0
  shake = 9
  sfx.over()
  burst(body[0], ['#ff5a4a', '#ffd23f'], 26)
  saveBest()
  endRound('greedy-dragon', score.value)
}

function update(dt: number) {
  time += dt
  if (state === 'play') {
    acc += dt * 1000
    while (acc >= tickMs && state === 'play') { acc -= tickMs; tick() }
    if (ingot) { ingot.ttl -= dt; if (ingot.ttl <= 0) ingot = null }
  }
  if (state === 'over') deadT += dt
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.life -= dt }
  particles = particles.filter(p => p.life > 0)
  for (const f of floaters) { f.y -= 36 * dt; f.life -= dt * 1.3 }
  floaters = floaters.filter(f => f.life > 0)
  shake = Math.max(0, shake - dt * 30)
}

// ---------------------------------------------------------------- 画面
let ctx: CanvasRenderingContext2D | null = null
const FONT = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif'

/** 第 i 节在这一帧的像素位置：在上一拍和这一拍之间插值，穿墙时朝原方向继续滑出去 */
function segPos(i: number, k: number) {
  const a = prev[i] ?? body[i], b = body[i]
  let dx = b.x - a.x, dy = b.y - a.y
  if (Math.abs(dx) > 1) dx = -Math.sign(dx)
  if (Math.abs(dy) > 1) dy = -Math.sign(dy)
  return { x: (a.x + dx * k) * CELL + CELL / 2, y: (a.y + dy * k) * CELL + CELL / 2 }
}

function drawSky() {
  const c = ctx!
  const g = c.createLinearGradient(0, 0, 0, S)
  g.addColorStop(0, '#141a35')
  g.addColorStop(1, '#221a3a')
  c.fillStyle = g
  c.fillRect(0, 0, S, S)
  c.fillStyle = 'rgba(255,255,255,.05)'
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) c.fillRect(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2)
  // 祥云：几团慢慢飘的卷云
  c.strokeStyle = 'rgba(255,214,140,.08)'
  c.lineWidth = 2
  const clouds = [[90, 80], [370, 150], [140, 330], [400, 410], [260, 240]]
  clouds.forEach(([cx, cy], i) => {
    const x = (cx + time * (6 + i * 2)) % (S + 120) - 60
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.arc(x + j * 18, cy - (j === 1 ? 8 : 0), 12, Math.PI * 0.9, Math.PI * 2.4)
      c.stroke()
    }
    c.beginPath(); c.moveTo(x - 14, cy + 10); c.lineTo(x + 50, cy + 10); c.stroke()
  })
}

function drawPearl(pe: P & { t: number }, i: number) {
  const c = ctx!, T = PEARLS[pe.t], p = cellCenter(pe), pulse = 1 + Math.sin(time * 5 + i * 2) * 0.08
  const big = 1 + pe.t * 0.06 // 越值钱的珠子越大一点
  const halo = c.createRadialGradient(p.x, p.y, 2, p.x, p.y, 20 * pulse * big)
  halo.addColorStop(0, `rgba(${T.glow},.6)`)
  halo.addColorStop(1, `rgba(${T.glow},0)`)
  c.fillStyle = halo
  c.beginPath(); c.arc(p.x, p.y, 20 * pulse * big, 0, TAU); c.fill()
  const g = c.createRadialGradient(p.x - 3, p.y - 3, 1, p.x, p.y, 8 * big)
  g.addColorStop(0, T.core)
  g.addColorStop(0.5, T.mid)
  g.addColorStop(1, T.edge)
  c.fillStyle = g
  c.beginPath(); c.arc(p.x, p.y, 7.5 * big, 0, TAU); c.fill()
  if (pe.t >= 3) { // 紫珠、红珠会闪星光
    c.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(time * 8 + i) * 0.5})`
    c.beginPath(); c.arc(p.x + 5, p.y - 6, 1.6, 0, TAU); c.fill()
  }
}
function drawIngot() {
  if (!ingot) return
  if (ingot.ttl < 2 && Math.floor(time * 8) % 2 === 0) return // 快消失时闪烁
  const c = ctx!, p = cellCenter(ingot), bob = Math.sin(time * 4) * 1.5
  c.save()
  c.translate(p.x, p.y + bob)
  const halo = c.createRadialGradient(0, 0, 2, 0, 0, 22)
  halo.addColorStop(0, 'rgba(255,210,63,.5)')
  halo.addColorStop(1, 'rgba(255,210,63,0)')
  c.fillStyle = halo
  c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill()
  // 元宝：船形底座 + 中间鼓起
  c.fillStyle = '#e0a000'
  c.beginPath()
  c.moveTo(-11, -3); c.quadraticCurveTo(-12, 7, 0, 7); c.quadraticCurveTo(12, 7, 11, -3)
  c.quadraticCurveTo(0, 1, -11, -3)
  c.fill()
  c.fillStyle = '#ffd23f'
  c.beginPath(); c.ellipse(0, -3, 6, 5, 0, Math.PI, TAU); c.fill()
  c.fillStyle = 'rgba(255,255,255,.6)'
  c.beginPath(); c.ellipse(-2, -5, 2, 1.3, -0.4, 0, TAU); c.fill()
  c.restore()
  // 倒计时小圈
  c.strokeStyle = 'rgba(255,210,63,.7)'
  c.lineWidth = 2
  c.beginPath(); c.arc(p.x, p.y, 13, -Math.PI / 2, -Math.PI / 2 + TAU * (ingot.ttl / INGOT_LIFE)); c.stroke()
}

function drawDragon(k: number) {
  const c = ctx!, L = body.length
  const pts = body.map((_, i) => segPos(i, k))
  const dead = state === 'over'
  const red = dead ? '#7d6a6a' : '#d8332a'
  const dark = dead ? '#3d3434' : '#5a0f12'
  const gold = dead ? '#a59a80' : '#ffc53d'
  const rad = (i: number) => CELL * (0.18 + 0.22 * Math.min(1, (L - 1 - i) / 4))
  const near = (a: P, b: P) => Math.abs(a.x - b.x) < CELL * 1.5 && Math.abs(a.y - b.y) < CELL * 1.5
  c.lineCap = 'round'
  c.lineJoin = 'round'
  // 三遍：深色描边 → 红色身体 → 金色背鳍
  for (const pass of [0, 1]) {
    for (let i = L - 1; i > 0; i--) {
      const a = pts[i], b = pts[i - 1]
      if (!near(a, b)) continue
      c.strokeStyle = pass ? red : dark
      c.lineWidth = rad(i) * 2 + (pass ? 0 : 4)
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke()
    }
  }
  // 鳞片和背鳍
  for (let i = L - 1; i > 0; i--) {
    const a = pts[i], b = pts[i - 1]
    if (!near(a, b)) continue
    const ang = Math.atan2(b.y - a.y, b.x - a.x), r = rad(i)
    c.save(); c.translate(a.x, a.y); c.rotate(ang)
    c.strokeStyle = dead ? 'rgba(255,255,255,.15)' : 'rgba(255,180,150,.45)'
    c.lineWidth = 1.2
    c.beginPath(); c.arc(-r * 0.2, 0, r * 0.75, -0.9, 0.9); c.stroke()
    c.fillStyle = gold
    c.beginPath(); c.moveTo(r * 0.5, 0); c.lineTo(-r * 0.3, -r * 0.32); c.lineTo(-r * 0.1, 0); c.lineTo(-r * 0.3, r * 0.32); c.closePath(); c.fill()
    // 两对小爪子
    if (i === 3 || i === Math.max(5, Math.floor(L * 0.6))) {
      c.strokeStyle = gold; c.lineWidth = 2
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(0, s * r); c.lineTo(-4, s * (r + 6)); c.lineTo(-8, s * (r + 5)); c.stroke()
      }
    }
    c.restore()
  }
  // 尾巴尖的金色尾鳍
  if (L > 1 && near(pts[L - 1], pts[L - 2])) {
    const a = pts[L - 1], b = pts[L - 2], ang = Math.atan2(a.y - b.y, a.x - b.x)
    c.save(); c.translate(a.x, a.y); c.rotate(ang + Math.sin(time * 6) * 0.25)
    c.fillStyle = gold
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -10, 16, -4); c.quadraticCurveTo(8, 0, 16, 4); c.quadraticCurveTo(10, 10, 0, 0); c.fill()
    c.restore()
  }
  drawHead(pts[0], L > 1 && near(pts[0], pts[1]) ? Math.atan2(pts[0].y - pts[1].y, pts[0].x - pts[1].x) : Math.atan2(dir.y, dir.x), dead, red, dark, gold)
}

function drawHead(p: P, ang: number, dead: boolean, red: string, dark: string, gold: string) {
  const c = ctx!
  c.save(); c.translate(p.x, p.y); c.rotate(ang)
  // 胡须：两根金色长须随时间飘
  c.strokeStyle = gold; c.lineWidth = 1.6
  for (const s of [-1, 1]) {
    const w = Math.sin(time * 5 + s) * 5
    c.beginPath(); c.moveTo(13, s * 4); c.bezierCurveTo(20, s * 10, 24, s * (6 + w), 32, s * (12 + w)); c.stroke()
  }
  // 鬃毛
  c.fillStyle = gold
  for (let j = 0; j < 5; j++) {
    const a = Math.PI * (0.65 + j * 0.175)
    c.beginPath(); c.moveTo(-2, 0)
    c.lineTo(Math.cos(a - 0.15) * 15 - 2, Math.sin(a - 0.15) * 15)
    c.lineTo(Math.cos(a + 0.15) * 15 - 2, Math.sin(a + 0.15) * 15)
    c.fill()
  }
  // 龙角
  c.strokeStyle = gold; c.lineWidth = 2.4
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(-1, s * 6); c.lineTo(-11, s * 14); c.moveTo(-6, s * 10); c.lineTo(-6, s * 16); c.stroke()
  }
  // 头和吻部
  c.fillStyle = dark
  c.beginPath(); c.ellipse(3, 0, 14, 11.5, 0, 0, TAU); c.fill()
  c.fillStyle = red
  c.beginPath(); c.ellipse(3, 0, 12.5, 10, 0, 0, TAU); c.fill()
  c.fillStyle = dead ? '#8e8080' : '#e85a3c'
  c.beginPath(); c.ellipse(11, 0, 6.5, 6.5, 0, 0, TAU); c.fill()
  c.fillStyle = dark
  for (const s of [-1, 1]) { c.beginPath(); c.arc(14.5, s * 2.6, 1.2, 0, TAU); c.fill() }
  // 眼睛
  for (const s of [-1, 1]) {
    if (dead) {
      c.strokeStyle = '#1a1a1a'; c.lineWidth = 1.6
      c.beginPath(); c.moveTo(1, s * 6 - 2.5); c.lineTo(6, s * 6 + 2.5); c.moveTo(6, s * 6 - 2.5); c.lineTo(1, s * 6 + 2.5); c.stroke()
      continue
    }
    c.fillStyle = '#fff8e0'
    c.beginPath(); c.arc(4, s * 5.8, 3.6, 0, TAU); c.fill()
    c.fillStyle = '#1a1a1a'
    c.beginPath(); c.arc(5.2, s * 5.8, 1.9, 0, TAU); c.fill()
    c.fillStyle = '#fff'
    c.beginPath(); c.arc(5.8, s * 5.8 - 0.8, 0.7, 0, TAU); c.fill()
  }
  c.restore()
}

function banner(title: string, sub: string) {
  const c = ctx!
  c.fillStyle = 'rgba(12,10,28,.7)'
  c.fillRect(0, S / 2 - 76, S, 152)
  c.textAlign = 'center'
  c.fillStyle = '#ffc53d'
  c.font = `900 44px ${FONT}`
  c.fillText(title, S / 2, S / 2 - 2)
  c.fillStyle = '#f4ecff'
  c.font = `16px ${FONT}`
  c.fillText(sub, S / 2, S / 2 + 36)
}

function draw() {
  const c = ctx
  if (!c) return
  const k = state === 'play' ? Math.min(1, acc / tickMs) : 1
  c.save()
  if (shake > 0) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake)
  drawSky()
  pearls.forEach(drawPearl)
  drawIngot()
  drawDragon(k)
  for (const p of particles) { c.globalAlpha = Math.max(0, p.life * 2); c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.sz / 2, 0, TAU); c.fill() }
  c.globalAlpha = 1
  c.textAlign = 'center'
  for (const f of floaters) { c.globalAlpha = Math.max(0, f.life); c.fillStyle = f.color; c.font = `800 18px ${FONT}`; c.fillText(f.txt, f.x, f.y) }
  c.globalAlpha = 1
  c.restore()
  if (state === 'ready') banner(t('game.greedy-dragon.title'), t('gd.start'))
  else if (state === 'over' && deadT > 0.5) banner(t('gd.over'), t('gd.again', { n: score.value }))
  else if (paused) banner(t('gd.paused'), t('gd.resume'))
}

// ---------------------------------------------------------------- 尺寸
function resize() {
  const a = area.value, cv = canvas.value
  if (!a || !cv) return
  const r = a.getBoundingClientRect()
  const side = Math.max(40, Math.floor(Math.min(r.width, r.height)))
  cv.style.width = side + 'px'
  cv.style.height = side + 'px'
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  cv.width = Math.round(side * dpr)
  cv.height = Math.round(side * dpr)
  ctx = cv.getContext('2d')
  ctx?.setTransform(cv.width / S, 0, 0, cv.height / S, 0, 0)
}

// ---------------------------------------------------------------- 操作：键盘 + 滑动
let sx = 0, sy = 0, swiping = false, swiped = false
function onDown(e: PointerEvent) {
  canvas.value?.focus()
  sx = e.clientX; sy = e.clientY; swiping = true; swiped = false
  try { canvas.value?.setPointerCapture(e.pointerId) } catch { /* 无所谓 */ }
}
function onMove(e: PointerEvent) {
  if (!swiping) return
  const dx = e.clientX - sx, dy = e.clientY - sy
  if (Math.hypot(dx, dy) < 22) return
  turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? DIRS.right : DIRS.left) : (dy > 0 ? DIRS.down : DIRS.up))
  sx = e.clientX; sy = e.clientY; swiped = true
}
function onUp() {
  swiping = false
  if (swiped) return
  // 轻点：暂停中继续，结束了重开，准备中就出发
  if (paused) paused = false
  else if (state === 'over') { if (deadT > 0.5) newGame() }
  else if (state === 'ready') state = 'play'
}
const KEY_DIR: Record<string, P> = {
  ArrowUp: DIRS.up, w: DIRS.up, ArrowDown: DIRS.down, s: DIRS.down,
  ArrowLeft: DIRS.left, a: DIRS.left, ArrowRight: DIRS.right, d: DIRS.right,
}
function onKey(e: KeyboardEvent) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
  if (KEY_DIR[k]) { e.preventDefault(); turn(KEY_DIR[k]); return }
  if (k === ' ' || k === 'Enter') {
    e.preventDefault()
    if (paused) paused = false
    else if (state === 'over') { if (deadT > 0.5) newGame() }
    else if (state === 'ready') state = 'play'
    else paused = true
  }
  if (k === 'p' && state === 'play') paused = !paused
}
function onVisibility() { if (document.hidden && state === 'play') paused = true }
function restart() { newGame(); canvas.value?.focus() }

// ---------------------------------------------------------------- 主循环
let raf = 0
let last = 0
let ro: ResizeObserver | null = null
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (!paused) update(dt)
  draw()
  raf = requestAnimationFrame(frame)
}
onMounted(() => {
  reportScore('greedy-dragon', best.value)
  newGame()
  resize()
  ro = new ResizeObserver(resize)
  if (area.value) ro.observe(area.value)
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', onVisibility)
  last = performance.now()
  raf = requestAnimationFrame(frame)
  canvas.value?.focus()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  ro?.disconnect()
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('visibilitychange', onVisibility)
  actx?.close()
})
</script>

<template>
  <div class="gd">
    <div class="gd__bar">
      <span class="gd__stat">{{ t('gd.score') }} <b class="num">{{ score }}</b></span>
      <span class="gd__stat">{{ t('gd.best') }} <b class="num">{{ best }}</b></span>
      <span class="gd__stat">{{ t('gd.length') }} <b class="num">{{ length }}</b></span>
      <span class="gd__tools">
        <button type="button" class="gd__btn" :aria-label="muted ? t('sound.on') : t('sound.off')" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button type="button" class="gd__btn" @click="restart"><RotateCcw :size="18" /> {{ t('gd.restart') }}</button>
      </span>
    </div>

    <div ref="area" class="gd__area">
      <canvas
        ref="canvas"
        class="gd__canvas"
        tabindex="0"
        :aria-label="t('game.greedy-dragon.title')"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="swiping = false"
      />
    </div>

    <div class="gd__legend">
      <span v-for="(p, i) in PEARLS" :key="i" class="gd__chip">
        <i class="gd__pearl" :style="{ background: `radial-gradient(circle at 35% 35%, ${p.core}, ${p.mid} 50%, ${p.edge})`, boxShadow: `0 0 10px rgba(${p.glow},.8)` }" />
        <b class="num">{{ p.pts }}</b>
      </span>
      <span class="gd__chip"><i class="gd__ingot" /> <b class="num">{{ INGOT_PTS }}</b></span>
    </div>
    <p class="gd__tip">{{ t('gd.tip') }}</p>
  </div>
</template>

<style scoped>
.gd { height: 100%; display: flex; flex-direction: column; gap: 10px; }
.gd__bar { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.gd__stat { color: var(--muted); font-size: 14px; }
.gd__stat b { color: var(--text); font-size: 22px; margin-left: 4px; }
.gd__tools { margin-left: auto; display: flex; gap: 8px; }
.gd__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer; font-weight: 700; font-size: 14px;
}
.gd__btn:hover { background: rgba(255,255,255,.12); }

.gd__area { flex: 1; min-height: 0; display: grid; place-items: center; }
.gd__canvas {
  display: block; border-radius: 18px; touch-action: none;
  box-shadow: 0 0 0 1px rgba(255,197,61,.25), 0 30px 80px -30px rgba(216,51,42,.7);
}
.gd__canvas:focus-visible { outline: 3px solid #ffc53d; outline-offset: 3px; }

.gd__legend { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px 16px; }
.gd__chip { display: inline-flex; align-items: center; gap: 6px; }
.gd__chip b { font-size: 15px; }
.gd__pearl { width: 14px; height: 14px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #fff, #cdeeff 50%, #5aa8e6); box-shadow: 0 0 10px rgba(160,220,255,.7); }
.gd__ingot { width: 20px; height: 11px; border-radius: 3px 3px 10px 10px; background: linear-gradient(#ffd23f, #e0a000); box-shadow: 0 0 10px rgba(255,210,63,.6); }
.gd__tip { margin: 0; text-align: center; color: var(--muted); font-size: 13px; }
</style>
