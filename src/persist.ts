// 本地数据“双保险”：localStorage + 一年期 Cookie 各存一份。
// 有些手机浏览器（微信/QQ/抖音内置浏览器、无痕模式、部分省电清理）会清掉 localStorage，
// 这时从 Cookie 恢复，玩家编号、昵称、功德数等就不会丢。
// 必须在 main.ts 里第一个 import，保证其他模块读 localStorage 之前已经恢复好。

/** 需要备份的键：排行榜身份 + 各游戏的计数 + 语言 + 圣诞特效开关 */
export const KEEP = [
  'lb:player', 'lb:nick', 'lb:seen', 'lang', 'xmas',
  'wooden-fish:merit', 'bubble-wrap:total', 'slime:eaten', 'jelly-match:best', 'football-bounce:best', 'greedy-dragon:best',
  'sichuan-mahjong:best', 'texas-holdem:best',
  'ap:best', 'bf:best', 'pw:best', 'pd:wins', 'city-lord:best', 'port-strike:best', 'moto-brawl:best', 'di:best', 'se:best', 'ds:best',
] as const

const COOKIE = 'p915'
const MAX_AGE = 60 * 60 * 24 * 400 // 浏览器允许的最长：400 天

function readCookie(): Record<string, string> {
  const raw = document.cookie.split('; ').find(c => c.startsWith(COOKIE + '='))
  if (!raw) return {}
  try { return JSON.parse(decodeURIComponent(raw.slice(COOKIE.length + 1))) } catch { return {} }
}

function writeCookie(data: Record<string, string>) {
  const v = encodeURIComponent(JSON.stringify(data))
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${COOKIE}=${v}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`
}

function safeGet(k: string) { try { return localStorage.getItem(k) } catch { return null } }
function safeSet(k: string, v: string) { try { localStorage.setItem(k, v) } catch { /* 隐私模式等 */ } }

/** 启动时：localStorage 里缺的从 Cookie 补；数字类取两边较大的 */
function restore() {
  const saved = readCookie()
  for (const k of KEEP) {
    const local = safeGet(k)
    const backup = saved[k]
    if (backup == null) continue
    if (local == null) safeSet(k, backup)
    else if (/^\d+$/.test(local) && /^\d+$/.test(backup) && Number(backup) > Number(local)) safeSet(k, backup)
  }
}

/** 把当前 localStorage 合并进 Cookie 备份：本地没有的键保留备份里的旧值，数字取较大的 */
export function backup() {
  const data = readCookie()
  for (const k of KEEP) {
    const v = safeGet(k)
    if (v == null) continue
    const old = data[k]
    data[k] = /^\d+$/.test(v) && old != null && /^\d+$/.test(old) && Number(old) > Number(v) ? old : v
  }
  writeCookie(data)
}

restore()
backup()

// 之后：每 15 秒、切到后台、离开页面时各备份一次
setInterval(backup, 15_000)
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && backup())
window.addEventListener('pagehide', backup)

// 请求浏览器把本站数据标记为“持久”，降低被自动清理的概率（不支持就算了）
navigator.storage?.persist?.().catch(() => {})
