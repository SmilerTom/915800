// 极简路由：真实网址，方便搜索引擎收录
//   /                     首页（简体中文）
//   /games/bubble-wrap/   游戏页
//   /about/ /privacy/ /terms/
//   /en/...  /ja/...      其他语言加前缀
import { ref, watch } from 'vue'
import { lang, LANG_SLUG, langFromPath, isBot, setLang, type Lang } from './i18n'

export type InfoName = 'about' | 'privacy' | 'terms'
export type Route = { name: 'home' } | { name: 'game'; slug: string } | { name: 'info'; page: InfoName }

export function parsePath(path: string): Route {
  const parts = path.split('/').filter(Boolean)
  if (langFromPath(path)) parts.shift()
  if (parts[0] === 'games' && parts[1]) return { name: 'game', slug: parts[1] }
  if (parts[0] === 'about' || parts[0] === 'privacy' || parts[0] === 'terms') return { name: 'info', page: parts[0] }
  return { name: 'home' }
}

export function pathOf(r: Route, l: Lang = lang.value): string {
  const prefix = LANG_SLUG[l] ? `/${LANG_SLUG[l]}` : ''
  if (r.name === 'game') return `${prefix}/games/${r.slug}/`
  if (r.name === 'info') return `${prefix}/${r.page}/`
  return `${prefix}/`
}

// 兼容旧的 #/about 这种地址
const legacy = location.hash.match(/^#\/(about|privacy|terms)$/)
export const route = ref<Route>(legacy ? { name: 'info', page: legacy[1] as InfoName } : parsePath(location.pathname))

// 地址栏和当前语言/页面对齐（爬虫不改地址）
if (!isBot) {
  const want = pathOf(route.value)
  if (location.pathname !== want || legacy) history.replaceState(history.state, '', want + location.search)
}

/** 站内跳转；inApp 标记表示可以用浏览器“后退”回到上一页 */
export function navigate(r: Route, opts: { replace?: boolean } = {}) {
  const url = pathOf(r)
  route.value = r
  if (opts.replace) history.replaceState({ inApp: true }, '', url)
  else if (location.pathname !== url) history.pushState({ inApp: true }, '', url)
  if (r.name !== 'game') window.scrollTo({ top: 0 })
}

/** 链接点击：普通点击走站内跳转，按住 Ctrl/⌘ 等新标签打开照常 */
export function onLink(e: MouseEvent, r: Route) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  navigate(r)
}

window.addEventListener('popstate', () => {
  const l = langFromPath(location.pathname)
  if (l && l !== lang.value) setLang(l)
  route.value = parsePath(location.pathname)
})

// 切换语言：同一个页面换成对应语言的网址
watch(lang, l => {
  const url = pathOf(route.value, l)
  if (location.pathname !== url) history.replaceState(history.state, '', url)
})
