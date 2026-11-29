// Google Analytics 4
// 衡量 ID 在 GA 后台：管理 → 数据流 → 网站 → 衡量 ID（G- 开头）
export const GA_ID = 'G-XTCBDDB6Z9'

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: Gtag }
}

/** 本地开发不统计，避免脏数据 */
const enabled = () => !!GA_ID && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)

export function initAnalytics() {
  if (!enabled()) return
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(s)
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag 要求传 arguments 对象本身
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  // 单页应用：页面切换由 trackPage 手动上报
  window.gtag('config', GA_ID, { send_page_view: false })
  trackPage()
}

/** 上报当前页面（首页 / 关于 / 隐私 / 协议） */
export function trackPage() {
  if (!enabled() || !window.gtag) return
  window.gtag('event', 'page_view', {
    page_location: location.href,
    page_path: location.pathname + location.hash,
    page_title: document.title,
  })
}

/** 打开某款游戏 */
export function trackGame(slug: string, title: string) {
  if (!enabled() || !window.gtag) return
  window.gtag('event', 'game_open', { game_slug: slug, game_title: title })
}

/** 通用事件（挑战链接等） */
export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (!enabled() || !window.gtag) return
  window.gtag('event', name, params)
}
