<!-- 四川麻将·血战到底：你和三家电脑打，定缺、碰、杠、胡，一家胡了其他人接着打，直到三家胡或牌摸完 -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { RotateCcw, Volume2, VolumeX } from 'lucide-vue-next'
import { t, tl, fmt, type MsgKey } from '../../i18n'
import { reportScore } from '../../leaderboard'
import Tile from './Tile.vue'
import { aiDiscard, canHu, pickQue, scoreHand, shuffledWall, suitOf, tingTiles, type Meld, type WinCtx } from './rules'

const COINS_KEY = 'sichuan-mahjong:coins'
const BEST_KEY = 'sichuan-mahjong:best'
const START = 1000
const BASE = 10

interface T { id: number; c: number }
interface Win { fan: number; names: string[]; zimo: boolean; c: number; from: number; order: number; pts: number }
interface Player { name: string; hand: T[]; melds: Meld[]; discards: T[]; que: number; won: Win | null; coins: number; delta: number; drawnId: number }

const readNum = (k: string, d: number) => { try { const v = localStorage.getItem(k); return v == null ? d : Number(v) } catch { return d } }
const coins = ref(readNum(COINS_KEY, START))
const best = ref(readNum(BEST_KEY, 0))
const muted = ref(false)
const players = reactive<Player[]>([])
const wallLeft = ref(0)
const turn = ref(0)
const dealer = ref(0)
const phase = ref<'que' | 'play' | 'result'>('que')
const selected = ref(-1)
const lastDiscard = ref<{ seat: number; id: number } | null>(null)
const refilled = ref(false)
const liuju = ref(false)

type Prompt =
  | { kind: 'que' }
  | { kind: 'self'; hu: boolean; gangs: number[] }
  | { kind: 'react'; hu: boolean; peng: boolean; gang: boolean; c: number }
type Choice =
  | { a: 'que'; s: number } | { a: 'discard'; id: number } | { a: 'hu' }
  | { a: 'gang'; c: number } | { a: 'peng' } | { a: 'pass' }
const prompt = ref<Prompt | null>(null)
let resolver: ((c: Choice) => void) | null = null

interface Callout { id: number; seat: number; text: string; big: boolean }
const callouts = ref<Callout[]>([])
let cid = 0

// ---------------------------------------------------------------- 声音
let actx: AudioContext | null = null
function tone(f1: number, f2: number, dur: number, type: OscillatorType, vol: number, at = 0) {
  if (muted.value) return
  try {
    actx ??= new AudioContext()
    if (actx.state === 'suspended') actx.resume()
    const a = actx, s = a.currentTime + at, o = a.createOscillator(), g = a.createGain()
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
  tap: () => tone(1400, 900, 0.05, 'square', 0.06),
  draw: () => tone(700, 500, 0.04, 'triangle', 0.05),
  peng: () => { tone(300, 600, 0.12, 'square', 0.12); tone(600, 900, 0.1, 'triangle', 0.1, 0.08) },
  gang: () => [220, 330, 440].forEach((f, i) => tone(f, f * 2, 0.14, 'sawtooth', 0.09, i * 0.06)),
  hu: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.18, i * 0.08)),
  lose: () => tone(330, 160, 0.4, 'sine', 0.12),
}

// ---------------------------------------------------------------- 工具
const ABORT = Symbol('abort')
let gen = 0
async function wait(ms: number) {
  const g = gen
  const fast = players[0]?.won ? 0.35 : 1
  await new Promise(r => setTimeout(r, ms * fast))
  if (g !== gen) throw ABORT
}
function ask(p: Prompt): Promise<Choice> {
  prompt.value = p
  return new Promise(r => { resolver = r })
}
function choose(c: Choice) {
  if (!resolver) return
  const r = resolver
  resolver = null
  prompt.value = null
  selected.value = -1
  r(c)
}
const codes = (p: Player) => p.hand.map(x => x.c)
const countOf = (p: Player, c: number) => p.hand.filter(x => x.c === c).length
const sortHand = (p: Player) => p.hand.sort((a, b) => {
  // 缺门排在最右边，方便先打
  const qa = suitOf(a.c) === p.que ? 1 : 0, qb = suitOf(b.c) === p.que ? 1 : 0
  return qa - qb || a.c - b.c
})
function takeTiles(p: Player, c: number, k: number) {
  for (let i = 0; i < k; i++) {
    const idx = p.hand.findIndex(x => x.c === c)
    if (idx >= 0) p.hand.splice(idx, 1)
  }
}
const nextActive = (i: number) => {
  let j = (i + 1) % 4
  for (let k = 0; k < 4 && players[j].won; k++) j = (j + 1) % 4
  return j
}
function callout(seat: number, key: MsgKey, big = false) {
  const id = ++cid
  callouts.value.push({ id, seat, text: t(key), big })
  setTimeout(() => { callouts.value = callouts.value.filter(c => c.id !== id) }, big ? 1700 : 1100)
}
function pay(from: number, to: number, pts: number) {
  players[from].delta -= pts
  players[to].delta += pts
}
function selfGangs(p: Player) {
  if (wallLeft.value === 0) return []
  const n = codes(p)
  const out = new Set<number>()
  for (const c of n) if (suitOf(c) !== p.que && n.filter(x => x === c).length === 4) out.add(c)
  for (const m of p.melds) if (m.type === 'peng' && n.includes(m.c)) out.add(m.c)
  return [...out]
}
let winOrder = 0
function settleWin(seat: number, c: number, from: number, ctx: WinCtx) {
  const p = players[seat]
  const { fan, names } = scoreHand(codes(p), p.melds, ctx)
  const pts = BASE * 2 ** fan
  if (ctx.zimo) players.forEach((q, i) => { if (i !== seat && !q.won) pay(i, seat, pts) })
  else pay(from, seat, pts)
  p.won = { fan, names, zimo: ctx.zimo, c, from, order: ++winOrder, pts }
  callout(seat, ctx.zimo ? 'mj.zimo' : 'mj.hu', true)
  if (seat === 0) sfx.hu(); else sfx.lose()
}

// ---------------------------------------------------------------- 一局
let wall: number[] = []
let tid = 0
function draw(): T | null {
  const c = wall.pop()
  if (c === undefined) return null
  wallLeft.value = wall.length
  return { id: ++tid, c }
}

async function round() {
  const names = tl('mj.bots')
  if (coins.value <= 0) { coins.value = START; refilled.value = true; saveCoins() } else refilled.value = false
  const prevCoins = players.map(p => p.coins)
  players.splice(0, players.length, ...[0, 1, 2, 3].map(i => ({
    name: i === 0 ? t('mj.you') : names[i - 1] ?? '',
    hand: [], melds: [], discards: [], que: -1, won: null,
    coins: i === 0 ? coins.value : prevCoins[i] ?? START, delta: 0, drawnId: 0,
  } as Player)))
  wall = shuffledWall()
  wallLeft.value = wall.length
  lastDiscard.value = null
  liuju.value = false
  winOrder = 0
  turn.value = dealer.value
  phase.value = 'que'
  // 发牌：每人 13 张，庄家多摸一张
  for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) players[s].hand.push(draw()!)
  const first = draw()!
  players[dealer.value].hand.push(first)
  players[dealer.value].drawnId = first.id
  players.forEach(sortHand)
  sfx.draw()
  await wait(400)
  for (let s = 1; s < 4; s++) players[s].que = pickQue(codes(players[s]))
  const q = await ask({ kind: 'que' })
  if (q.a === 'que') players[0].que = q.s
  players.forEach(sortHand)
  phase.value = 'play'

  let cur = dealer.value
  let needDraw = false
  let afterGang = false
  let winners = 0
  let firstTurn = true

  while (winners < 3) {
    const p = players[cur]
    turn.value = cur
    let drew = firstTurn
    firstTurn = false
    if (needDraw) {
      const tt = draw()
      if (!tt) { liuju.value = true; break }
      p.hand.push(tt)
      p.drawnId = tt.id
      drew = true
      sfx.draw()
      await wait(cur === 0 ? 120 : 260)
    }
    const isLast = wall.length === 0
    const zimo = drew && canHu(codes(p), p.que)
    const gangs = drew ? selfGangs(p) : []

    let act: Choice
    if (cur === 0) act = await ask({ kind: 'self', hu: zimo, gangs })
    else {
      await wait(520)
      if (zimo) act = { a: 'hu' }
      else if (gangs.length) act = { a: 'gang', c: gangs[0] }
      else {
        const pickC = aiDiscard(codes(p), p.que)
        act = { a: 'discard', id: (p.hand.find(x => x.c === pickC) ?? p.hand[p.hand.length - 1]).id }
      }
    }

    if (act.a === 'hu') {
      const dt = p.hand.find(x => x.id === p.drawnId) ?? p.hand[p.hand.length - 1]
      settleWin(cur, dt.c, cur, { zimo: true, gangFlower: afterGang, gangPao: false, robGang: false, haidi: isLast })
      winners++
      afterGang = false
      await wait(900)
      cur = nextActive(cur)
      needDraw = true
      continue
    }

    if (act.a === 'gang') {
      const c = act.c
      const peng = p.melds.find(m => m.type === 'peng' && m.c === c)
      if (peng) {
        // 补杠可以被抢杠胡
        const robbers: number[] = []
        for (const i of [1, 2, 3].map(k => (cur + k) % 4)) {
          const q2 = players[i]
          if (q2.won || !canHu([...codes(q2), c], q2.que)) continue
          if (i === 0) { const ch = await ask({ kind: 'react', hu: true, peng: false, gang: false, c }); if (ch.a === 'hu') robbers.push(i) }
          else robbers.push(i)
        }
        if (robbers.length) {
          takeTiles(p, c, 1)
          for (const i of robbers) {
            players[i].hand.push({ id: ++tid, c })
            settleWin(i, c, cur, { zimo: false, gangFlower: false, gangPao: false, robGang: true, haidi: false })
            winners++
          }
          await wait(900)
          if (winners >= 3) break
          cur = nextActive(robbers[robbers.length - 1])
          needDraw = true
          afterGang = false
          continue
        }
        takeTiles(p, c, 1)
        peng.type = 'bgang'
        players.forEach((q2, i) => { if (i !== cur && !q2.won) pay(i, cur, BASE) })
      } else {
        takeTiles(p, c, 4)
        p.melds.push({ type: 'agang', c, from: cur })
        players.forEach((q2, i) => { if (i !== cur && !q2.won) pay(i, cur, BASE * 2) })
      }
      sortHand(p)
      callout(cur, 'mj.gang')
      sfx.gang()
      await wait(500)
      needDraw = true
      afterGang = true
      continue
    }

    // 出牌
    const id = act.a === 'discard' ? act.id : p.hand[p.hand.length - 1].id
    const idx = p.hand.findIndex(x => x.id === id)
    const tile = p.hand.splice(idx, 1)[0]
    p.drawnId = 0
    sortHand(p)
    p.discards.push(tile)
    lastDiscard.value = { seat: cur, id: tile.id }
    sfx.tap()
    await wait(280)
    const gangPao = afterGang
    afterGang = false
    const c = tile.c
    const order = [1, 2, 3].map(k => (cur + k) % 4).filter(i => !players[i].won)

    // 先看有没有人胡（可以一炮多响）
    const huers: number[] = []
    let humanAlt: Choice | null = null
    for (const i of order) {
      const q2 = players[i]
      if (!canHu([...codes(q2), c], q2.que)) continue
      if (i === 0) {
        const cnt = countOf(q2, c)
        const ok = suitOf(c) !== q2.que
        const ch = await ask({ kind: 'react', hu: true, peng: ok && cnt >= 2, gang: ok && cnt >= 3 && wallLeft.value > 0, c })
        if (ch.a === 'hu') huers.push(i)
        else humanAlt = ch
      } else huers.push(i)
    }
    if (huers.length) {
      p.discards.pop()
      lastDiscard.value = null
      for (const i of huers) {
        players[i].hand.push({ id: ++tid, c })
        settleWin(i, c, cur, { zimo: false, gangFlower: false, gangPao, robGang: false, haidi: isLast })
        winners++
      }
      await wait(1000)
      if (winners >= 3) break
      cur = nextActive(huers[huers.length - 1])
      needDraw = true
      continue
    }

    // 再看碰 / 杠（四张牌打出一张，最多只有一家能碰）
    let taken = false
    for (const i of order) {
      const q2 = players[i]
      const cnt = countOf(q2, c)
      if (cnt < 2 || suitOf(c) === q2.que) continue
      let ch: Choice
      if (i === 0) ch = humanAlt ?? await ask({ kind: 'react', hu: false, peng: true, gang: cnt >= 3 && wallLeft.value > 0, c })
      else {
        await wait(300)
        ch = cnt >= 3 && wallLeft.value > 0 ? { a: 'gang', c } : Math.random() < 0.85 ? { a: 'peng' } : { a: 'pass' }
      }
      if (ch.a === 'gang') {
        takeTiles(q2, c, 3)
        q2.melds.push({ type: 'mgang', c, from: cur })
        p.discards.pop()
        lastDiscard.value = null
        pay(cur, i, BASE * 2)
        callout(i, 'mj.gang')
        sfx.gang()
        cur = i
        needDraw = true
        afterGang = true
        taken = true
      } else if (ch.a === 'peng') {
        takeTiles(q2, c, 2)
        q2.melds.push({ type: 'peng', c, from: cur })
        p.discards.pop()
        lastDiscard.value = null
        callout(i, 'mj.peng')
        sfx.peng()
        cur = i
        needDraw = false
        taken = true
      }
      break
    }
    if (taken) { await wait(450); continue }
    cur = nextActive(cur)
    needDraw = true
  }

  // 结算
  turn.value = -1
  players.forEach(p => { p.coins += p.delta })
  coins.value = players[0].coins
  saveCoins()
  const firstWinner = players.map((p, i) => ({ i, o: p.won?.order ?? 99 })).sort((a, b) => a.o - b.o)[0]
  if (firstWinner.o !== 99) dealer.value = firstWinner.i
  await wait(500)
  phase.value = 'result'
}

function saveCoins() {
  try { localStorage.setItem(COINS_KEY, String(coins.value)) } catch { /* 隐私模式 */ }
  if (coins.value > best.value) {
    best.value = coins.value
    try { localStorage.setItem(BEST_KEY, String(best.value)) } catch { /* 隐私模式 */ }
  }
  reportScore('sichuan-mahjong', best.value)
}

async function start() {
  gen++
  resolver = null
  prompt.value = null
  selected.value = -1
  callouts.value = []
  try { await round() } catch (e) { if (e !== ABORT) throw e }
}

// ---------------------------------------------------------------- 你的操作
const me = computed(() => players[0])
const myTurn = computed(() => prompt.value?.kind === 'self')
const mustQue = computed(() => !!me.value && me.value.hand.some(x => suitOf(x.c) === me.value.que))
const handMain = computed(() => me.value ? me.value.hand.filter(x => x.id !== me.value.drawnId) : [])
const handDrawn = computed(() => me.value?.hand.find(x => x.id === me.value.drawnId) ?? null)
function canDiscard(x: T) { return myTurn.value && (!mustQue.value || suitOf(x.c) === me.value.que) }
function clickTile(x: T) {
  if (!canDiscard(x)) return
  if (selected.value === x.id) choose({ a: 'discard', id: x.id })
  else { selected.value = x.id; sfx.tap() }
}
/** 听牌提示：轮到你时看“打出选中的牌后听什么”，平时看现在听什么 */
const ting = computed(() => {
  const p = me.value
  if (!p || p.won || phase.value !== 'play') return []
  const h = codes(p)
  if (h.length % 3 === 2) {
    if (selected.value < 0) return []
    const i = p.hand.findIndex(x => x.id === selected.value)
    if (i < 0) return []
    h.splice(i, 1)
  }
  return tingTiles(h, p.que)
})
const suitName = (s: number) => t(`mj.s${s}` as MsgKey)
const fanName = (k: string) => k.startsWith('gen:') ? t('mj.f.gen', { n: k.slice(4) }) : t(`mj.f.${k}` as MsgKey)
const queSuggest = computed(() => me.value ? pickQueStable(codes(me.value)) : 0)
function pickQueStable(c: number[]) {
  const s = [0, 1, 2].map(k => c.filter(x => suitOf(x) === k).length)
  return s.indexOf(Math.min(...s))
}
const SEAT_CLASS = ['me', 'right', 'top', 'left']
const queCount = computed(() => me.value ? [0, 1, 2].map(k => me.value.hand.filter(x => suitOf(x.c) === k).length) : [0, 0, 0])

function onKey(e: KeyboardEvent) {
  if (phase.value === 'result' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); start() }
}

onMounted(() => {
  reportScore('sichuan-mahjong', best.value)
  window.addEventListener('keydown', onKey)
  start()
})
onBeforeUnmount(() => {
  gen++
  window.removeEventListener('keydown', onKey)
  actx?.close()
})
</script>

<template>
  <div class="mj">
    <div class="mj__bar">
      <span class="mj__stat">{{ t('mj.coins') }} <b class="num">{{ fmt(coins) }}</b></span>
      <span class="mj__stat">{{ t('mj.best') }} <b class="num">{{ fmt(best) }}</b></span>
      <span class="mj__stat">{{ t('mj.wall') }} <b class="num">{{ wallLeft }}</b></span>
      <span class="mj__tools">
        <button type="button" class="mj__btn" :aria-label="muted ? t('sound.on') : t('sound.off')" @click="muted = !muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button type="button" class="mj__btn" @click="start"><RotateCcw :size="18" /> {{ t('mj.newRound') }}</button>
      </span>
    </div>

    <div v-if="players.length === 4" class="mj__table">
      <!-- 三家电脑 -->
      <div v-for="s in [2, 3, 1]" :key="s" class="opp" :class="'opp--' + SEAT_CLASS[s]">
        <div class="opp__info" :class="{ 'is-turn': turn === s, 'is-won': players[s].won }">
          <span class="opp__name">{{ players[s].name }}<em v-if="dealer === s" class="tag">{{ t('mj.dealer') }}</em></span>
          <span class="opp__meta">
            <em v-if="players[s].que >= 0" class="que" :class="'q' + players[s].que">{{ suitName(players[s].que) }}</em>
            <b class="num" :class="{ up: players[s].delta > 0, down: players[s].delta < 0 }">{{ fmt(players[s].coins + players[s].delta) }}</b>
          </span>
        </div>
        <div class="opp__tiles">
          <template v-if="players[s].won || phase === 'result'">
            <Tile v-for="x in players[s].hand" :key="x.id" :c="x.c" class="mini" />
          </template>
          <template v-else>
            <Tile v-for="x in players[s].hand" :key="x.id" back class="mini" />
          </template>
          <span v-for="(m, i) in players[s].melds" :key="'m' + i" class="meld">
            <Tile v-for="k in (m.type === 'peng' ? 3 : 4)" :key="k" :c="m.c" :back="m.type === 'agang' && k !== 2" class="mini" />
          </span>
        </div>
        <span v-if="players[s].won" class="won-badge">{{ players[s].won!.zimo ? t('mj.zimo') : t('mj.hu') }} · {{ players[s].won!.fan }}{{ t('mj.fan') }}</span>
      </div>

      <!-- 中间：牌河 + 罗盘 -->
      <div class="center">
        <div v-for="s in [0, 1, 2, 3]" :key="s" class="river" :class="'river--' + SEAT_CLASS[s]">
          <Tile
            v-for="x in players[s].discards"
            :key="x.id"
            :c="x.c"
            class="riv"
            :class="{ 'is-last': lastDiscard && lastDiscard.id === x.id }"
          />
        </div>
        <div class="compass">
          <span v-for="s in [0, 1, 2, 3]" :key="s" class="compass__side" :class="['cs--' + SEAT_CLASS[s], { on: turn === s }]" />
          <b class="num">{{ wallLeft }}</b>
        </div>
      </div>

      <!-- 你 -->
      <div class="me" :class="{ 'is-turn': turn === 0 }">
        <div class="me__row">
          <span class="me__info">
            <em v-if="dealer === 0" class="tag">{{ t('mj.dealer') }}</em>
            <em v-if="me.que >= 0" class="que" :class="'q' + me.que">{{ t('mj.que') }}{{ suitName(me.que) }}</em>
            <b v-if="me.delta" class="num" :class="me.delta > 0 ? 'up' : 'down'">{{ me.delta > 0 ? '+' : '' }}{{ me.delta }}</b>
          </span>
          <span v-for="(m, i) in me.melds" :key="'m' + i" class="meld">
            <Tile v-for="k in (m.type === 'peng' ? 3 : 4)" :key="k" :c="m.c" :back="m.type === 'agang' && k !== 2" class="small" />
          </span>
          <span v-if="ting.length" class="ting">
            {{ t('mj.ting') }}
            <Tile v-for="c in ting" :key="c" :c="c" class="tiny" />
          </span>
        </div>

        <div class="actions">
          <template v-if="prompt?.kind === 'self'">
            <button v-if="prompt.hu" type="button" class="act act--hu" @click="choose({ a: 'hu' })">{{ t('mj.zimo') }}</button>
            <button v-for="c in prompt.gangs" :key="c" type="button" class="act act--gang" @click="choose({ a: 'gang', c })">
              {{ t('mj.gang') }} <Tile :c="c" class="tiny" />
            </button>
            <span v-if="!prompt.hu && !prompt.gangs.length" class="hint">{{ mustQue ? t('mj.mustQue') : t('mj.yourTurn') }}</span>
          </template>
          <template v-else-if="prompt?.kind === 'react'">
            <Tile :c="prompt.c" class="small glow" />
            <button v-if="prompt.hu" type="button" class="act act--hu" @click="choose({ a: 'hu' })">{{ t('mj.hu') }}</button>
            <button v-if="prompt.gang" type="button" class="act act--gang" @click="choose({ a: 'gang', c: prompt.c })">{{ t('mj.gang') }}</button>
            <button v-if="prompt.peng" type="button" class="act act--peng" @click="choose({ a: 'peng' })">{{ t('mj.peng') }}</button>
            <button type="button" class="act act--pass" @click="choose({ a: 'pass' })">{{ t('mj.pass') }}</button>
          </template>
          <span v-else-if="me.won" class="hint">{{ t('mj.watching') }}</span>
        </div>

        <div class="hand" :class="{ 'is-won': me.won }">
          <button
            v-for="x in handMain"
            :key="x.id"
            type="button"
            class="hand__tile"
            :class="{ sel: selected === x.id, off: myTurn && !canDiscard(x), q: suitOf(x.c) === me.que }"
            :aria-label="String(x.c)"
            @click="clickTile(x)"
            @dblclick="canDiscard(x) && choose({ a: 'discard', id: x.id })"
          ><Tile :c="x.c" /></button>
          <button
            v-if="handDrawn"
            type="button"
            class="hand__tile drawn"
            :class="{ sel: selected === handDrawn.id, off: myTurn && !canDiscard(handDrawn), q: suitOf(handDrawn.c) === me.que }"
            @click="clickTile(handDrawn)"
            @dblclick="canDiscard(handDrawn) && choose({ a: 'discard', id: handDrawn.id })"
          ><Tile :c="handDrawn.c" /></button>
        </div>
      </div>

      <!-- 喊话 -->
      <TransitionGroup name="call" tag="div" class="calls">
        <span v-for="c in callouts" :key="c.id" class="call" :class="['call--' + SEAT_CLASS[c.seat], { big: c.big }]">{{ c.text }}</span>
      </TransitionGroup>

      <!-- 定缺 -->
      <div v-if="prompt?.kind === 'que'" class="overlay">
        <div class="panel">
          <h3>{{ t('mj.queTitle') }}</h3>
          <p>{{ t('mj.queTip') }}</p>
          <div class="que-btns">
            <button
              v-for="s in [0, 1, 2]"
              :key="s"
              type="button"
              class="que-btn"
              :class="['q' + s, { rec: queSuggest === s }]"
              @click="choose({ a: 'que', s })"
            >
              <Tile :c="s * 10 + 5" class="small" />
              <span>{{ suitName(s) }} · {{ queCount[s] }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 结算 -->
      <div v-if="phase === 'result'" class="overlay">
        <div class="panel panel--result">
          <h3>{{ liuju && !players.some(p => p.won) ? t('mj.liuju') : t('mj.result') }}</h3>
          <p v-if="refilled" class="refill">{{ t('mj.refill', { n: START }) }}</p>
          <ul class="res">
            <li v-for="(p, i) in players" :key="i" :class="{ me: i === 0 }">
              <span class="res__name">{{ p.name }}</span>
              <span class="res__fan">
                <template v-if="p.won">
                  <b>{{ p.won.zimo ? t('mj.zimo') : t('mj.hu') }}</b>
                  {{ p.won.names.map(fanName).join(' · ') }}
                  <em>{{ p.won.fan }}{{ t('mj.fan') }}</em>
                </template>
                <template v-else>—</template>
              </span>
              <b class="num res__delta" :class="{ up: p.delta > 0, down: p.delta < 0 }">{{ p.delta > 0 ? '+' : '' }}{{ p.delta }}</b>
            </li>
          </ul>
          <button type="button" class="act act--hu next" @click="start">{{ t('mj.next') }}</button>
        </div>
      </div>
    </div>
    <p class="mj__tip">{{ t('mj.tip') }}</p>
  </div>
</template>

<style scoped>
.mj { height: 100%; display: flex; flex-direction: column; gap: 8px; }
.mj__bar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.mj__stat { color: var(--muted); font-size: 14px; }
.mj__stat b { color: var(--text); font-size: 20px; margin-left: 4px; }
.mj__tools { margin-left: auto; display: flex; gap: 8px; }
.mj__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer; font-weight: 700; font-size: 14px;
}
.mj__btn:hover { background: rgba(255,255,255,.12); }
.mj__tip { margin: 0; text-align: center; color: var(--muted); font-size: 12.5px; }

/* ---------- 牌桌 ---------- */
.mj__table {
  position: relative; flex: 1; min-height: 0; container-type: size; overflow: hidden;
  display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: auto minmax(0, 1fr) auto;
  grid-template-areas: "top top top" "left center right" "me me me";
  gap: 6px; padding: 10px; border-radius: 22px;
  background:
    radial-gradient(ellipse at 50% 45%, rgba(40, 200, 150, .28), transparent 62%),
    repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.015) 0 2px, transparent 2px 5px),
    linear-gradient(160deg, #0d3b34, #06201f 70%);
  box-shadow: inset 0 0 0 1px rgba(80, 255, 200, .22), inset 0 0 60px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.04), 0 30px 80px -30px rgba(20, 220, 160, .45);
  --tw: clamp(22px, calc((100cqw - 40px) / 15), 54px);
}
.mj__table::before {
  content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  background: linear-gradient(115deg, transparent 40%, rgba(120, 255, 220, .07) 50%, transparent 60%);
  background-size: 250% 100%; animation: sweep 7s linear infinite;
}
@keyframes sweep { from { background-position: 150% 0; } to { background-position: -100% 0; } }

.tag { font-style: normal; font-size: 11px; font-weight: 800; padding: 1px 6px; border-radius: 6px; background: linear-gradient(120deg, #ffcf4a, #ff8a3d); color: #2a1500; margin-left: 4px; }
.que { font-style: normal; font-size: 11px; font-weight: 800; padding: 1px 7px; border-radius: 6px; border: 1px solid currentColor; }
.q0 { color: #ff8b8b; } .q1 { color: #6ee7a5; } .q2 { color: #8ec5ff; }
.up { color: #ffd34d !important; } .down { color: #ff7a7a !important; }

/* 对手 */
.opp { position: relative; display: flex; gap: 6px; align-items: center; min-width: 0; --tw: clamp(12px, 2.6cqw, 26px); }
.opp--top { grid-area: top; justify-content: center; flex-wrap: wrap; }
.opp--left, .opp--right { flex-direction: column; justify-content: center; max-width: min(24cqw, 130px); }
.opp--left .opp__info, .opp--right .opp__info { max-width: 100%; overflow: hidden; padding: 4px 7px; }
.opp--left { grid-area: left; } .opp--right { grid-area: right; }
.opp__info {
  display: flex; flex-direction: column; gap: 2px; padding: 5px 9px; border-radius: 12px; font-size: 12px; white-space: nowrap;
  background: rgba(0,0,0,.35); border: 1px solid rgba(255,255,255,.08); transition: box-shadow .3s, border-color .3s;
}
.opp__info.is-turn { border-color: #5effc6; box-shadow: 0 0 0 1px #5effc6, 0 0 18px rgba(94,255,198,.6); }
.opp__info.is-won { border-color: #ffd34d; }
.opp__name { font-weight: 800; }
.opp__meta { display: flex; gap: 6px; align-items: center; }
.opp__meta b { font-size: 13px; }
.opp__tiles { display: flex; flex-wrap: wrap; gap: 1px; justify-content: center; align-items: flex-end; }
.opp--left .opp__tiles, .opp--right .opp__tiles { max-width: calc(var(--tw) * 4.3); }
.meld { display: inline-flex; gap: 0; margin: 0 3px; }
.won-badge {
  position: absolute; top: -4px; right: 0; font-size: 11px; font-weight: 900; padding: 2px 8px; border-radius: 999px;
  background: linear-gradient(120deg, #ffcf4a, #ff5e3a); color: #2a0a00; box-shadow: 0 0 16px rgba(255,140,60,.8);
}
.opp--left .won-badge, .opp--right .won-badge { position: static; }

/* 中间 */
.center {
  grid-area: center; position: relative; min-height: 0;
  display: grid; grid-template-columns: 1fr auto 1fr; grid-template-rows: 1fr auto 1fr; gap: 6px;
  grid-template-areas: ". rt ." "rl cp rr" ". rm .";
  align-items: center; justify-items: center;
  --tw: clamp(15px, 4cqw, 30px);
}
.river { display: flex; flex-wrap: wrap; gap: 2px; align-content: flex-start; justify-content: center; max-width: calc(var(--tw) * 8.6); }
.river--top { grid-area: rt; align-self: end; }
.river--me { grid-area: rm; align-self: start; }
.river--left { grid-area: rl; max-width: calc(var(--tw) * 4.4); justify-self: end; }
.river--right { grid-area: rr; max-width: calc(var(--tw) * 4.4); justify-self: start; }
.riv { animation: drop .3s cubic-bezier(.2, 1.4, .4, 1); }
.riv.is-last { box-shadow: 0 0 0 2px #5effc6, 0 0 16px 2px rgba(94,255,198,.8); }
@keyframes drop { from { transform: scale(1.8) translateY(-10px); opacity: 0; } }
.compass {
  grid-area: cp; position: relative; width: clamp(54px, 13cqw, 96px); aspect-ratio: 1; border-radius: 18px; display: grid; place-items: center;
  background: radial-gradient(circle, #10302c, #061615); border: 1px solid rgba(94,255,198,.3);
  box-shadow: inset 0 0 20px rgba(0,0,0,.7), 0 0 24px rgba(94,255,198,.18);
}
.compass b { font-size: clamp(16px, 4cqw, 28px); color: #c8fff0; text-shadow: 0 0 12px rgba(94,255,198,.8); }
.compass__side { position: absolute; background: rgba(94,255,198,.12); border-radius: 4px; transition: background .3s, box-shadow .3s; }
.cs--me { left: 18%; right: 18%; bottom: 5px; height: 5px; }
.cs--top { left: 18%; right: 18%; top: 5px; height: 5px; }
.cs--left { top: 18%; bottom: 18%; left: 5px; width: 5px; }
.cs--right { top: 18%; bottom: 18%; right: 5px; width: 5px; }
.compass__side.on { background: #5effc6; box-shadow: 0 0 14px 2px #5effc6; animation: blink 1s ease-in-out infinite; }
@keyframes blink { 50% { opacity: .55; } }

/* 你 */
.me { grid-area: me; display: flex; flex-direction: column; gap: 6px; align-items: center; min-width: 0; }
.me__row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: center; min-height: 26px; }
.me__info { display: inline-flex; gap: 6px; align-items: center; font-size: 13px; }
.small { --tw: clamp(18px, 4.6cqw, 34px); }
.tiny { --tw: 16px; vertical-align: middle; }
.mini { --tw: inherit; }
.ting {
  display: inline-flex; align-items: center; gap: 3px; padding: 3px 8px; border-radius: 10px; font-size: 12px; font-weight: 800;
  background: rgba(94,255,198,.12); border: 1px solid rgba(94,255,198,.4); color: #b8ffe8;
}
.actions { display: flex; gap: 8px; align-items: center; justify-content: center; min-height: 42px; flex-wrap: wrap; }
.hint { color: #b8ffe8; font-size: 13px; opacity: .85; }
.act {
  height: 40px; min-width: 64px; padding: 0 16px; border-radius: 14px; border: 0; cursor: pointer; font-weight: 900; font-size: 17px;
  color: #fff; display: inline-flex; align-items: center; gap: 6px; transition: transform .15s;
  animation: pulse 1.2s ease-in-out infinite;
}
.act:hover { transform: translateY(-2px) scale(1.04); }
.act--hu { background: linear-gradient(120deg, #ff3d5a, #ff9a3d); box-shadow: 0 0 22px rgba(255,90,60,.7); }
.act--gang { background: linear-gradient(120deg, #7b3dff, #d06bff); box-shadow: 0 0 22px rgba(160,90,255,.6); }
.act--peng { background: linear-gradient(120deg, #00b38a, #36e0ff); box-shadow: 0 0 22px rgba(40,220,220,.55); }
.act--pass { background: rgba(255,255,255,.12); box-shadow: none; animation: none; }
@keyframes pulse { 50% { filter: brightness(1.2); } }
.glow { box-shadow: 0 0 0 2px #ffd34d, 0 0 18px rgba(255,211,77,.8); border-radius: 6px; }

.hand { display: flex; align-items: flex-end; justify-content: center; gap: 2px; padding-top: 10px; max-width: 100%; }
.hand__tile { padding: 0; border: 0; background: none; cursor: pointer; transition: transform .15s; border-radius: 6px; }
.hand__tile:hover { transform: translateY(-5px); }
.hand__tile.sel { transform: translateY(-14px); filter: drop-shadow(0 0 10px rgba(94,255,198,.9)); }
.hand__tile.off { filter: brightness(.55); cursor: not-allowed; }
.hand__tile.off:hover { transform: none; }
.hand__tile.drawn { margin-left: calc(var(--tw) * .35); }
.hand__tile:focus-visible { outline: 2px solid #5effc6; outline-offset: 2px; }
.hand.is-won { filter: saturate(.8); }

/* 喊话 */
.calls { position: absolute; inset: 0; pointer-events: none; }
.call {
  position: absolute; font-weight: 900; font-size: clamp(26px, 7cqw, 48px); color: #fff; letter-spacing: .05em;
  text-shadow: 0 0 10px #5effc6, 0 0 30px #00d9a0, 0 3px 0 #04493a; translate: -50% -50%;
}
.call.big { font-size: clamp(40px, 12cqw, 84px); text-shadow: 0 0 12px #ffd34d, 0 0 40px #ff5e3a, 0 4px 0 #6b1500; }
.call--me { left: 50%; top: 66%; } .call--top { left: 50%; top: 20%; }
.call--left { left: 18%; top: 45%; } .call--right { left: 82%; top: 45%; }
.call-enter-active { animation: callIn .5s cubic-bezier(.2, 1.6, .4, 1); }
.call-leave-active { transition: opacity .4s, transform .4s; }
.call-leave-to { opacity: 0; transform: translateY(-20px); }
@keyframes callIn { from { transform: scale(2.6) rotate(-8deg); opacity: 0; filter: blur(6px); } }

/* 弹窗 */
.overlay { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(2, 14, 12, .62); backdrop-filter: blur(3px); z-index: 5; padding: 12px; }
.panel {
  width: min(440px, 100%); padding: 18px 18px 20px; border-radius: 20px; text-align: center;
  background: linear-gradient(160deg, rgba(20, 60, 54, .96), rgba(8, 26, 24, .96));
  border: 1px solid rgba(94,255,198,.35); box-shadow: 0 0 40px rgba(94,255,198,.25);
  animation: callIn .45s cubic-bezier(.2, 1.4, .4, 1);
}
.panel h3 { margin: 0; font-size: 22px; font-weight: 900; color: #c8fff0; text-shadow: 0 0 14px rgba(94,255,198,.7); }
.panel p { margin: 6px 0 14px; color: #a6d8cc; font-size: 13.5px; }
.que-btns { display: flex; gap: 10px; justify-content: center; }
.que-btn {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 6px; border-radius: 14px; cursor: pointer;
  background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.14); font-weight: 800;
}
.que-btn:hover { background: rgba(255,255,255,.12); }
.que-btn.rec { border-color: #ffd34d; box-shadow: 0 0 16px rgba(255,211,77,.5); }
.panel--result { width: min(520px, 100%); }
.refill { color: #ffd34d !important; }
.res { list-style: none; margin: 0 0 14px; padding: 0; display: grid; gap: 6px; text-align: left; }
.res li { display: grid; grid-template-columns: 5.5em minmax(0, 1fr) auto; gap: 8px; align-items: center; padding: 8px 10px; border-radius: 12px; background: rgba(255,255,255,.05); font-size: 13px; }
.res li.me { background: rgba(94,255,198,.1); border: 1px solid rgba(94,255,198,.3); }
.res__name { font-weight: 800; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.res__fan { color: #cfe; min-width: 0; }
.res__fan b { color: #ffd34d; margin-right: 4px; }
.res__fan em { font-style: normal; color: #ff9a3d; margin-left: 4px; font-weight: 800; }
.res__delta { font-size: 17px; }
.next { margin: 0 auto; }

@media (prefers-reduced-motion: reduce) {
  .mj__table::before, .act, .compass__side.on { animation: none; }
}
</style>
