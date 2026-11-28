// 排行榜：通过 Supabase 的 RPC 函数读写（表结构和函数见 supabase/leaderboard.sql）
// URL 和 anon key 是公开信息，本来就是给浏览器用的；安全靠数据库里的 RLS 和函数校验。
import { ref, watch } from 'vue'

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

const ADJ = ['快乐', '佛系', '暴躁', '摸鱼', '躺平', '元气', '迷糊', '无敌']
const NOUN = ['泡泡侠', '小木鱼', '史莱姆', '果冻君', '打工人', '小可爱']
function randomNick() {
  const p = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
  return `${p(ADJ)}${p(NOUN)}${Math.floor(Math.random() * 90 + 10)}`
}

export const nickname = ref(localStorage.getItem(NICK_KEY) || randomNick())
localStorage.setItem(NICK_KEY, nickname.value)

// ---------------------------------------------------------------- 请求
async function rpc<T>(fn: string, body: Record<string, unknown>, keepalive = false): Promise<T> {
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

// ---------------------------------------------------------------- 上报分数（节流：每个游戏 3 秒最多发一次）
const known = new Map<string, number>() // 本机已知的每个游戏的分数
const dirty = new Set<string>()
const timers = new Map<string, number>()

function send(game: string, keepalive = false) {
  if (!dirty.has(game)) return Promise.resolve()
  dirty.delete(game)
  return rpc<void>('submit_score', {
    p_game: game, p_player: playerId(), p_nickname: nickname.value, p_score: known.get(game) ?? 0,
  }, keepalive).catch(() => dirty.add(game)) // 失败了下次再试
}

export function reportScore(game: string, score: number) {
  if (!boardEnabled || !(score > 0)) return
  if (score <= (known.get(game) ?? -1)) return
  known.set(game, Math.floor(score))
  dirty.add(game)
  if (timers.has(game)) return
  timers.set(game, window.setTimeout(() => {
    timers.delete(game)
    send(game)
  }, 3000))
}

/** 立刻把还没发出去的分数发掉（打开榜单前调用） */
export async function flushScore(game: string) {
  clearTimeout(timers.get(game))
  timers.delete(game)
  await send(game)
}

// 离开页面时用 keepalive 把剩下的发出去
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => [...dirty].forEach(g => send(g, true)))
}

// 改名后，把每个已知分数重新提交一次，让榜上的名字跟着变
watch(nickname, v => {
  localStorage.setItem(NICK_KEY, v)
  if (!boardEnabled) return
  for (const g of known.keys()) {
    dirty.add(g)
    send(g)
  }
})

// ---------------------------------------------------------------- 读取
export function getBoard(game: string) {
  return rpc<BoardRow[]>('get_leaderboard', { p_game: game, p_player: playerId(), p_limit: 20 })
}

export async function getMyRank(game: string): Promise<MyRank | null> {
  const rows = await rpc<MyRank[]>('get_my_rank', { p_game: game, p_player: playerId() })
  return rows[0] ?? null
}
