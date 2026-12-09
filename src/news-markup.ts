// 顶部两行跑马灯的数据格式和 HTML。构建时（scripts/prerender.ts 写进每个静态页）和浏览器里（src/news.ts）共用，
// 保证搜索引擎看到的和用户看到的一模一样。这个文件不要 import 别的模块：Node 直接运行它。

export interface NewsItem {
  title: string
  url: string
  /** 来源网站名 */
  source: string
  /** 发布时间（ISO，UTC）；只有新闻有，热榜没有 */
  time?: string
  /** 鼠标悬停时显示的说明（热搜词对应的报道标题） */
  desc?: string
}

/** 跑马灯的一行数据。hot：热榜，按热度排好，显示名次；news：新闻，显示来源网站名 */
export interface NewsList {
  kind: 'hot' | 'news'
  /** 这一行用的来源（今日头条、抖音、Google、RSS…） */
  source: string
  items: NewsItem[]
}

export interface NewsFile {
  /** 这份数据生成的时间（ISO） */
  updated: string
  /** 生成时网站代码的提交号（GitHub Actions 用它判断代码变没变） */
  rev: string
  /** 每种语言的几行，从上到下。键是网站的语言代码：zh、zh-TW、en、ja… */
  rows: Record<string, NewsList[]>
}

/** 画出来的一行 */
export interface BarRow {
  label: string
  items: NewsItem[]
  /** 热榜：前面显示名次，不显示来源 */
  ranked?: boolean
}

// 中文热榜直接用平台名当标签；其他热榜和新闻用各语言的通用标签（i18n 的 news.hot / news.label）
const HOT_LABEL: Record<string, string> = { 今日头条: '头条热榜', 抖音: '抖音热榜', 百度热搜: '百度热搜' }

export function barRows(rows: NewsList[], t: (key: 'news.hot' | 'news.label') => string): BarRow[] {
  return rows.map(r => ({
    label: r.kind === 'hot' ? (HOT_LABEL[r.source] ?? t('news.hot')) : t('news.label'),
    items: r.items,
    ranked: r.kind === 'hot',
  }))
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** 只放行 http(s) 链接，挡掉 javascript: 之类 */
export const isSafeUrl = (u: string) => /^https?:\/\/[^\s"<>]+$/i.test(u)

function row(r: BarRow): string {
  const li = r.items
    .filter(i => isSafeUrl(i.url))
    .map((i, n) => {
      const tip = i.desc ? ` title="${esc(i.desc)}"` : ''
      const badge = r.ranked ? `<b class="news__rank">${n + 1}</b>` : `<b>${esc(i.source)}</b>`
      return `<li><a href="${esc(i.url)}" target="_blank" rel="noopener nofollow"${tip}>${badge}${esc(i.title)}</a></li>`
    })
    .join('')
  return (
    `<div class="news__row${r.ranked ? ' news__row--hot' : ''}">` +
    `<span class="news__label">${esc(r.label)}</span>` +
    `<div class="news__viewport"><div class="news__track"><ul class="news__list">${li}</ul></div></div>` +
    `</div>`
  )
}

/** 整个跑马灯（没有条目的行不显示，全空就是空字符串）。lang 是 HTML 语言代码（zh-CN、zh-TW、en…） */
export function newsBar(rows: BarRow[], lang: string, updated: string): string {
  const shown = rows.filter(r => r.items.some(i => isSafeUrl(i.url)))
  if (!shown.length) return ''
  return (
    `<aside id="news" class="news" lang="${esc(lang)}" aria-label="${esc(shown.map(r => r.label).join(' · '))}" data-updated="${esc(updated)}">` +
    shown.map(row).join('') +
    `</aside>`
  )
}
