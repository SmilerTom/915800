// 顶部新闻跑马灯的 HTML。构建时（scripts/prerender.ts 写进每个静态页）和浏览器里（src/news.ts）共用，
// 保证搜索引擎看到的和用户看到的一模一样。这个文件不要 import 别的模块：Node 直接运行它。

export interface NewsItem {
  title: string
  url: string
  /** 来源网站名 */
  source: string
  /** 发布时间（ISO，UTC）；RSS 里没有时间就没有这一项 */
  time?: string
}

export interface NewsFile {
  /** 这份新闻生成的时间（ISO） */
  updated: string
  /** 生成时网站代码的提交号（GitHub Actions 用它判断代码变没变） */
  rev: string
  /** 键是网站的语言代码：zh、zh-TW、en、ja… */
  items: Record<string, NewsItem[]>
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** 只放行 http(s) 链接，挡掉 javascript: 之类 */
export const isSafeUrl = (u: string) => /^https?:\/\/[^\s"<>]+$/i.test(u)

/** 整条跑马灯。lang 是 HTML 语言代码（zh-CN、zh-TW、en…） */
export function newsBar(items: NewsItem[], label: string, lang: string, updated: string): string {
  const li = items
    .filter(i => isSafeUrl(i.url))
    .map(i => `<li><a href="${esc(i.url)}" target="_blank" rel="noopener nofollow"><b>${esc(i.source)}</b>${esc(i.title)}</a></li>`)
    .join('')
  return (
    `<aside id="news" class="news" lang="${esc(lang)}" aria-label="${esc(label)}" data-updated="${esc(updated)}">` +
    `<span class="news__label">${esc(label)}</span>` +
    `<div class="news__viewport"><div class="news__track"><ul class="news__list">${li}</ul></div></div>` +
    `</aside>`
  )
}
