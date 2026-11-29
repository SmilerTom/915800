// 四川麻将（血战到底）规则：胡牌判断、听牌、番型、电脑出牌
// 牌用数字表示：花色×10 + 点数，花色 0 万 / 1 条 / 2 筒，所以是 1–9、11–19、21–29

export type MeldType = 'peng' | 'mgang' | 'agang' | 'bgang'
export interface Meld { type: MeldType; c: number; from: number }

export const suitOf = (c: number) => Math.floor(c / 10)
export const ALL_CODES = [0, 1, 2].flatMap(s => Array.from({ length: 9 }, (_, i) => s * 10 + i + 1))

function counts(codes: number[]) {
  const n = new Array<number>(30).fill(0)
  for (const c of codes) n[c]++
  return n
}

/** 剩下的牌能不能全部拆成刻子和顺子 */
function sets(n: number[]): boolean {
  let i = 1
  while (i < 30 && n[i] === 0) i++
  if (i >= 30) return true
  if (n[i] >= 3) {
    n[i] -= 3
    const ok = sets(n)
    n[i] += 3
    if (ok) return true
  }
  if (i % 10 <= 7 && n[i + 1] > 0 && n[i + 2] > 0) {
    n[i]--; n[i + 1]--; n[i + 2]--
    const ok = sets(n)
    n[i]++; n[i + 1]++; n[i + 2]++
    if (ok) return true
  }
  return false
}

export function isSevenPairs(codes: number[]) {
  return codes.length === 14 && counts(codes).every(x => x % 2 === 0)
}

/** 手牌（含刚摸或别人打的那张）能不能胡；手里还有缺门的牌不能胡 */
export function canHu(codes: number[], que: number) {
  if (codes.length % 3 !== 2) return false
  if (codes.some(c => suitOf(c) === que)) return false
  if (isSevenPairs(codes)) return true
  const n = counts(codes)
  for (let c = 1; c < 30; c++) {
    if (n[c] < 2) continue
    n[c] -= 2
    const ok = sets(n)
    n[c] += 2
    if (ok) return true
  }
  return false
}

/** 听哪些牌（手牌张数应为 3n+1） */
export function tingTiles(codes: number[], que: number) {
  if (codes.length % 3 !== 1 || codes.some(c => suitOf(c) === que)) return []
  return ALL_CODES.filter(c => suitOf(c) !== que && codes.filter(x => x === c).length < 4 && canHu([...codes, c], que))
}

export interface WinCtx { zimo: boolean; gangFlower: boolean; gangPao: boolean; robGang: boolean; haidi: boolean }
export const FAN_CAP = 5

/** 算番：返回番数和番型的键（用于翻译），根用 gen:n */
export function scoreHand(hand: number[], melds: Meld[], ctx: WinCtx) {
  const all = [...hand, ...melds.flatMap(m => new Array<number>(m.type === 'peng' ? 3 : 4).fill(m.c))]
  const n = counts(all)
  let roots = n.filter(x => x === 4).length
  const names: string[] = []
  let fan = 0
  if (melds.length === 0 && isSevenPairs(hand)) {
    if (roots > 0) { fan += 3; roots--; names.push('longqidui') } else { fan += 2; names.push('qidui') }
  } else {
    const h = counts(hand).filter(x => x > 0)
    const allTriplets = h.filter(x => x === 2).length === 1 && h.every(x => x === 2 || x === 3)
    if (allTriplets && hand.length === 2) { fan += 2; names.push('jingou') }
    else if (allTriplets) { fan += 1; names.push('duidui') }
  }
  if (new Set(all.map(suitOf)).size === 1) { fan += 2; names.push('qing') }
  if (!names.length) names.unshift('ping')
  if (roots > 0) { fan += roots; names.push('gen:' + roots) }
  if (ctx.zimo) { fan += 1; names.push('zimo') }
  if (ctx.gangFlower) { fan += 1; names.push('gsh') }
  if (ctx.gangPao) { fan += 1; names.push('gsp') }
  if (ctx.robGang) { fan += 1; names.push('qgh') }
  if (ctx.haidi) { fan += 1; names.push('haidi') }
  return { fan: Math.min(fan, FAN_CAP), names }
}

/** 定缺：选手里最少的花色 */
export function pickQue(codes: number[]) {
  const s = [0, 1, 2].map(k => codes.filter(c => suitOf(c) === k).length)
  const min = Math.min(...s)
  const opts = [0, 1, 2].filter(k => s[k] === min)
  return opts[Math.floor(Math.random() * opts.length)]
}

/** 一张牌在手里有多“有用”：对子、刻子、连张都加分，主花色也加一点 */
function usefulness(c: number, n: number[], suitCount: number[]) {
  let v = 0
  if (n[c] >= 3) v += 30
  else if (n[c] === 2) v += 18
  const r = c % 10
  if (r > 1 && n[c - 1]) v += 8
  if (r < 9 && n[c + 1]) v += 8
  if (r > 2 && n[c - 2]) v += 3
  if (r < 8 && n[c + 2]) v += 3
  if (r === 1 || r === 9) v -= 1
  return v + suitCount[suitOf(c)] * 0.6
}

/** 电脑出哪张：先打缺门；能听牌就选听得最多的；否则打最没用的 */
export function aiDiscard(codes: number[], que: number) {
  const queTiles = codes.filter(c => suitOf(c) === que)
  if (queTiles.length) {
    const n = counts(queTiles)
    return queTiles.slice().sort((a, b) => n[a] - n[b] || Math.abs(5 - (b % 10)) - Math.abs(5 - (a % 10)))[0]
  }
  const n = counts(codes)
  const suitCount = [0, 1, 2].map(k => codes.filter(c => suitOf(c) === k).length)
  let best = codes[0], bestScore = -Infinity
  for (const c of new Set(codes)) {
    const rest = codes.slice()
    rest.splice(rest.indexOf(c), 1)
    const ting = tingTiles(rest, que)
    const score = ting.length ? 100 + ting.length * 5 : -usefulness(c, n, suitCount) + Math.random() * 0.5
    if (score > bestScore) { bestScore = score; best = c }
  }
  return best
}

export function shuffledWall() {
  const w: number[] = []
  for (const c of ALL_CODES) for (let k = 0; k < 4; k++) w.push(c)
  for (let i = w.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [w[i], w[j]] = [w[j], w[i]]
  }
  return w
}
