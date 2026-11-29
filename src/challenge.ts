// 挑战链接：一局结束后生成 /games/<slug>/?c=<id>，好友打开就能看到“XX 拿了 N 分，来超过 TA”
// 服务器端见 supabase/challenges.sql。本地开发不连线上库时，用 localStorage 模拟，方便调界面。
import { ref } from 'vue'
import { boardEnabled, flushScore, nickname, playerId, rpc } from './leaderboard'
import { trackEvent } from './analytics'
import { pathOf } from './router'

/** 有明确“一局结束”的游戏才能发挑战 */
export const CHALLENGE_GAMES = ['football-bounce', 'greedy-dragon']
export const canChallenge = (slug: string) => CHALLENGE_GAMES.includes(slug)

export interface Challenge { id: string; game: string; nick: string; score: number; mine: boolean }

/** 通过链接带进来的挑战 */
export const incoming = ref<Challenge | null>(null)
/** 刚结束的一局（每局一个新对象，界面据此弹出结算卡片） */
export const lastRound = ref<{ game: string; score: number } | null>(null)

const ID_RE = /^[A-Za-z0-9]{8}$/
const isLocal = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)
const mock = !boardEnabled && isLocal

// ---------------------------------------------------------------- 本地模拟
const MOCK_KEY = 'ch:mock'
type MockRow = { game: string; nick: string; score: number; player: string }
function mockAll(): Record<string, MockRow> {
  try { return JSON.parse(localStorage.getItem(MOCK_KEY) || '{}') } catch { return {} }
}
function mockId() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), b => abc[b % abc.length]).join('')
}

// ---------------------------------------------------------------- 读取
async function fetchChallenge(id: string): Promise<Challenge | null> {
  if (mock) {
    const r = mockAll()[id]
    return r ? { id, game: r.game, nick: r.nick, score: r.score, mine: r.player === playerId() } : null
  }
  if (!boardEnabled) return null
  const r = await rpc<{ game: string; nick: string; score: number; mine: boolean } | null>('get_challenge', { p_id: id, p_player: playerId() })
  return r ? { id, ...r } : null
}

/** 启动时读网址里的 ?c= */
async function readFromUrl() {
  const id = new URLSearchParams(location.search).get('c')
  if (!id || !ID_RE.test(id)) return
  try {
    const c = await fetchChallenge(id)
    if (!c) return
    incoming.value = c
    trackEvent('challenge_open', { game_slug: c.game, mine: c.mine })
  } catch { /* 读不到就当普通页面 */ }
}
if (typeof window !== 'undefined') readFromUrl()

/** 当前页面这款游戏有没有别人发来的挑战 */
export function challengeFor(slug: string) {
  const c = incoming.value
  return c && c.game === slug ? c : null
}

// ---------------------------------------------------------------- 一局结束（游戏组件调用）
export function endRound(game: string, score: number) {
  score = Math.floor(score)
  lastRound.value = { game, score }
  const c = challengeFor(game)
  if (!c || c.mine) return
  trackEvent('challenge_play', { game_slug: game, win: score > c.score })
  if (!mock && boardEnabled) rpc<void>('answer_challenge', { p_id: c.id, p_player: playerId(), p_score: score }).catch(() => {})
}

// ---------------------------------------------------------------- 发起挑战
/** 返回挑战链接；失败返回 null */
export async function createChallenge(game: string, score: number): Promise<string | null> {
  let id: string | null = null
  try {
    if (mock) {
      id = mockId()
      const all = mockAll()
      all[id] = { game, nick: nickname.value, score, player: playerId() }
      localStorage.setItem(MOCK_KEY, JSON.stringify(all))
    } else if (boardEnabled) {
      await flushScore() // 服务器要求挑战分数 ≤ 榜单最高分，先把分数发上去
      id = await rpc<string | null>('create_challenge', { p_player: playerId(), p_nick: nickname.value, p_game: game, p_score: score })
    }
  } catch { id = null }
  if (!id) return null
  trackEvent('challenge_create', { game_slug: game, reply: !!challengeFor(game) })
  return `${location.origin}${pathOf({ name: 'game', slug: game })}?c=${id}`
}
