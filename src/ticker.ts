// 顶部两行跑马灯：站内游戏 + 站内工具，HTML 结构和内容见 ticker-markup.ts。
//
// 静态页里已经带着跑马灯（构建时 scripts/prerender.ts 写进去，搜索引擎能看到这些站内链接），这里负责：
//   * 每行复制一份列表接在后面，做成无缝循环滚动，按内容长度定时长，速度恒定
//   * 切换语言时换成对应语言的内容
//   * 点游戏直接打开（和首页卡片一样），按住 Ctrl/⌘ 等照常在新标签打开
//   * 打开游戏时暂停滚动
import { watch } from 'vue'
import { lang, t, type Lang, type MsgKey } from './i18n'
import { PLAYABLE } from './data/games'
import { pathOf } from './router'
import { openGame, openSlug } from './store'
import { tickerBar, tickerRows } from './ticker-markup'
import './ticker.css'

/** 滚动速度：像素 / 秒 */
const SPEED = 55
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

const htmlLang = (l: Lang) => (l === 'zh' ? 'zh-CN' : l)
const bar = () => document.getElementById('ticker')

/**
 * 开始滚动：把列表复制几份接在后面，滚过一份的宽度时画面和开头一模一样，看不出接缝。
 * 一行条目少（比如外语版只有 4 个工具）时一份比屏幕窄，要多复制几份，铺满最宽的屏幕后还多出一份
 */
function run(el: HTMLElement) {
  if (reduced) return
  const need = Math.max(screen.width, el.offsetWidth)
  el.querySelectorAll<HTMLElement>('.ticker__track').forEach(track => {
    const list = track.querySelector<HTMLElement>('.ticker__list')
    const w = list?.offsetWidth
    if (!list || !w) return
    const copies = Math.ceil(need / w)
    for (let n = copies; n > 0; n--) {
      const copy = list.cloneNode(true) as HTMLElement
      copy.setAttribute('aria-hidden', 'true')
      copy.querySelectorAll('a').forEach(a => (a.tabIndex = -1))
      track.append(copy)
    }
    // 按整条的百分比滚一份：字体晚加载完、每份变宽变窄也始终对得上
    track.style.setProperty('--ticker-shift', `${(-100 / (copies + 1)).toFixed(5)}%`)
    track.style.setProperty('--ticker-dur', `${Math.max(20, w / SPEED).toFixed(1)}s`)
  })
  el.classList.add('is-running')
}

function render() {
  const rows = tickerRows(PLAYABLE.map(g => g.slug), k => t(k as MsgKey), htmlLang(lang.value), slug => pathOf({ name: 'game', slug }))
  const html = tickerBar(rows, htmlLang(lang.value))
  const old = bar()
  if (!html) return old?.remove()
  if (old) old.outerHTML = html
  else document.getElementById('app')?.insertAdjacentHTML('afterend', html)
  const el = bar()
  if (el) run(el)
}

export function initTicker() {
  const el = bar()
  // 静态页的语言和当前语言对不上（比如按浏览器语言自动切成了英文）或者页面里没有，马上换
  if (!el || el.lang !== htmlLang(lang.value)) render()
  else run(el)
  watch(lang, render)
  // 点游戏：和首页卡片一样直接打开（跑马灯每次换语言都会重画，所以挂在 document 上）
  document.addEventListener('click', e => {
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('#ticker a[data-game]')
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    openGame(a.dataset.game!)
  })
  watch(openSlug, s => document.documentElement.classList.toggle('game-open', !!s), { immediate: true })
}
