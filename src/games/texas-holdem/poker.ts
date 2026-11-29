// 德州扑克的牌力计算：7 选 5 的最佳牌型、胜率估算（蒙特卡洛）、边池分配
// 一张牌 = 点数×4 + 花色，点数 2–14（14 是 A），花色 0♠ 1♥ 2♣ 3♦

export const rankOf = (c: number) => c >> 2
export const suitOf = (c: number) => c & 3
export const RANK_TXT = ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
export const SUIT_TXT = ['♠', '♥', '♣', '♦']

export function newDeck() {
  const d: number[] = []
  for (let r = 2; r <= 14; r++) for (let s = 0; s < 4; s++) d.push(r * 4 + s)
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]]
  }
  return d
}

/** 牌型：0 高牌 1 一对 2 两对 3 三条 4 顺子 5 同花 6 葫芦 7 四条 8 同花顺 */
export interface Eval { score: number; cat: number; best: number[] }

function straightHigh(mask: number) {
  if (mask & (1 << 14)) mask |= 1 << 1 // A 也能当 1
  for (let h = 14; h >= 5; h--) {
    const need = 0b11111 << (h - 4)
    if ((mask & need) === need) return h
  }
  return 0
}
const pack = (cat: number, ks: number[]) => {
  let s = cat
  for (let i = 0; i < 5; i++) s = s * 15 + (ks[i] ?? 0)
  return s
}
/** 按点数从牌里挑出若干张（用于标出最佳 5 张） */
function pick(cards: number[], ranks: number[]) {
  const pool = cards.slice()
  const out: number[] = []
  for (const r of ranks) {
    const i = pool.findIndex(c => rankOf(c) === r || (r === 1 && rankOf(c) === 14))
    if (i >= 0) out.push(pool.splice(i, 1)[0])
  }
  return out
}

export function evaluate(cards: number[]): Eval {
  const cnt = new Array<number>(15).fill(0)
  const suitCnt = [0, 0, 0, 0]
  const suitMask = [0, 0, 0, 0]
  let mask = 0
  for (const c of cards) {
    const r = rankOf(c), s = suitOf(c)
    cnt[r]++; suitCnt[s]++; suitMask[s] |= 1 << r; mask |= 1 << r
  }
  const fs = suitCnt.findIndex(n => n >= 5)
  if (fs >= 0) {
    const h = straightHigh(suitMask[fs])
    if (h) {
      const rs = [h, h - 1, h - 2, h - 3, h - 4].map(r => (r === 1 ? 14 : r))
      const suited = cards.filter(c => suitOf(c) === fs)
      return { score: pack(8, [h]), cat: 8, best: pick(suited, rs) }
    }
  }
  const quads: number[] = [], trips: number[] = [], pairs: number[] = [], singles: number[] = []
  for (let r = 14; r >= 2; r--) {
    if (cnt[r] === 4) quads.push(r)
    else if (cnt[r] === 3) trips.push(r)
    else if (cnt[r] === 2) pairs.push(r)
    else if (cnt[r] === 1) singles.push(r)
  }
  const kick = (exclude: number[], n: number) => {
    const out: number[] = []
    for (let r = 14; r >= 2 && out.length < n; r--) if (cnt[r] && !exclude.includes(r)) out.push(r)
    return out
  }
  if (quads.length) {
    const k = kick([quads[0]], 1)
    return { score: pack(7, [quads[0], ...k]), cat: 7, best: pick(cards, [quads[0], quads[0], quads[0], quads[0], ...k]) }
  }
  if (trips.length && (trips.length > 1 || pairs.length)) {
    const t = trips[0], p = trips.length > 1 ? Math.max(trips[1], pairs[0] ?? 0) : pairs[0]
    return { score: pack(6, [t, p]), cat: 6, best: pick(cards, [t, t, t, p, p]) }
  }
  if (fs >= 0) {
    const suited = cards.filter(c => suitOf(c) === fs).sort((a, b) => b - a).slice(0, 5)
    return { score: pack(5, suited.map(rankOf)), cat: 5, best: suited }
  }
  const sh = straightHigh(mask)
  if (sh) {
    const rs = [sh, sh - 1, sh - 2, sh - 3, sh - 4].map(r => (r === 1 ? 14 : r))
    return { score: pack(4, [sh]), cat: 4, best: pick(cards, rs) }
  }
  if (trips.length) {
    const k = kick([trips[0]], 2)
    return { score: pack(3, [trips[0], ...k]), cat: 3, best: pick(cards, [trips[0], trips[0], trips[0], ...k]) }
  }
  if (pairs.length >= 2) {
    const [a, b] = pairs
    const k = kick([a, b], 1)
    return { score: pack(2, [a, b, ...k]), cat: 2, best: pick(cards, [a, a, b, b, ...k]) }
  }
  if (pairs.length) {
    const k = kick([pairs[0]], 3)
    return { score: pack(1, [pairs[0], ...k]), cat: 1, best: pick(cards, [pairs[0], pairs[0], ...k]) }
  }
  const k = kick([], 5)
  return { score: pack(0, k), cat: 0, best: pick(cards, k) }
}

/** 估算胜率：随机发完对手的手牌和剩下的公共牌，看能赢几次（平分按比例算） */
export function equity(hole: number[], board: number[], opponents: number, iters = 260) {
  if (opponents <= 0) return 1
  const known = new Set([...hole, ...board])
  const rest: number[] = []
  for (let r = 2; r <= 14; r++) for (let s = 0; s < 4; s++) { const c = r * 4 + s; if (!known.has(c)) rest.push(c) }
  const needBoard = 5 - board.length
  const need = needBoard + opponents * 2
  let win = 0
  for (let it = 0; it < iters; it++) {
    for (let i = 0; i < need; i++) {
      const j = i + Math.floor(Math.random() * (rest.length - i));
      [rest[i], rest[j]] = [rest[j], rest[i]]
    }
    const full = board.concat(rest.slice(0, needBoard))
    const mine = evaluate(hole.concat(full)).score
    let bestOpp = 0, ties = 0
    for (let o = 0; o < opponents; o++) {
      const s = evaluate([rest[needBoard + o * 2], rest[needBoard + o * 2 + 1], ...full]).score
      if (s > bestOpp) { bestOpp = s; ties = 0 }
      if (s === bestOpp) ties++
    }
    if (mine > bestOpp) win += 1
    else if (mine === bestOpp) win += 1 / (ties + 1)
  }
  return win / iters
}

/** 边池：按每人投入切层，每层只有投到这一层且没弃牌的人能赢 */
export function sidePots(contrib: number[], folded: boolean[]) {
  const c = contrib.slice()
  const pots: { amount: number; eligible: number[] }[] = []
  for (;;) {
    const live = c.map((v, i) => ({ v, i })).filter(x => x.v > 0 && !folded[x.i])
    if (!live.length) break
    const m = Math.min(...live.map(x => x.v))
    let amount = 0
    for (let i = 0; i < c.length; i++) { const take = Math.min(c[i], m); amount += take; c[i] -= take }
    pots.push({ amount, eligible: live.map(x => x.i) })
  }
  const leftover = c.reduce((a, b) => a + b, 0) // 弃牌的人多投的部分
  if (leftover && pots.length) pots[pots.length - 1].amount += leftover
  return pots
}
