// 长内容（游戏攻略、首页介绍、关于和协议的补充说明）的格式和渲染。
// 构建时（scripts/prerender.ts 写进静态页）和浏览器里（GamePage / HomeView / InfoPage）用同一个 blocksHtml，保证两边一模一样。
// 这个文件不要 import 别的模块：Node 直接运行它。

/** 一张游戏截图：文件在 public/shots/ 里，宽高写上，图片加载时页面不会跳动 */
export interface Shot {
  src: string
  w: number
  h: number
  /** 画面里有什么（给看不到图的人和搜索引擎） */
  alt: string
  /** 图下面的说明 */
  cap: string
}

export interface Block {
  h: string
  /** 段落 */
  p?: string[]
  /** 截图，排在段落后面 */
  img?: Shot[]
  /** 列表 */
  ul?: string[]
  /** 表格：第一行是表头 */
  table?: string[][]
}

export interface Guide {
  blocks: Block[]
  /** 常见问题：[问题, 回答] */
  faq: [string, string][]
}

export interface Content {
  /** 「常见问题」这几个字 */
  faqTitle: string
  /** 攻略末尾的说明：数值从哪来、什么时候核对的 */
  note: string
  /** 首页列表下面的介绍 */
  home: Guide
  /** 关于页、隐私政策页、用户协议页：接在原有文字后面 */
  about: Block[]
  privacy: Block[]
  terms: Block[]
  /** 每个游戏的攻略，键是 slug */
  games: Record<string, Guide>
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
/** 文字里只支持一种标记：[文字](/站内路径/) 或 [文字](https://外站) 变成链接，外站在新标签打开 */
export const inline = (s: string) =>
  esc(s)
    .replace(/\[([^\]]+)\]\((\/[\w/-]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https:\/\/[\w./-]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')

/** 竖屏的截图（飞机大战）缩窄一点，不然比屏幕还高 */
const shotHtml = (s: Shot) =>
  `<figure class="guide__shot${s.h > s.w ? ' guide__shot--tall' : ''}"><img src="${s.src}" width="${s.w}" height="${s.h}" alt="${esc(s.alt)}" loading="lazy" decoding="async"><figcaption>${inline(s.cap)}</figcaption></figure>`

export function blocksHtml(blocks: Block[]): string {
  return blocks
    .map(b => {
      const p = (b.p ?? []).map(x => `<p>${inline(x)}</p>`).join('')
      const img = (b.img ?? []).map(shotHtml).join('')
      const table = b.table
        ? `<div class="guide__scroll"><table><thead><tr>${b.table[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.table
            .slice(1)
            .map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table></div>`
        : ''
      const ul = b.ul ? `<ul>${b.ul.map(x => `<li>${inline(x)}</li>`).join('')}</ul>` : ''
      return `<h2>${esc(b.h)}</h2>${p}${img}${table}${ul}`
    })
    .join('\n')
}

export function guideHtml(g: Guide, faqTitle: string, note = ''): string {
  const faq = g.faq.length
    ? `\n<h2>${esc(faqTitle)}</h2>${g.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${inline(a)}</p>`).join('')}`
    : ''
  return blocksHtml(g.blocks) + faq + (note ? `\n<p class="guide__note">${esc(note)}</p>` : '')
}
