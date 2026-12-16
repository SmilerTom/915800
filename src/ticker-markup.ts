// 顶部两行跑马灯：第一行推荐站内游戏（最新的两个标“新”），第二行推荐站内工具。
// 全是站内链接：留住访客，也让搜索引擎从每个页面都能找到这些游戏和工具页。
// 构建时（scripts/prerender.ts 写进每个静态页）和浏览器里（src/ticker.ts）共用，保证两边一模一样。
// 这个文件不要 import 别的模块：Node 直接运行它。

export interface TickerItem {
  title: string
  url: string
  /** 鼠标悬停时显示的说明 */
  tip?: string
  /** 标题前的小标签（“新”） */
  badge?: string
  /** 游戏的 slug：浏览器里点击时直接打开游戏 */
  game?: string
}

export interface TickerRow {
  label: string
  items: TickerItem[]
}

/** 跑马灯用到的文字（各语言词典里的键） */
export type TickerKey = 'ticker.games' | 'ticker.tools' | 'ticker.new' | 'ticker.christmas'

/** 标“新”的游戏个数（列表顺序 = 新到旧） */
const NEW_COUNT = 2

/** 独立工具页（public/ 下，不走 Vue 路由），名字和说明用词典里的 footer.<key> / footer.<key>.desc */
const TOOLS = ['pindou', 'wheel', 'blindbox', 'fortune']

/**
 * 只有中文页面的工具，只在中文版里推荐，排在工具行最前面：
 * 季节专题（年会抽奖，见 scripts/wheel-pages.ts；过了季节挪到后面或去掉）+ 图片工具的单项功能页（见 scripts/photo-pages.ts）
 */
const ZH_ONLY: Record<string, [string, string][]> = {
  'zh-CN': [
    ['/wheel/annual-party/', '年会抽奖转盘'],
    ['/photo/id-copy-a4/', '身份证复印件 A4 排版'],
    ['/photo/id-photo-background/', '证件照换底色'],
    ['/photo/cutout/', 'AI 抠图'],
    ['/photo/watermark/', '图片加水印'],
  ],
  'zh-TW': [
    ['/wheel/annual-party/', '尾牙抽獎轉盤'],
    ['/photo/id-copy-a4/', '身分證影本 A4 排版'],
    ['/photo/id-photo-background/', '證件照換底色'],
    ['/photo/cutout/', 'AI 去背'],
    ['/photo/watermark/', '圖片加浮水印'],
  ],
}

/**
 * 跑马灯的两行。
 * games：可以玩的游戏 slug，新到旧；t：当前语言的词典；lang：HTML 语言代码（zh-CN、zh-TW、en…）；
 * gamePath：游戏页的网址（带语言前缀）
 */
export function tickerRows(games: string[], t: (key: string) => string, lang: string, gamePath: (slug: string) => string): TickerRow[] {
  const gameItems = games.map((slug, i) => ({
    title: t(`game.${slug}.title`),
    url: gamePath(slug),
    tip: t(`game.${slug}.desc`),
    badge: i < NEW_COUNT ? t('ticker.new') : undefined,
    game: slug,
  }))
  const zhOnly = (ZH_ONLY[lang] ?? []).map(([url, title]) => ({ title, url }))
  // 季节专题：圣诞礼物盒每种语言都有（/christmas/、/christmas/en/…，见 scripts/christmas-pages.ts），过了圣诞去掉
  const christmas = { title: t('ticker.christmas'), url: lang === 'zh-CN' ? '/christmas/' : `/christmas/${lang.toLowerCase()}/` }
  const tools = TOOLS.map(k => ({ title: t(`footer.${k}`), url: `/${k}/`, tip: t(`footer.${k}.desc`) }))
  return [
    { label: t('ticker.games'), items: gameItems },
    { label: t('ticker.tools'), items: [christmas, ...zhOnly, ...tools] },
  ]
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function row(r: TickerRow): string {
  const li = r.items
    .map(i => {
      const tip = i.tip ? ` title="${esc(i.tip)}"` : ''
      const game = i.game ? ` data-game="${esc(i.game)}"` : ''
      const badge = i.badge ? `<b class="ticker__new">${esc(i.badge)}</b>` : ''
      return `<li><a href="${esc(i.url)}"${game}${tip}>${badge}${esc(i.title)}</a></li>`
    })
    .join('')
  return (
    `<div class="ticker__row">` +
    `<span class="ticker__label">${esc(r.label)}</span>` +
    `<div class="ticker__viewport"><div class="ticker__track"><ul class="ticker__list">${li}</ul></div></div>` +
    `</div>`
  )
}

/** 整个跑马灯（没有条目的行不显示，全空就是空字符串）。lang 是 HTML 语言代码 */
export function tickerBar(rows: TickerRow[], lang: string): string {
  const shown = rows.filter(r => r.items.length)
  if (!shown.length) return ''
  return (
    `<nav id="ticker" class="ticker" lang="${esc(lang)}" aria-label="${esc(shown.map(r => r.label).join(' · '))}">` +
    shown.map(row).join('') +
    `</nav>`
  )
}
