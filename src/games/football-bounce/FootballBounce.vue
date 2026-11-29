<!-- 足球破砖：瞄准角度把足球射出去，撞碎上方的彩色横杠，再用下面的横杠接住弹回来的球 -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RotateCcw, Volume2, VolumeX } from 'lucide-vue-next'
import { t } from '../../i18n'
import { reportScore } from '../../leaderboard'
import { endRound } from '../../challenge'

const BEST_KEY = 'football-bounce:best'

// ---------------------------------------------------------------- 横杠种类：撞几次消失、几分
interface BarType { hits: number; pts: number; color: string }
const TYPES: BarType[] = [
  { hits: 1, pts: 10, color: '#f2f5f0' },
  { hits: 1, pts: 20, color: '#4fb3ff' },
  { hits: 1, pts: 30, color: '#ffd23f' },
  { hits: 2, pts: 60, color: '#ff8a3d' },
  { hits: 3, pts: 120, color: '#ff3d5a' },
]

// 逻辑坐标，画布按比例缩放
const W = 480
const H = 720
const TAU = Math.PI * 2
const AIM_MIN = Math.PI * 0.08
const AIM_MAX = Math.PI * 0.92

const area = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const score = ref(0)
const best = ref(Number(localStorage.getItem(BEST_KEY)) || 0)
const level = ref(1)
const lives = ref(3)
const muted = ref(false)

type State = 'aim' | 'play' | 'clear' | 'over'
interface Bar { x: number; y: number; w: number; h: number; t: number; hp: number; flash: number; seed: number }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; sz: number }
interface Floater { x: number; y: number; txt: string; life: number; color: string }

let state: State = 'aim'
let paused = false
let bars: Bar[] = []
let particles: Particle[] = []
let floaters: Floater[] = []
let shake = 0
let combo = 0
let aim = Math.PI * 0.42
let aimPress = false
const paddle = { x: W / 2, y: H - 46, w: 104, h: 14, target: W / 2, bump: 0 }
const ball = { x: W / 2, y: 0, vx: 0, vy: 0, r: 10, rot: 0, speed: 390 }
const keys: Record<string, boolean> = {}
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)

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
  kick: () => tone(180, 90, 0.12, 'triangle', 0.4),
  paddle: () => tone(320, 520, 0.08, 'square', 0.12),
  wall: () => tone(220, 200, 0.04, 'sine', 0.12),
  dent: () => tone(140, 110, 0.1, 'square', 0.15),
  smash: (t: number) => tone(500 + t * 120, 900 + t * 160, 0.1, 'triangle', 0.2),
  lose: () => tone(400, 120, 0.5, 'sawtooth', 0.15),
  clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.18, i * 0.1)),
}

// ---------------------------------------------------------------- 关卡
const PATTERNS: ((r: number, c: number, R: number, C: number) => boolean)[] = [
  () => true,
  (r, c, _R, C) => Math.abs(c - (C - 1) / 2) <= r * 0.6 + 0.6,
  (r, c) => (r + c) % 2 === 0 || r % 3 === 0,
  (r, c) => !(c === 3 || c === 4) || r % 2 === 0,
  (r, c, R) => Math.abs(c - 3.5) + Math.abs(r - (R - 1) / 2) < 4.6,
  (r, c) => r % 2 === 0 || c === 0 || c === 7,
]
function buildLevel() {
  bars = []
  const C = 8, R = Math.min(4 + level.value, 9), pad = 16, gap = 6, bh = 20, top = 92
  const bw = (W - pad * 2 - gap * (C - 1)) / C
  const pat = PATTERNS[(level.value - 1) % PATTERNS.length]
  // 大部分撞一次就碎；关卡越往后，撞 2 次、3 次的越多
  const p3 = Math.min(0.03 + level.value * 0.012, 0.1)
  const p2 = Math.min(0.07 + level.value * 0.02, 0.18)
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (!pat(r, c, R, C)) continue
    const x = Math.random()
    let ty: number
    if (x < p3) ty = 4
    else if (x < p3 + p2) ty = 3
    else {
      ty = 2 - Math.floor((r * 3) / R)
      if (Math.random() < 0.25) ty = Math.floor(Math.random() * 3)
    }
    bars.push({ x: pad + c * (bw + gap), y: top + r * (bh + gap), w: bw, h: bh, t: ty, hp: TYPES[ty].hits, flash: 0, seed: Math.random() * 1000 })
  }
  ball.speed = Math.min(390 + (level.value - 1) * 24, 620)
}
function resetBall() { state = 'aim'; combo = 0; ball.vx = ball.vy = 0 }
function newGame() {
  level.value = 1; score.value = 0; lives.value = 3; paused = false
  particles = []; floaters = []
  buildLevel(); resetBall()
}
function nextLevel() { level.value++; buildLevel(); resetBall() }

function launch() {
  if (state !== 'aim') return
  ball.vx = Math.cos(aim) * ball.speed
  ball.vy = -Math.sin(aim) * ball.speed
  state = 'play'
  sfx.kick()
}

function saveBest() {
  if (score.value <= best.value) return
  best.value = score.value
  try { localStorage.setItem(BEST_KEY, String(best.value)) } catch { /* 隐私模式 */ }
  reportScore('football-bounce', best.value)
}

function burst(x: number, y: number, color: string, n: number) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, s = 60 + Math.random() * 220
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.4, color, sz: 2 + Math.random() * 3 })
  }
}
function hitBar(b: Bar) {
  b.hp--
  b.flash = 1
  const T = TYPES[b.t]
  burst(b.x + b.w / 2, b.y + b.h / 2, T.color, b.hp > 0 ? 5 : 16)
  if (b.hp > 0) { sfx.dent(); return }
  combo++
  const double = combo >= 3
  const pts = T.pts * (double ? 2 : 1)
  score.value += pts
  saveBest()
  floaters.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, txt: '+' + pts + (double ? ' ' + t('fb.combo') : ''), life: 1, color: T.color })
  shake = Math.min(6, shake + (T.hits > 1 ? 5 : 2))
  bars.splice(bars.indexOf(b), 1)
  sfx.smash(b.t)
  if (!bars.length) { state = 'clear'; sfx.clear() }
}
function loseLife() {
  lives.value--
  shake = 8
  sfx.lose()
  if (lives.value <= 0) { state = 'over'; saveBest(); endRound('football-bounce', score.value) }
  else resetBall()
}

// ---------------------------------------------------------------- 物理（小步长，防止穿过横杠）
function step(h: number) {
  const r = ball.r, px = ball.x, py = ball.y
  ball.x += ball.vx * h
  ball.y += ball.vy * h
  if (ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx); sfx.wall() }
  if (ball.x > W - r) { ball.x = W - r; ball.vx = -Math.abs(ball.vx); sfx.wall() }
  if (ball.y < r) { ball.y = r; ball.vy = Math.abs(ball.vy); sfx.wall() }
  // 接球：打在横杠越靠边，弹出去越斜
  if (ball.vy > 0) {
    const top = paddle.y - paddle.h / 2, hw = paddle.w / 2
    if (ball.y + r >= top && py + r <= top + 10 && ball.x >= paddle.x - hw - r * 0.6 && ball.x <= paddle.x + hw + r * 0.6) {
      const a = clamp((ball.x - paddle.x) / hw, -1, 1) * Math.PI / 3
      ball.vx = Math.sin(a) * ball.speed
      ball.vy = -Math.cos(a) * ball.speed
      ball.y = top - r
      combo = 0
      paddle.bump = 1
      burst(ball.x, top, '#ffffff', 4)
      sfx.paddle()
    }
  }
  for (const b of bars) {
    const cx = clamp(ball.x, b.x, b.x + b.w), cy = clamp(ball.y, b.y, b.y + b.h)
    const dx = ball.x - cx, dy = ball.y - cy
    if (dx * dx + dy * dy > r * r) continue
    const vert = py + r <= b.y || py - r >= b.y + b.h
    const horz = px + r <= b.x || px - r >= b.x + b.w
    const flipY = vert && !horz ? true : horz && !vert ? false : Math.abs(dy) >= Math.abs(dx)
    if (flipY) ball.vy = ball.y < b.y + b.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy)
    else ball.vx = ball.x < b.x + b.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx)
    ball.x = px
    ball.y = py
    // 别让球弹得太平，来回横跳
    const minVy = ball.speed * 0.3
    if (Math.abs(ball.vy) < minVy) {
      ball.vy = Math.sign(ball.vy || -1) * minVy
      ball.vx = Math.sign(ball.vx || 1) * Math.sqrt(ball.speed ** 2 - minVy ** 2)
    }
    hitBar(b)
    break
  }
  if (ball.y - r > H) loseLife()
}

function update(dt: number) {
  const left = keys.ArrowLeft || keys.a, right = keys.ArrowRight || keys.d
  if (state === 'play') {
    if (left) paddle.target -= 560 * dt
    if (right) paddle.target += 560 * dt
  } else if (state === 'aim') {
    if (left) aim = Math.min(aim + 1.6 * dt, AIM_MAX)
    if (right) aim = Math.max(aim - 1.6 * dt, AIM_MIN)
  }
  paddle.target = clamp(paddle.target, paddle.w / 2, W - paddle.w / 2)
  paddle.x += (paddle.target - paddle.x) * Math.min(1, dt * 22)
  paddle.bump = Math.max(0, paddle.bump - dt * 5)
  if (state === 'aim') { ball.x = paddle.x; ball.y = paddle.y - paddle.h / 2 - ball.r - 1 }
  if (state === 'play') {
    const n = Math.ceil((ball.speed * dt) / 4)
    for (let i = 0; i < n && state === 'play'; i++) step(dt / n)
    ball.rot += ball.vx * dt * 0.03
  }
  for (const b of bars) b.flash = Math.max(0, b.flash - dt * 5)
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt }
  particles = particles.filter(p => p.life > 0)
  for (const f of floaters) { f.y -= 40 * dt; f.life -= dt * 1.2 }
  floaters = floaters.filter(f => f.life > 0)
  shake = Math.max(0, shake - dt * 30)
}

// ---------------------------------------------------------------- 画面
let ctx: CanvasRenderingContext2D | null = null
const FONT_UI = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif'

function rr(x: number, y: number, w: number, h: number, r: number) {
  const c = ctx!
  c.beginPath()
  if (c.roundRect) c.roundRect(x, y, w, h, r)
  else c.rect(x, y, w, h)
}
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgb(${Math.round((n >> 16) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`
}
function drawPitch() {
  const c = ctx!, n = 12
  for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#2b7436' : '#2f7d3b'; c.fillRect(0, (i * H) / n, W, H / n + 1) }
  c.strokeStyle = 'rgba(255,255,255,.17)'
  c.lineWidth = 2
  c.strokeRect(8, 8, W - 16, H - 16)
  c.beginPath(); c.moveTo(8, H / 2); c.lineTo(W - 8, H / 2); c.stroke()
  c.beginPath(); c.arc(W / 2, H / 2, 62, 0, TAU); c.stroke()
  c.fillStyle = 'rgba(255,255,255,.2)'
  c.beginPath(); c.arc(W / 2, H / 2, 3, 0, TAU); c.fill()
  c.strokeRect(110, H - 100, W - 220, 92)
  c.strokeRect(180, H - 42, W - 360, 34)
  c.beginPath(); c.arc(W / 2, H - 100, 46, Math.PI * 1.18, Math.PI * 1.82); c.stroke()
  c.strokeRect(180, 8, W - 360, 26)
  for (const [x, y, a] of [[8, 8, 0], [W - 8, 8, Math.PI / 2], [W - 8, H - 8, Math.PI], [8, H - 8, Math.PI * 1.5]]) {
    c.beginPath(); c.arc(x, y, 12, a, a + Math.PI / 2); c.stroke()
  }
}
function drawBar(b: Bar) {
  const c = ctx!, T = TYPES[b.t], dmg = T.hits - b.hp, k = 1 - dmg * 0.22
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(b.x + 2, b.y + 3, b.w, b.h, 5); c.fill()
  const g = c.createLinearGradient(0, b.y, 0, b.y + b.h)
  g.addColorStop(0, shade(T.color, Math.min(1.1, k * 1.08)))
  g.addColorStop(1, shade(T.color, k * 0.78))
  c.fillStyle = g; rr(b.x, b.y, b.w, b.h, 5); c.fill()
  c.fillStyle = 'rgba(255,255,255,.35)'; rr(b.x + 3, b.y + 2, b.w - 6, 4, 2); c.fill()
  if (dmg > 0) { // 被撞过的出现裂纹
    c.strokeStyle = 'rgba(0,0,0,.45)'
    c.lineWidth = 1.3
    for (let i = 0; i < dmg; i++) {
      const s = b.seed + i * 17
      let x = b.x + b.w * (0.25 + ((s * 7.13) % 1) * 0.5)
      c.beginPath(); c.moveTo(x, b.y)
      for (let j = 1; j <= 4; j++) { x += (((s * j * 3.7) % 1) - 0.5) * 10; c.lineTo(x, b.y + (b.h * j) / 4) }
      c.stroke()
    }
  }
  if (T.hits > 1) { // 小圆点 = 还要撞几次
    c.fillStyle = 'rgba(0,0,0,.55)'
    for (let i = 0; i < b.hp; i++) { c.beginPath(); c.arc(b.x + b.w / 2 + (i - (b.hp - 1) / 2) * 8, b.y + b.h / 2 + 2, 2.4, 0, TAU); c.fill() }
  }
  if (b.flash > 0) { c.fillStyle = `rgba(255,255,255,${b.flash * 0.8})`; rr(b.x, b.y, b.w, b.h, 5); c.fill() }
}
function pent(x: number, y: number, s: number, rot: number) {
  const c = ctx!
  c.beginPath()
  for (let i = 0; i < 5; i++) {
    const a = rot + (i * TAU) / 5
    if (i) c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s)
    else c.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s)
  }
  c.closePath(); c.fill()
}
function drawBall() {
  const c = ctx!, { x, y, r, rot } = ball
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + 3, y + 5, r, r * 0.7, 0, 0, TAU); c.fill()
  c.save(); c.translate(x, y); c.rotate(rot)
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#fbfbf8'; c.fill()
  c.save(); c.clip()
  c.fillStyle = '#1c1f1d'
  pent(0, 0, r * 0.36, -Math.PI / 2)
  c.strokeStyle = '#1c1f1d'; c.lineWidth = r * 0.09
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * TAU) / 5
    pent(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, r * 0.38, a + Math.PI)
    c.beginPath(); c.moveTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36); c.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); c.stroke()
  }
  const hl = c.createRadialGradient(-r * 0.4, -r * 0.4, 0, 0, 0, r * 1.1)
  hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(0,0,0,.25)')
  c.fillStyle = hl; c.fillRect(-r, -r, r * 2, r * 2)
  c.restore(); c.restore()
}
function drawPaddle() {
  const c = ctx!, { x, y, w, h } = paddle, X = x - w / 2, Y = y - h / 2 + paddle.bump * 2
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(X + 2, Y + 4, w, h, 7); c.fill()
  c.save(); rr(X, Y, w, h, 7); c.clip()
  c.fillStyle = '#f6f7f3'; c.fillRect(X, Y, w, h)
  c.fillStyle = '#e23b4e'
  for (let i = -1; i < 8; i++) c.fillRect(X + i * 18, Y, 9, h)
  c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(X, Y + 1, w, 3)
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(X, Y + h - 3, w, 3)
  c.restore()
}
// 瞄准虚线：碰墙会折返，碰到横杠就停
function drawAim() {
  const c = ctx!, st = 6
  let x = ball.x, y = ball.y, dx = Math.cos(aim), dy = -Math.sin(aim), left = 340, d = 0
  c.fillStyle = '#fff'
  while (left > 0) {
    x += dx * st; y += dy * st; left -= st; d += st
    if (x < ball.r) { x = ball.r; dx = -dx }
    if (x > W - ball.r) { x = W - ball.r; dx = -dx }
    if (y < ball.r) { y = ball.r; dy = -dy }
    if (bars.some(b => x > b.x - 2 && x < b.x + b.w + 2 && y > b.y - 2 && y < b.y + b.h + 2)) break
    if (d % 18 < st) { c.globalAlpha = 0.85 * (left / 340) + 0.1; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill() }
  }
  c.globalAlpha = 1
}
function banner(title: string, sub: string) {
  const c = ctx!
  c.fillStyle = 'rgba(8,24,12,.72)'; c.fillRect(0, H / 2 - 90, W, 180)
  c.textAlign = 'center'
  c.fillStyle = '#ffd23f'; c.font = `900 46px ${FONT_UI}`; c.fillText(title, W / 2, H / 2 - 4)
  c.fillStyle = '#eef6ef'; c.font = `16px ${FONT_UI}`; c.fillText(sub, W / 2, H / 2 + 38)
}
function draw() {
  const c = ctx
  if (!c) return
  c.save()
  if (shake > 0) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake)
  drawPitch()
  for (const b of bars) drawBar(b)
  for (const p of particles) { c.globalAlpha = Math.max(0, p.life * 1.6); c.fillStyle = p.color; c.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz) }
  c.globalAlpha = 1
  if (state === 'aim') drawAim()
  drawPaddle()
  if (state !== 'over') drawBall()
  c.textAlign = 'center'
  for (const f of floaters) { c.globalAlpha = Math.max(0, f.life); c.fillStyle = f.color; c.font = `800 20px ${FONT_UI}`; c.fillText(f.txt, f.x, f.y) }
  c.globalAlpha = 1
  if (state === 'aim' && !paused) { c.fillStyle = 'rgba(238,246,239,.75)'; c.font = `14px ${FONT_UI}`; c.fillText(t('fb.aim'), W / 2, H - 14) }
  c.restore()
  if (state === 'clear') banner(t('fb.clear', { n: level.value }), t('fb.next'))
  else if (state === 'over') banner(t('fb.over'), t('fb.again', { n: score.value }))
  else if (paused) banner(t('fb.paused'), t('fb.resume'))
}

// ---------------------------------------------------------------- 尺寸
function resize() {
  const a = area.value, cv = canvas.value
  if (!a || !cv) return
  const r = a.getBoundingClientRect()
  const s = Math.max(0.1, Math.min(r.width / W, r.height / H))
  const cw = Math.floor(W * s), ch = Math.floor(H * s)
  cv.style.width = cw + 'px'
  cv.style.height = ch + 'px'
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  cv.width = Math.round(cw * dpr)
  cv.height = Math.round(ch * dpr)
  ctx = cv.getContext('2d')
  ctx?.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0)
}

// ---------------------------------------------------------------- 操作
function pos(e: PointerEvent) {
  const r = canvas.value!.getBoundingClientRect()
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
}
function setAim(p: { x: number; y: number }) {
  const a = Math.atan2(ball.y - p.y, p.x - ball.x)
  aim = clamp(a < 0 ? (p.x < ball.x ? AIM_MAX : AIM_MIN) : a, AIM_MIN, AIM_MAX)
}
/** 点一下：暂停中就继续，过关/结束就进入下一步。返回 true 表示这次点击已经用掉了 */
function advance() {
  if (paused) { paused = false; return true }
  if (state === 'clear') { nextLevel(); return true }
  if (state === 'over') { newGame(); return true }
  return false
}
function onDown(e: PointerEvent) {
  canvas.value?.focus()
  if (advance()) return
  const p = pos(e)
  if (state === 'aim') {
    aimPress = true
    setAim(p)
    try { canvas.value?.setPointerCapture(e.pointerId) } catch { /* 无所谓 */ }
  } else if (state === 'play') paddle.target = p.x
}
function onMove(e: PointerEvent) {
  const p = pos(e)
  if (state === 'aim' && (e.pointerType === 'mouse' || aimPress)) setAim(p)
  else if (state === 'play' && (e.pointerType === 'mouse' || e.buttons)) paddle.target = p.x
}
function onUp() {
  if (state === 'aim' && aimPress && !paused) launch()
  aimPress = false
}
function keyName(e: KeyboardEvent) { return e.key.length === 1 ? e.key.toLowerCase() : e.key }
function onKeyDown(e: KeyboardEvent) {
  const k = keyName(e)
  keys[k] = true
  if (k === ' ' || k === 'Enter') {
    e.preventDefault()
    if (!advance() && state === 'aim') launch()
  }
  if (k === 'p' && (state === 'play' || state === 'aim')) paused = !paused
  if (k.startsWith('Arrow')) e.preventDefault()
}
function onKeyUp(e: KeyboardEvent) { keys[keyName(e)] = false }
function onVisibility() { if (document.hidden && state === 'play') paused = true }
function restart() { newGame(); canvas.value?.focus() }

// ---------------------------------------------------------------- 主循环
let raf = 0
let last = 0
let ro: ResizeObserver | null = null
function frame(now: number) {
  const dt = Math.min(0.033, (now - last) / 1000)
  last = now
  if (!paused) update(dt)
  draw()
  raf = requestAnimationFrame(frame)
}

onMounted(() => {
  reportScore('football-bounce', best.value)
  newGame()
  resize()
  ro = new ResizeObserver(resize)
  if (area.value) ro.observe(area.value)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  document.addEventListener('visibilitychange', onVisibility)
  last = performance.now()
  raf = requestAnimationFrame(frame)
  canvas.value?.focus()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  ro?.disconnect()
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  document.removeEventListener('visibilitychange', onVisibility)
  actx?.close()
})
</script>

<template>
  <div class="fb">
    <div class="fb__bar">
      <span class="fb__stat">{{ t('fb.score') }} <b class="num">{{ score }}</b></span>
      <span class="fb__stat">{{ t('fb.best') }} <b class="num">{{ best }}</b></span>
      <span class="fb__stat">{{ t('fb.level') }} <b class="num">{{ level }}</b></span>
      <span class="fb__lives" :aria-label="t('fb.lives') + ' ' + lives">
        <i v-for="i in 3" :key="i" :class="{ 'is-off': i > lives }" />
      </span>
      <span class="fb__tools">
        <button type="button" class="fb__btn" :aria-label="muted ? t('sound.on') : t('sound.off')" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button type="button" class="fb__btn" @click="restart"><RotateCcw :size="18" /> {{ t('fb.restart') }}</button>
      </span>
    </div>

    <div ref="area" class="fb__area">
      <canvas
        ref="canvas"
        class="fb__canvas"
        tabindex="0"
        :aria-label="t('game.football-bounce.title')"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="aimPress = false"
      />
    </div>

    <div class="fb__legend">
      <span v-for="(ty, i) in TYPES" :key="i" class="fb__chip">
        <span class="fb__sw" :style="{ background: ty.color }"><em v-for="n in ty.hits" :key="n" /></span>
        <b class="num">{{ ty.pts }}</b>
      </span>
    </div>
    <p class="fb__tip">{{ t('fb.tip') }}</p>
  </div>
</template>

<style scoped>
.fb { height: 100%; display: flex; flex-direction: column; gap: 10px; }
.fb__bar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.fb__stat { color: var(--muted); font-size: 14px; }
.fb__stat b { color: var(--text); font-size: 22px; margin-left: 4px; }
.fb__lives { display: flex; gap: 4px; }
.fb__lives i {
  width: 14px; height: 14px; border-radius: 50%; display: block;
  background: radial-gradient(circle at 50% 50%, #1c1f1d 0 30%, #fbfbf8 32%);
  box-shadow: 0 0 0 1px rgba(255,255,255,.4);
}
.fb__lives i.is-off { opacity: .2; }
.fb__tools { margin-left: auto; display: flex; gap: 8px; }
.fb__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer; font-weight: 700; font-size: 14px;
}
.fb__btn:hover { background: rgba(255,255,255,.12); }

.fb__area { flex: 1; min-height: 0; display: grid; place-items: center; }
.fb__canvas {
  display: block; border-radius: 16px; touch-action: none; cursor: crosshair;
  box-shadow: 0 0 0 1px rgba(238,246,239,.25), 0 30px 80px -30px rgba(47,125,59,.8);
}
.fb__canvas:focus-visible { outline: 3px solid #ffd23f; outline-offset: 3px; }

.fb__legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 16px; }
.fb__chip { display: inline-flex; align-items: center; gap: 6px; }
.fb__sw { width: 28px; height: 11px; border-radius: 3px; display: inline-flex; align-items: center; justify-content: center; gap: 3px; }
.fb__sw em { width: 3px; height: 3px; border-radius: 50%; background: rgba(0,0,0,.55); }
.fb__chip b { font-size: 15px; }
.fb__tip { margin: 0; text-align: center; color: var(--muted); font-size: 13px; }
</style>
