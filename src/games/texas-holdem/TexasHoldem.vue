<!-- 德州扑克：美女荷官发牌，你和四位电脑同桌，盲注 50/100，虚拟筹码，不涉及真钱 -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { Volume2, VolumeX } from 'lucide-vue-next'
import { t, tl, fmt, lang, type MsgKey } from '../../i18n'
import { reportScore } from '../../leaderboard'
import Card from './Card.vue'
import Hostess from '../Hostess.vue'
import { createTableAudio } from '../table-audio'
import { equity, evaluate, newDeck, sidePots } from './poker'

const CHIPS_KEY = 'texas-holdem:chips'
const BEST_KEY = 'texas-holdem:best'
const START = 10000
const SB = 50
const BB = 100
const N = 5
// 座位位置（占牌桌的百分比），0 是你
const POS = [[50, 85], [9, 66], [13, 26], [87, 26], [91, 66]]
const CENTER = [50, 55]

interface Seat {
  name: string; stack: number; hole: number[]; bet: number; total: number
  folded: boolean; allin: boolean; act: string; aggr: number; loose: number; hue: number
  win: number; show: boolean; hand: string
}
const readNum = (k: string, d: number) => { try { const v = localStorage.getItem(k); return v == null ? d : Number(v) } catch { return d } }
const best = ref(readNum(BEST_KEY, 0))
const muted = ref(false)
const seats = reactive<Seat[]>([])
const board = ref<number[]>([])
const pot = ref(0)
const dealer = ref(0)
const turn = ref(-1)
const phase = ref<'play' | 'done'>('play')
const winCards = ref<number[]>([])
const banner = ref('')
const refilled = ref(false)
let botNames: string[] = []
let botIdx = 0

type Prompt = { kind: 'act'; toCall: number; minTo: number; maxTo: number; cur: number } | { kind: 'next' }
type Choice = { a: 'fold' } | { a: 'call' } | { a: 'raise'; to: number } | { a: 'next' }
const prompt = ref<Prompt | null>(null)
let resolver: ((c: Choice) => void) | null = null
const raiseTo = ref(0)

interface Fly { id: number; from: number[]; to: number[] }
const flies = ref<Fly[]>([])
let fid = 0

// ---------------------------------------------------------------- 声音：真人配音 + 实物音效
const audio = createTableAudio(lang.value === 'zh' || lang.value === 'zh-TW' ? 'th-zh' : 'th-en')
const sfx = audio.sfx
const dealerTalking = ref(false)
const dealerLine = ref('')
let talkTimer = 0
/** 荷官说一句：嘴巴动、头顶冒气泡 */
async function dealerSay(key: string, text: string) {
  dealerLine.value = text
  dealerTalking.value = true
  clearTimeout(talkTimer)
  const d = await audio.say('dealer', key)
  talkTimer = window.setTimeout(() => { dealerTalking.value = false }, Math.max(d * 1000, 700))
  window.setTimeout(() => { if (dealerLine.value === text) dealerLine.value = '' }, Math.max(d * 1000, 700) + 900)
}
/** 玩家喊出自己的动作，配上对应的声音 */
function actSound(i: number, kind: 'check' | 'call' | 'bet' | 'raise' | 'allin' | 'fold') {
  if (kind === 'check') sfx.knock()
  else if (kind === 'fold') sfx.flick()
  else sfx.chips(kind === 'allin' ? 8 : kind === 'call' ? 3 : 5)
  audio.say('s' + i, kind)
}

// ---------------------------------------------------------------- 工具
const ABORT = Symbol('abort')
let gen = 0
async function wait(ms: number) {
  const g = gen
  const fast = seats[0]?.folded ? 0.45 : 1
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
  r(c)
}
const next = (i: number) => (i + 1) % N
const live = () => seats.filter(s => !s.folded)
const canAct = (s: Seat) => !s.folded && !s.allin
function newBot(): Seat {
  // 换人时别和桌上现有的人重名
  let name = botNames[botIdx++ % botNames.length]
  for (let k = 0; k < botNames.length && seats.some(s => s.name === name); k++) name = botNames[botIdx++ % botNames.length]
  return {
    name, stack: START, hole: [], bet: 0, total: 0, folded: false, allin: false, act: '',
    aggr: 0.25 + Math.random() * 0.6, loose: Math.random(), hue: Math.floor(Math.random() * 360), win: 0, show: false, hand: '',
  }
}
function put(i: number, amount: number) {
  const s = seats[i]
  const a = Math.min(amount, s.stack)
  s.stack -= a
  s.bet += a
  s.total += a
  if (s.stack === 0) s.allin = true
}
function collect() {
  for (const s of seats) { pot.value += s.bet; s.bet = 0 }
}
const handName = (cat: number) => t(`th.h${cat}` as MsgKey)

// ---------------------------------------------------------------- 电脑怎么下注
function aiDecide(i: number, cur: number, minRaise: number): Choice {
  const s = seats[i]
  const toCall = cur - s.bet
  const opps = live().length - 1
  const e = equity(s.hole, board.value, Math.min(opps, 4), board.value.length ? 220 : 160)
  const rel = e * (Math.min(opps, 4) + 1)
  const potNow = pot.value + seats.reduce((a, x) => a + x.bet, 0)
  const r = Math.random()
  const sizeTo = (k: number) => {
    let to = cur + Math.max(minRaise, Math.round((potNow * k) / 10) * 10)
    if (to >= (s.bet + s.stack) * 0.8) to = s.bet + s.stack
    return Math.min(to, s.bet + s.stack)
  }
  if (toCall === 0) {
    if ((rel > 1.5 && r < 0.4 + s.aggr * 0.5) || (rel > 1.15 && r < s.aggr * 0.4) || r < 0.05 * s.aggr) return { a: 'raise', to: sizeTo(0.5 + r * 0.5) }
    return { a: 'call' }
  }
  const odds = toCall / (potNow + toCall)
  if (rel > 1.9 && r < 0.35 + s.aggr * 0.5 && s.stack > toCall) return { a: 'raise', to: sizeTo(0.7 + r * 0.5) }
  if (e >= odds * (1.05 - s.loose * 0.25)) return { a: 'call' }
  if (r < 0.025 && s.stack > toCall * 3) return { a: 'raise', to: sizeTo(1) }
  return { a: 'fold' }
}

// ---------------------------------------------------------------- 一轮下注
async function bettingRound(start: number, cur: number) {
  let minRaise = BB
  let need = new Set(seats.map((_, i) => i).filter(i => canAct(seats[i])))
  if (need.size <= 1) {
    const only = [...need][0]
    if (only === undefined || seats[only].bet >= cur) return
  }
  let i = start
  while (need.size) {
    if (need.has(i)) {
      const s = seats[i]
      turn.value = i
      const toCall = cur - s.bet
      let ch: Choice
      if (i === 0) {
        const maxTo = s.bet + s.stack
        const minTo = Math.min(cur + minRaise, maxTo)
        raiseTo.value = minTo
        ch = await ask({ kind: 'act', toCall, minTo, maxTo, cur })
      } else {
        await wait(550 + Math.random() * 500)
        ch = aiDecide(i, cur, minRaise)
      }
      if (ch.a === 'fold' && toCall === 0) ch = { a: 'call' } // 能过牌就不弃
      if (ch.a === 'fold') {
        s.folded = true
        s.act = t('th.fold')
        actSound(i, 'fold')
      } else if (ch.a === 'call') {
        if (toCall === 0) { s.act = t('th.check'); actSound(i, 'check') }
        else { put(i, toCall); s.act = s.allin ? t('th.allin') : t('th.call'); actSound(i, s.allin ? 'allin' : 'call') }
      } else if (ch.a === 'raise') {
        const to = Math.min(Math.max(ch.to, cur + 1), s.bet + s.stack)
        put(i, to - s.bet)
        const inc = s.bet - cur
        if (inc > 0) {
          if (inc >= minRaise) minRaise = inc
          s.act = s.allin ? t('th.allin') : cur === 0 ? t('th.bet') : t('th.raise')
          actSound(i, s.allin ? 'allin' : cur === 0 ? 'bet' : 'raise')
          cur = s.bet
          need = new Set(seats.map((_, k) => k).filter(k => k !== i && canAct(seats[k])))
        } else { s.act = s.allin ? t('th.allin') : t('th.call'); actSound(i, s.allin ? 'allin' : 'call') }
      }
      need.delete(i)
      if (live().length === 1) break
    }
    i = next(i)
  }
  turn.value = -1
}

// ---------------------------------------------------------------- 一手牌
async function hand() {
  phase.value = 'play'
  banner.value = ''
  winCards.value = []
  refilled.value = false
  for (let i = 1; i < N; i++) if (seats[i].stack <= 0) seats[i] = newBot()
  if (seats[0].stack <= 0) { seats[0].stack = START; refilled.value = true; saveChips() }
  for (const s of seats) Object.assign(s, { hole: [], bet: 0, total: 0, folded: false, allin: false, act: '', win: 0, show: false, hand: '' })
  board.value = []
  pot.value = 0
  dealer.value = next(dealer.value)
  const sb = next(dealer.value), bb = next(sb)
  put(sb, SB); seats[sb].act = t('th.sb')
  put(bb, BB); seats[bb].act = t('th.bb')
  sfx.shuffle()
  await wait(450)
  sfx.chips(2)
  const deck = newDeck()
  for (let r = 0; r < 2; r++) for (let k = 1; k <= N; k++) {
    seats[(dealer.value + k) % N].hole.push(deck.pop()!)
    sfx.flick()
    await wait(90)
  }
  seats[0].show = true

  await bettingRound(next(bb), BB)
  for (const n of [3, 1, 1]) {
    if (live().length === 1) break
    collect()
    for (const s of seats) if (!s.folded && !s.allin) s.act = ''
    await wait(350)
    deck.pop() // 烧一张
    const street = board.value.length === 0 ? 'flop' : board.value.length === 3 ? 'turn' : 'river'
    dealerSay(street, t(('th.' + street) as MsgKey))
    await wait(500)
    for (let k = 0; k < n; k++) { board.value = [...board.value, deck.pop()!]; sfx.flick(); await wait(n === 3 ? 180 : 0) }
    await wait(450)
    if (seats.filter(canAct).length >= 2) await bettingRound(next(dealer.value), 0)
  }
  collect()
  await showdown()
}

async function showdown() {
  const alive = seats.map((s, i) => ({ s, i })).filter(x => !x.s.folded)
  const totals = seats.map(s => s.total)
  const folded = seats.map(s => s.folded)
  if (alive.length === 1) {
    const w = alive[0].i
    seats[w].win = pot.value
    banner.value = t('th.takes', { name: seats[w].name, n: fmt(pot.value) })
  } else {
    // 没下完的公共牌补齐（全下时）
    const evals = new Map<number, ReturnType<typeof evaluate>>()
    for (const x of alive) {
      x.s.show = true
      const ev = evaluate([...x.s.hole, ...board.value])
      evals.set(x.i, ev)
      x.s.hand = handName(ev.cat)
    }
    await wait(700)
    const pots = sidePots(totals, folded)
    let mainWinner = -1
    for (const p of pots) {
      const top = Math.max(...p.eligible.map(i => evals.get(i)!.score))
      const ws = p.eligible.filter(i => evals.get(i)!.score === top)
      const share = Math.floor(p.amount / ws.length)
      ws.forEach((i, k) => { seats[i].win += share + (k === 0 ? p.amount - share * ws.length : 0) })
      if (mainWinner < 0) mainWinner = ws[0]
    }
    const mw = evals.get(mainWinner)!
    winCards.value = mw.best
    dealerSay('h' + mw.cat, handName(mw.cat))
    const winnersAll = seats.map((s, i) => ({ s, i })).filter(x => x.s.win > 0)
    banner.value = winnersAll.length > 1 && winnersAll.every(x => evals.get(x.i)!.score === mw.score)
      ? t('th.split', { hand: handName(mw.cat) })
      : t('th.wins', { name: seats[mainWinner].name, hand: handName(mw.cat), n: fmt(seats[mainWinner].win) })
  }
  turn.value = -1
  phase.value = 'done'
  for (let i = 0; i < N; i++) {
    if (seats[i].win > 0) {
      flies.value.push({ id: ++fid, from: CENTER, to: POS[i] })
      seats[i].stack += seats[i].win
    }
  }
  pot.value = 0
  setTimeout(() => { flies.value = [] }, 900)
  sfx.chips(6)
  if (seats[0].win > 0) {
    sfx.win()
    window.setTimeout(() => { if (phase.value === 'done') dealerSay('youwin', t('th.youWin')) }, 1300)
  } else if (!seats[0].folded) sfx.lose()
  saveChips()
  await Promise.race([ask({ kind: 'next' }), wait(seats[0].stack <= 0 ? 600000 : 7000)])
  resolver = null
  prompt.value = null
}

function saveChips() {
  const c = seats[0].stack
  try { localStorage.setItem(CHIPS_KEY, String(c)) } catch { /* 隐私模式 */ }
  if (c > best.value) {
    best.value = c
    try { localStorage.setItem(BEST_KEY, String(c)) } catch { /* 隐私模式 */ }
  }
  reportScore('texas-holdem', best.value)
}

async function loop() {
  gen++
  const g = gen
  try { while (g === gen) await hand() } catch (e) { if (e !== ABORT) throw e }
}

// ---------------------------------------------------------------- 你的操作
const me = computed(() => seats[0])
const actPrompt = computed(() => (prompt.value?.kind === 'act' ? prompt.value : null))
const potTotal = computed(() => pot.value + seats.reduce((a, s) => a + s.bet, 0))
const myHand = computed(() => {
  const s = seats[0]
  if (!s || s.hole.length < 2 || !board.value.length) return ''
  return handName(evaluate([...s.hole, ...board.value]).cat)
})
function preset(k: number) {
  const p = actPrompt.value
  if (!p) return
  const to = p.cur + Math.round((potTotal.value * k) / 10) * 10
  raiseTo.value = Math.max(p.minTo, Math.min(p.maxTo, to))
}
const seatStyle = (i: number) => ({ left: POS[i][0] + '%', top: POS[i][1] + '%' })
const betStyle = (i: number) => ({
  left: POS[i][0] + (CENTER[0] - POS[i][0]) * 0.42 + '%',
  top: POS[i][1] + (CENTER[1] - POS[i][1]) * 0.42 + '%',
})
const isWinCard = (c: number) => phase.value === 'done' && winCards.value.includes(c)

function onKey(e: KeyboardEvent) {
  if (prompt.value?.kind === 'next' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose({ a: 'next' }) }
}

onMounted(() => {
  botNames = tl('th.bots').sort(() => Math.random() - 0.5)
  const chips = readNum(CHIPS_KEY, START)
  seats.splice(0, seats.length, {
    name: t('th.you'), stack: chips, hole: [], bet: 0, total: 0, folded: false, allin: false, act: '',
    aggr: 0, loose: 0, hue: 45, win: 0, show: true, hand: '',
  }, ...Array.from({ length: N - 1 }, newBot))
  dealer.value = Math.floor(Math.random() * N)
  reportScore('texas-holdem', best.value)
  window.addEventListener('keydown', onKey)
  loop()
})
onBeforeUnmount(() => {
  gen++
  window.removeEventListener('keydown', onKey)
  clearTimeout(talkTimer)
  audio.close()
})
</script>

<template>
  <div class="th">
    <div class="th__bar">
      <span class="th__stat">{{ t('th.chips') }} <b class="num">{{ me ? fmt(me.stack) : 0 }}</b></span>
      <span class="th__stat">{{ t('th.best') }} <b class="num">{{ fmt(best) }}</b></span>
      <span class="th__stat">{{ t('th.blinds') }} <b class="num">{{ SB }}/{{ BB }}</b></span>
      <span class="th__tools">
        <button type="button" class="th__btn" :aria-label="muted ? t('sound.on') : t('sound.off')" @click="muted = !muted; audio.muted = muted">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
      </span>
    </div>

    <div class="th__table">
      <!-- 荷官站在桌子后面，桌沿挡住她的下半身 -->
      <div class="dealer">
        <Transition name="bub"><span v-if="dealerLine" :key="dealerLine" class="dealer__bubble">{{ dealerLine }}</span></Transition>
        <Hostess variant="dealer" :talking="dealerTalking" :happy="phase === 'done' && (seats[0]?.win ?? 0) > 0" />
      </div>
      <div class="felt">
        <div class="felt__logo">915800</div>
      </div>

      <!-- 公共牌 + 底池 -->
      <div class="board">
        <div class="pot" :class="{ on: potTotal > 0 }"><i class="chip" /> <b class="num">{{ fmt(potTotal) }}</b></div>
        <div class="board__cards">
          <span v-for="k in 5" :key="k" class="slot">
            <Card v-if="board[k - 1] !== undefined" :key="board[k - 1]" :c="board[k - 1]" :class="{ win: isWinCard(board[k - 1]), dim: phase === 'done' && winCards.length && !isWinCard(board[k - 1]) }" />
          </span>
        </div>
        <Transition name="ban"><div v-if="banner" :key="banner" class="banner">{{ banner }}</div></Transition>
      </div>

      <!-- 座位 -->
      <div
        v-for="(s, i) in seats"
        :key="i"
        class="seat"
        :class="{ me: i === 0, turn: turn === i, folded: s.folded, won: phase === 'done' && s.win > 0 }"
        :style="[seatStyle(i), { '--hue': s.hue }]"
      >
        <div class="seat__cards">
          <template v-for="(c, k) in s.hole" :key="k">
            <Card v-if="s.show" :c="c" :class="{ win: isWinCard(c), dim: phase === 'done' && winCards.length && !isWinCard(c) && !s.folded }" />
            <Card v-else back />
          </template>
        </div>
        <div class="seat__plate">
          <span class="avatar">{{ s.name.slice(0, 1) }}</span>
          <span class="seat__txt">
            <span class="seat__name">{{ s.name }}</span>
            <b class="num seat__stack">{{ fmt(s.stack) }}</b>
          </span>
          <em v-if="dealer === i" class="dbtn">D</em>
        </div>
        <span v-if="s.hand && phase === 'done'" class="seat__hand">{{ s.hand }}</span>
        <span v-else-if="s.act" class="seat__act" :class="{ fold: s.folded, allin: s.allin }">{{ s.act }}</span>
      </div>

      <!-- 每人这一轮下的注 -->
      <template v-for="(s, i) in seats" :key="'b' + i">
        <span v-if="s.bet > 0" class="bet" :style="betStyle(i)"><i class="chip" /> <b class="num">{{ fmt(s.bet) }}</b></span>
      </template>

      <!-- 赢的筹码飞过去 -->
      <i
        v-for="f in flies"
        :key="f.id"
        class="fly chip"
        :style="{ '--fx': f.from[0] + '%', '--fy': f.from[1] + '%', '--tx': f.to[0] + '%', '--ty': f.to[1] + '%' }"
      />
    </div>

    <!-- 操作区 -->
    <div class="ctrl">
      <template v-if="actPrompt">
        <div class="ctrl__row">
          <span class="ctrl__info">{{ t('th.yourTurn') }}<template v-if="myHand"> · <b>{{ myHand }}</b></template></span>
        </div>
        <div class="ctrl__row">
          <button type="button" class="pbtn pbtn--fold" @click="choose({ a: 'fold' })">{{ t('th.fold') }}</button>
          <button type="button" class="pbtn pbtn--call" @click="choose({ a: 'call' })">
            {{ actPrompt.toCall === 0 ? t('th.check') : actPrompt.toCall >= me.stack ? t('th.allin') : t('th.callN', { n: fmt(actPrompt.toCall) }) }}
          </button>
          <button
            v-if="actPrompt.maxTo > actPrompt.cur && me.stack > actPrompt.toCall"
            type="button"
            class="pbtn pbtn--raise"
            @click="choose({ a: 'raise', to: raiseTo })"
          >
            {{ raiseTo >= actPrompt.maxTo ? t('th.allin') : actPrompt.cur === 0 ? t('th.betN', { n: fmt(raiseTo) }) : t('th.raiseTo', { n: fmt(raiseTo) }) }}
          </button>
        </div>
        <div v-if="actPrompt.maxTo > actPrompt.cur && me.stack > actPrompt.toCall" class="ctrl__row ctrl__raise">
          <input
            id="th-raise"
            v-model.number="raiseTo"
            type="range"
            :min="actPrompt.minTo"
            :max="actPrompt.maxTo"
            :step="10"
            :aria-label="t('th.raise')"
          >
          <button type="button" class="mini" @click="raiseTo = actPrompt.minTo">{{ t('th.min') }}</button>
          <button type="button" class="mini" @click="preset(0.5)">½{{ t('th.pot') }}</button>
          <button type="button" class="mini" @click="preset(1)">{{ t('th.pot') }}</button>
          <button type="button" class="mini" @click="raiseTo = actPrompt.maxTo">{{ t('th.allin') }}</button>
        </div>
      </template>
      <template v-else-if="prompt?.kind === 'next'">
        <p v-if="refilled" class="ctrl__info gold">{{ t('th.refill', { n: fmt(START) }) }}</p>
        <button type="button" class="pbtn pbtn--raise" @click="choose({ a: 'next' })">{{ t('th.next') }}</button>
      </template>
      <p v-else class="ctrl__info">{{ me?.folded ? t('th.foldedWatch') : t('th.waiting') }}<template v-if="myHand && !me?.folded"> · <b>{{ myHand }}</b></template></p>
    </div>
  </div>
</template>

<style scoped>
.th { height: 100%; display: flex; flex-direction: column; gap: 8px; }
.th__bar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.th__stat { color: var(--muted); font-size: 14px; }
.th__stat b { color: var(--text); font-size: 20px; margin-left: 4px; }
.th__tools { margin-left: auto; display: flex; gap: 8px; }
.th__btn {
  display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 12px; border-radius: 12px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.06); cursor: pointer; font-weight: 700; font-size: 14px;
}

/* ---------- 牌桌 ---------- */
.th__table { position: relative; flex: 1; min-height: 0; container-type: size; --cw: clamp(26px, 6.2cqw, 54px); }
.dealer { position: absolute; left: 50%; top: 29%; width: clamp(104px, min(25cqw, 34cqh), 230px); translate: -50% -86%; z-index: 0; }
.dealer__bubble {
  position: absolute; left: 84%; top: 14%; white-space: nowrap; font-weight: 900; font-size: clamp(12px, 2.6cqw, 16px);
  padding: 4px 12px; border-radius: 14px 14px 14px 4px; color: #2a0d4a; background: #fff;
  box-shadow: 0 0 18px rgba(255, 120, 220, .7); z-index: 4;
}
.bub-enter-active { animation: pop .35s cubic-bezier(.2, 1.6, .4, 1); }
.bub-leave-active { transition: opacity .3s; }
.bub-leave-to { opacity: 0; }
.felt {
  position: absolute; inset: 29% 5% 12%; z-index: 0; border-radius: 50% / 46%;
  background:
    radial-gradient(ellipse at 50% 40%, rgba(150, 90, 255, .35), transparent 60%),
    repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.018) 0 2px, transparent 2px 5px),
    radial-gradient(ellipse at 50% 50%, #2a1260, #120830 75%);
  box-shadow:
    0 0 0 6px #1a0c3a, 0 0 0 9px #d9a743, 0 0 0 11px #6b4a12,
    0 0 40px 12px rgba(160, 90, 255, .45), 0 0 90px 20px rgba(255, 80, 200, .18),
    inset 0 0 60px rgba(0,0,0,.7);
  animation: rim 4s ease-in-out infinite;
}
@keyframes rim { 50% { box-shadow: 0 0 0 6px #1a0c3a, 0 0 0 9px #f2c25a, 0 0 0 11px #6b4a12, 0 0 54px 16px rgba(160, 90, 255, .6), 0 0 110px 26px rgba(255, 80, 200, .26), inset 0 0 60px rgba(0,0,0,.7); } }
.felt__logo {
  position: absolute; left: 50%; top: 80%; translate: -50% -50%; font-weight: 900; letter-spacing: .3em;
  font-size: clamp(12px, 3cqw, 22px); color: rgba(255, 215, 120, .14);
}

.board { position: absolute; left: 50%; top: 55%; translate: -50% -50%; display: flex; flex-direction: column; align-items: center; gap: 8px; z-index: 1; }
.board__cards { display: flex; gap: calc(var(--cw) * .12); }
.slot { width: var(--cw); aspect-ratio: 5 / 7; border-radius: calc(var(--cw) * .1); border: 1px dashed rgba(255, 215, 120, .18); display: grid; }
.pot {
  display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; font-size: 14px; opacity: .4;
  background: rgba(0,0,0,.45); border: 1px solid rgba(255, 215, 120, .3); transition: opacity .3s;
}
.pot.on { opacity: 1; box-shadow: 0 0 18px rgba(255, 200, 80, .35); }
.pot b { color: #ffd77a; }
.banner {
  position: absolute; top: calc(100% + 8px); white-space: nowrap; font-weight: 900; font-size: clamp(14px, 3.2cqw, 22px);
  padding: 6px 16px; border-radius: 999px; color: #fff;
  background: linear-gradient(120deg, rgba(255, 60, 160, .85), rgba(120, 70, 255, .85));
  box-shadow: 0 0 24px rgba(255, 80, 200, .7); text-shadow: 0 1px 0 rgba(0,0,0,.3);
}
.ban-enter-active { animation: pop .5s cubic-bezier(.2, 1.6, .4, 1); }
@keyframes pop { from { transform: scale(.3); opacity: 0; } }

.chip {
  display: inline-block; width: 14px; height: 14px; border-radius: 50%; flex: none;
  background: radial-gradient(circle, #ffd77a 0 30%, #b3122e 31% 60%, #fff 61% 70%, #b3122e 71%);
  box-shadow: 0 1px 2px rgba(0,0,0,.5);
}

.seat { position: absolute; translate: -50% -50%; display: flex; flex-direction: column; align-items: center; gap: 3px; z-index: 2; --sw: clamp(80px, 22cqw, 130px); }
.seat__cards { display: flex; gap: 2px; --cw: clamp(20px, 4.6cqw, 40px); min-height: calc(var(--cw) * 1.4); }
.seat.me .seat__cards { --cw: clamp(40px, 9cqw, 70px); gap: 4px; }
.seat__plate {
  position: relative; display: flex; align-items: center; gap: 6px; padding: 4px 10px 4px 4px; border-radius: 999px; width: var(--sw);
  background: linear-gradient(120deg, rgba(20, 10, 45, .92), rgba(40, 20, 80, .92));
  border: 1px solid rgba(255,255,255,.12); box-shadow: 0 6px 18px rgba(0,0,0,.45);
}
.avatar {
  width: clamp(22px, 5cqw, 32px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; flex: none; font-weight: 900; font-size: 13px;
  background: linear-gradient(140deg, hsl(var(--hue) 85% 62%), hsl(calc(var(--hue) + 50) 80% 42%)); color: #fff;
}
.seat__txt { display: flex; flex-direction: column; min-width: 0; line-height: 1.15; }
.seat__name { font-size: 11px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #d9d2f5; }
.seat__stack { font-size: 13px; color: #ffd77a; }
.dbtn {
  position: absolute; right: -8px; top: -8px; width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center;
  font-style: normal; font-weight: 900; font-size: 11px; color: #222; background: #fff; box-shadow: 0 0 0 2px #d9a743, 0 2px 6px rgba(0,0,0,.5);
}
.seat__act, .seat__hand {
  font-size: 11.5px; font-weight: 800; padding: 2px 8px; border-radius: 8px; white-space: nowrap;
  background: rgba(0,0,0,.55); color: #c9b8ff; border: 1px solid rgba(160, 120, 255, .4);
}
.seat__act.fold { color: #9a94b0; border-color: transparent; }
.seat__act.allin { color: #fff; background: linear-gradient(120deg, #ff3d7f, #ff8a3d); border: 0; box-shadow: 0 0 14px rgba(255, 80, 120, .7); }
.seat__hand { color: #ffd77a; border-color: rgba(255, 215, 120, .5); }
.seat.turn .seat__plate { border-color: transparent; }
.seat.turn .seat__plate::before {
  content: ''; position: absolute; inset: -3px; border-radius: inherit; z-index: -1; padding: 3px;
  background: conic-gradient(from var(--a, 0deg), #00e5ff, #a45bff, #ff3dc8, #00e5ff);
  animation: spin 1.6s linear infinite; filter: blur(1px);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
}
.seat.turn .seat__plate { box-shadow: 0 0 22px rgba(164, 91, 255, .8); }
@property --a { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes spin { to { --a: 360deg; } }
.seat.folded .seat__cards, .seat.folded .seat__plate { opacity: .42; filter: grayscale(.6); }
.seat.won .seat__plate { border-color: #ffd77a; box-shadow: 0 0 0 2px #ffd77a, 0 0 30px 6px rgba(255, 200, 80, .75); animation: glow 1s ease-in-out infinite; }
@keyframes glow { 50% { box-shadow: 0 0 0 2px #fff2c4, 0 0 44px 10px rgba(255, 200, 80, .9); } }
.win { box-shadow: 0 0 0 2px #ffd77a, 0 0 18px 4px rgba(255, 200, 80, .85) !important; transform: translateY(-4px); transition: transform .3s; }
.dim { filter: brightness(.55); }

.bet {
  position: absolute; translate: -50% -50%; display: inline-flex; align-items: center; gap: 4px; z-index: 1;
  padding: 2px 8px 2px 3px; border-radius: 999px; background: rgba(0,0,0,.5); font-size: 12px; animation: pop .35s cubic-bezier(.2, 1.5, .4, 1);
}
.bet b { color: #ffd77a; }
.fly {
  position: absolute; z-index: 3; width: 18px; height: 18px; translate: -50% -50%;
  animation: fly .8s cubic-bezier(.5, 0, .3, 1) forwards; box-shadow: 0 0 14px rgba(255, 200, 80, .9);
}
@keyframes fly { from { left: var(--fx); top: var(--fy); } to { left: var(--tx); top: var(--ty); opacity: .2; } }

/* ---------- 操作区 ---------- */
.ctrl { display: flex; flex-direction: column; gap: 8px; align-items: center; min-height: 96px; justify-content: center; }
.ctrl__row { display: flex; gap: 8px; align-items: center; justify-content: center; flex-wrap: wrap; width: 100%; }
.ctrl__info { margin: 0; color: var(--muted); font-size: 13.5px; }
.ctrl__info b { color: #ffd77a; }
.gold { color: #ffd77a; }
.pbtn {
  min-width: 96px; height: 44px; padding: 0 18px; border-radius: 14px; border: 0; cursor: pointer; font-weight: 900; font-size: 15.5px; color: #fff;
  transition: transform .15s, filter .15s;
}
.pbtn:hover { transform: translateY(-2px); filter: brightness(1.12); }
.pbtn--fold { background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.18); }
.pbtn--call { background: linear-gradient(120deg, #00b3a4, #00e5ff); box-shadow: 0 0 20px rgba(0, 229, 255, .45); color: #04232a; }
.pbtn--raise { background: linear-gradient(120deg, #a45bff, #ff3dc8); box-shadow: 0 0 22px rgba(255, 61, 200, .5); }
.ctrl__raise input { flex: 1; min-width: 140px; max-width: 320px; accent-color: #ff3dc8; }
.mini {
  height: 30px; padding: 0 10px; border-radius: 10px; cursor: pointer; font-size: 12.5px; font-weight: 700;
  background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.15);
}
.mini:hover { background: rgba(255,255,255,.14); }

@media (prefers-reduced-motion: reduce) {
  .felt, .seat.turn .seat__plate::before, .seat.won .seat__plate { animation: none; }
}
</style>
