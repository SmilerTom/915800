// 顶部热点新闻跑马灯。新闻由 scripts/news.ts 每 10 分钟抓一次，HTML 结构见 news-markup.ts。
//
// 静态页里已经带着构建时的新闻（给搜索引擎看，打开页面立刻就有），这里负责：
//   * 复制一份列表接在后面，做成无缝循环滚动，按内容长度定时长，速度恒定
//   * 切换语言时换成对应语言的新闻
//   * 页面一直开着时，每 10 分钟拉一次 /news.json，有新的就换上
//   * 打开游戏时暂停滚动
import { watch } from 'vue'
import { lang, t, type Lang } from './i18n'
import { openSlug } from './store'
import { isSafeUrl, newsBar, type NewsFile } from './news-markup'
import './news.css'

const REFRESH = 10 * 60_000
/** 滚动速度：像素 / 秒 */
const SPEED = 55
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

let data: NewsFile | null = null
let fetchedAt = 0

const htmlLang = (l: Lang) => (l === 'zh' ? 'zh-CN' : l)
const bar = () => document.getElementById('news')

/** 开始滚动：第二份列表接在后面，滚过一份的宽度时画面和开头一模一样，看不出接缝 */
function run(el: HTMLElement) {
  const track = el.querySelector<HTMLElement>('.news__track')
  const list = track?.querySelector<HTMLElement>('.news__list')
  if (!track || !list || reduced) return
  const copy = list.cloneNode(true) as HTMLElement
  copy.setAttribute('aria-hidden', 'true')
  copy.querySelectorAll('a').forEach(a => (a.tabIndex = -1))
  track.append(copy)
  track.style.setProperty('--news-dur', `${Math.max(20, list.offsetWidth / SPEED).toFixed(1)}s`)
  el.classList.add('is-running')
}

const itemsFor = (l: Lang) => (data?.items[l] ?? []).filter(i => isSafeUrl(i.url))

/** 当前显示的和应该显示的是不是同一批（语言 + 链接都一样就不重画，免得滚动从头开始） */
function upToDate(el: HTMLElement | null) {
  const want = itemsFor(lang.value).map(i => i.url).join('\n')
  if (!el) return !want
  const shown = [...el.querySelectorAll('.news__list:not([aria-hidden]) a')].map(a => a.getAttribute('href')).join('\n')
  return el.lang === htmlLang(lang.value) && shown === want
}

function render() {
  const items = itemsFor(lang.value)
  const old = bar()
  if (!items.length) return old?.remove()
  const html = newsBar(items, t('news.label'), htmlLang(lang.value), data!.updated)
  if (old) old.outerHTML = html
  else document.getElementById('app')?.insertAdjacentHTML('afterend', html)
  const el = bar()
  if (el) run(el)
}

async function sync() {
  fetchedAt = Date.now()
  try {
    const res = await fetch('/news.json', { cache: 'no-cache' })
    if (!res.ok) return
    const json = (await res.json()) as NewsFile
    if (!json || typeof json.items !== 'object') return
    data = json
  } catch {
    return
  }
  if (!upToDate(bar())) render()
}

export function initNews() {
  const el = bar()
  if (el) run(el)
  // 静态页的新闻和当前语言对不上（比如按浏览器语言自动切成了英文）或者页面里没有，马上拉一次
  if (!el || el.lang !== htmlLang(lang.value)) sync()
  setInterval(() => document.visibilityState === 'visible' && sync(), REFRESH)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - fetchedAt > REFRESH) sync()
  })
  watch(lang, () => (data ? render() : sync()))
  watch(openSlug, s => document.documentElement.classList.toggle('game-open', !!s), { immediate: true })
}
