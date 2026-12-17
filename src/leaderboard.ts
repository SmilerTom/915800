// 排行榜：通过 Supabase 的 RPC 函数读写（表结构和函数见 supabase/leaderboard.sql）
// URL 和 anon key 是公开信息，本来就是给浏览器用的；安全靠数据库里的 RLS 和函数校验。
import { ref, watch } from 'vue'
import { tl } from './i18n'

export const SUPABASE_URL = 'https://tjwwnjaeonkqvbabhjlc.supabase.co'
// 可公开密钥（publishable key），专门给浏览器用的
export const SUPABASE_ANON_KEY = 'sb_publishable_JNML4VwP6YIQcU6HD6hMlg_595Donem'

// 本地开发默认不连线上排行榜，免得测试数据混进去；要测的话在控制台执行 localStorage.setItem('lb:dev', '1')
const isLocal = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)
export const boardEnabled = !!SUPABASE_URL && !!SUPABASE_ANON_KEY && (!isLocal || localStorage.getItem('lb:dev') === '1')

export interface BoardRow { rank: number; nickname: string; score: number; is_me: boolean }
export interface MyRank { rank: number; score: number; total: number }

// ---------------------------------------------------------------- 玩家身份（只在本机）
const PLAYER_KEY = 'lb:player'
const NICK_KEY = 'lb:nick'
const SEEN_KEY = 'lb:seen' // 这台设备上过榜（服务器上有我的那一行）
const SYNC_KEY = 'lb:sync' // 上次从服务器找回数据的时间

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

export function playerId() {
  let id = localStorage.getItem(PLAYER_KEY)
  if (!id) {
    id = uuid()
    localStorage.setItem(PLAYER_KEY, id)
  }
  return id
}

// 默认昵称按当前语言随机拼一个，比如“佛系泡泡侠42”/“ChillBubble42”
function randomNick() {
  const p = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
  return `${p(tl('nick.adj'))}${p(tl('nick.noun'))}${Math.floor(Math.random() * 90 + 10)}`.slice(0, 12)
}

export const nickname = ref(localStorage.getItem(NICK_KEY) || randomNick())
localStorage.setItem(NICK_KEY, nickname.value)

// ---------------------------------------------------------------- 请求
export async function rpc<T>(fn: string, body: Record<string, unknown>, keepalive = false): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    keepalive,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      // 旧版 anon key 是 JWT，要同时放进 Authorization；新版 publishable key 只放 apikey
      ...(SUPABASE_ANON_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_ANON_KEY}` } : {}),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${fn} ${res.status}`)
  return res.status === 204 ? (undefined as T) : res.json()
}

// ---------------------------------------------------------------- 上报分数
// 省资源：所有游戏的新分数攒在一起，最多每 20 秒发一次请求；切后台 / 离开页面 / 打开榜单时立刻发
const SEND_EVERY = 20_000
const known = new Map<string, number>() // 本机已知的每个游戏的分数
const dirty = new Set<string>()
let timer = 0
let nickDirty = false

function send(keepalive = false) {
  clearTimeout(timer)
  timer = 0
  if (!dirty.size && !nickDirty) return Promise.resolve()
  const games = [...dirty]
  dirty.clear()
  nickDirty = false
  const scores = Object.fromEntries(games.map(g => [g, known.get(g) ?? 0]))
  return rpc<void>('submit_scores', { p_player: playerId(), p_nick: nickname.value, p_scores: scores }, keepalive)
    .then(() => {
      games.forEach(g => boardCache.delete(g))
      if (games.length) localStorage.setItem(SEEN_KEY, '1')
    })
    .catch(() => games.forEach(g => dirty.add(g))) // 失败了下次再试
}

function schedule() {
  if (!timer) timer = window.setTimeout(() => send(), SEND_EVERY)
}

export function reportScore(game: string, score: number) {
  if (!boardEnabled || !(score > 0)) return
  if (score <= (known.get(game) ?? -1)) return
  known.set(game, Math.floor(score))
  dirty.add(game)
  schedule()
}

/** 立刻把还没发出去的分数发掉（打开榜单前调用） */
export async function flushScore() {
  await send()
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => send(true))
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && send(true))
}

// 改名：只发一次请求（不带分数），服务器只改昵称
watch(nickname, v => {
  localStorage.setItem(NICK_KEY, v)
  if (!boardEnabled || !localStorage.getItem(SEEN_KEY)) return
  nickDirty = true
  send()
})

// ---------------------------------------------------------------- 读取：前 50 名 + 我的名次，一次请求，60 秒缓存
interface BoardRes { top: [string, number][]; me: [number, number, number] | null }
const BOARD_TTL = 60_000
const boardCache = new Map<string, { at: number; data: { rows: BoardRow[]; mine: MyRank | null } }>()

export async function getBoard(game: string, force = false) {
  const hit = boardCache.get(game)
  // 手动刷新也至少隔 10 秒，防止狂点
  if (hit && Date.now() - hit.at < (force ? 10_000 : BOARD_TTL)) return hit.data
  const res = await rpc<BoardRes>('get_board', { p_game: game, p_player: playerId() })
  const mine = res.me ? { rank: res.me[0], score: res.me[1], total: res.me[2] } : null
  if (mine) localStorage.setItem(SEEN_KEY, '1')
  const rows = res.top.map(([nickname, score], i) => ({ rank: i + 1, nickname, score, is_me: mine?.rank === i + 1 }))
  const data = { rows, mine }
  boardCache.set(game, { at: Date.now(), data })
  return data
}

// ---------------------------------------------------------------- 本地计数丢了，从服务器找回
// 每个游戏在本地存计数的键（和各游戏组件里保持一致）
const LOCAL_KEY: Record<string, string> = {
  'jelly-match': 'jelly-match:best',
  'football-bounce': 'football-bounce:best',
  'greedy-dragon': 'greedy-dragon:best',
  'sichuan-mahjong': 'sichuan-mahjong:best',
  'texas-holdem': 'texas-holdem:best',
  'bubble-wrap': 'bubble-wrap:total',
  'wooden-fish': 'wooden-fish:merit',
  slime: 'slime:eaten',
  'angry-pig': 'ap:best',
  'big-fish': 'bf:best',
  'plane-war': 'pw:best',
  'pitch-duel': 'pd:wins',
  'city-lord': 'city-lord:best',
  'port-strike': 'port-strike:best',
  'moto-brawl': 'moto-brawl:best',
  'dino-island': 'di:best',
  'star-ember': 'se:best',
  dawnstar: 'ds:best',
}

/** 本机记录的这款游戏的成绩（最高分或累计数），没有就是 0 */
export function localScore(game: string): number {
  const k = LOCAL_KEY[game]
  return k ? Number(localStorage.getItem(k)) || 0 : 0
}

/** 上过榜的设备，最多每 7 天问一次服务器：一次主键查询拿回所有游戏的分数，比本地大就补回 */
async function restoreFromServer() {
  if (!boardEnabled || !localStorage.getItem(PLAYER_KEY)) return
  // 旧版本升级上来的玩家：本地有分数，说明服务器上也有
  if (Object.values(LOCAL_KEY).some(k => Number(localStorage.getItem(k)) > 0)) localStorage.setItem(SEEN_KEY, '1')
  if (!localStorage.getItem(SEEN_KEY)) return
  if (Date.now() - (Number(localStorage.getItem(SYNC_KEY)) || 0) < 7 * 86_400_000) return
  localStorage.setItem(SYNC_KEY, String(Date.now()))
  try {
    const mine = await rpc<Record<string, [number, number]> | null>('get_me', { p_player: playerId() })
    if (!mine) return
    for (const [game, key] of Object.entries(LOCAL_KEY)) {
      const sc = mine[game]?.[0]
      if (!sc) continue
      if (sc > (Number(localStorage.getItem(key)) || 0)) localStorage.setItem(key, String(sc))
      known.set(game, Math.max(known.get(game) ?? 0, sc))
    }
  } catch { /* 网络不好就算了，下次再试 */ }
}
if (typeof window !== 'undefined') restoreFromServer()

// ---------------------------------------------------------------- iframe 里的游戏（public/play/*.html）
// 游戏结算时调用页面里的 lbReport，它把成绩 postMessage 给外层网站，这里接住后上报
if (typeof window !== 'undefined') {
  window.addEventListener('message', e => {
    if (e.origin !== location.origin) return
    const d = e.data as { lb?: unknown; score?: unknown } | null
    if (!d || typeof d.lb !== 'string' || !(d.lb in LOCAL_KEY) || typeof d.score !== 'number') return
    reportScore(d.lb, d.score)
  })
}
