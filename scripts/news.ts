// 抓网站顶部两行跑马灯的内容，写进 public/news.json。每种语言两行，每行 10 条：
//   简体中文  第一行今日头条热榜，第二行抖音热榜
//   其他语言  第一行当地热搜（Google 趋势），第二行当地媒体要闻（RSS）
// 每行配几个来源按顺序试，第一个抓到的就用（比如头条抓不到换百度热搜）；全都抓不到就沿用线上那一行，跑马灯不会空。
//
//   node scripts/news.ts      （或 npm run news）
//
// .github/workflows/news-timer.yml 每 10 分钟启动一次部署流程（deploy.yml）。之后构建时 prerender.ts
// 把内容写进每个静态页（搜索引擎不运行 JS 也能看到）；浏览器里 src/news.ts 每 10 分钟
// 再拉一次 /news.json，页面一直开着也会换成最新的。
//
// 只取标题和链接，点了跳到原网站。在 GitHub Actions 里给后面的步骤输出两个值：
//   deploy  要不要构建部署。定时更新时内容和线上一样、代码也没变是 false，整个流程直接跳过
//   code    代码变没变（要不要和线上逐页对比、通知搜索引擎）。定时更新只换了新闻时是 false
// “定时更新”指 news-timer.yml 启动的运行（workflow_dispatch，news: true），或者直接由定时任务（schedule）触发的运行
//
// 需要 Node 22.18+（原生支持 TypeScript）
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { NewsFile, NewsItem, NewsList } from '../src/news-markup.ts'

const SITE = 'https://915800.xyz'
const OUT = join(import.meta.dirname, '..', 'public', 'news.json')

/** 每行显示几条 */
const PER_ROW = 10
/** 比这更旧的新闻不要（源坏了很久时，旧新闻最多留这么久） */
const MAX_AGE = 3 * 86_400_000
const TIMEOUT = 15_000
const UA = 'Mozilla/5.0 (compatible; NewsTicker/1.0; RSS reader)'

// ---------------------------------------------------------------- 来源

interface Feed {
  name: string
  url: string
  /** 只要链接匹配的条目 */
  only?: RegExp
}

// 要闻 RSS（其他语言的第二行；简体中文只在头条、抖音、百度都抓不到时才用）。
// 选源标准：综合要闻 / 头条、更新勤、RSS 带发布时间、当地读者打得开。
// 同一个网站的几个频道 name 写一样，跑马灯上只显示网站名。
const FEEDS: Record<string, Feed[]> = {
  zh: [
    { name: '中新网', url: 'https://www.chinanews.com.cn/rss/importnews.xml' }, // 要闻
    { name: '中新网', url: 'https://www.chinanews.com.cn/rss/world.xml' }, // 国际
    { name: '中新网', url: 'https://www.chinanews.com.cn/rss/society.xml' }, // 社会
  ],
  'zh-TW': [
    { name: '中央社', url: 'https://feeds.feedburner.com/rsscna/politics' },
    { name: '自由時報', url: 'https://news.ltn.com.tw/rss/all.xml' },
    { name: '公視新聞', url: 'https://news.pts.org.tw/xml/newsfeed.xml' },
  ],
  en: [
    { name: 'BBC', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
    { name: 'Sky News', url: 'https://feeds.skynews.com/feeds/rss/home.xml' },
    { name: 'NPR', url: 'https://feeds.npr.org/1001/rss.xml' },
  ],
  ja: [
    { name: 'Yahoo!ニュース', url: 'https://news.yahoo.co.jp/rss/topics/top-picks.xml' },
    { name: 'NHK', url: 'https://www.nhk.or.jp/rss/news/cat0.xml' },
    { name: '時事通信', url: 'https://www.jiji.com/rss/ranking.rdf' }, // アクセスランキング
  ],
  ko: [
    { name: '연합뉴스', url: 'https://www.yna.co.kr/rss/news.xml' },
    { name: '경향신문', url: 'https://www.khan.co.kr/rss/rssdata/total_news.xml' },
  ],
  es: [
    { name: 'El País', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada' },
    { name: 'BBC Mundo', url: 'https://feeds.bbci.co.uk/mundo/rss.xml' },
    { name: 'Europa Press', url: 'https://www.europapress.es/rss/rss.aspx' },
  ],
  pt: [
    { name: 'g1', url: 'https://g1.globo.com/rss/g1/' },
    { name: 'Folha', url: 'https://feeds.folha.uol.com.br/emcimadahora/rss091.xml' },
    { name: 'BBC Brasil', url: 'https://feeds.bbci.co.uk/portuguese/rss.xml' },
  ],
  fr: [
    { name: 'France 24', url: 'https://www.france24.com/fr/rss' },
    { name: 'franceinfo', url: 'https://www.francetvinfo.fr/titres.rss' },
    { name: 'Le Monde', url: 'https://www.lemonde.fr/rss/une.xml' },
  ],
  de: [
    { name: 'tagesschau', url: 'https://www.tagesschau.de/xml/rss2/' },
    { name: 'SPIEGEL', url: 'https://www.spiegel.de/schlagzeilen/index.rss' },
    { name: 'ZEIT', url: 'https://newsfeed.zeit.de/index' },
  ],
  ru: [
    { name: 'Интерфакс', url: 'https://www.interfax.ru/rss.asp' },
    { name: 'ТАСС', url: 'https://tass.ru/rss/v2.xml' },
    { name: 'Lenta.ru', url: 'https://lenta.ru/rss' },
  ],
}

/** 一个来源：kind=hot 是热榜（按热度排，显示名次），news 是新闻（按时间排，显示网站名） */
interface Provider {
  kind: NewsList['kind']
  name: string
  get: (lang: string, live: NewsItem[]) => Promise<NewsItem[]>
}

const toutiao: Provider = { kind: 'hot', name: '今日头条', get: () => toutiaoHot() }
const douyin: Provider = { kind: 'hot', name: '抖音', get: () => douyinHot() }
const baidu: Provider = { kind: 'hot', name: '百度热搜', get: () => baiduHot() }
const trends = (geo: string): Provider => ({ kind: 'hot', name: 'Google', get: () => googleTrends(geo) })
const rss: Provider = { kind: 'news', name: 'RSS', get: (lang, live) => rssNews(lang, live) }

// 每种语言的两行，每行按顺序试，第一个抓到的就用；同一种语言里一个来源只用一次（免得两行一模一样）。
// 换源、调顺序只改这里。
const ROWS: Record<string, Provider[][]> = {
  zh: [
    [toutiao, baidu, rss],
    [douyin, baidu, rss],
  ],
  'zh-TW': [[trends('TW')], [rss]],
  en: [[trends('US')], [rss]],
  ja: [[trends('JP')], [rss]],
  ko: [[trends('KR')], [rss]],
  es: [[trends('ES')], [rss]],
  pt: [[trends('BR')], [rss]],
  fr: [[trends('FR')], [rss]],
  de: [[trends('DE')], [rss]],
  ru: [[trends('RU')], [rss]],
}

// ---------------------------------------------------------------- 解析 RSS / Atom

// XML 只认 5 个命名实体，但不少源把 HTML 转义过的标题塞在 CDATA 里，常见的 HTML 实体也要认
const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  hellip: '…', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', sbquo: '‚', ldquo: '“', rdquo: '”', bdquo: '„',
  bull: '•', trade: '™', euro: '€', OElig: 'Œ', oelig: 'œ', Scaron: 'Š', scaron: 'š', Yuml: 'Ÿ', prime: '′',
  ensp: ' ', emsp: ' ', thinsp: ' ', zwnj: '', zwj: '', lrm: '', rlm: '',
}
// Latin-1（&nbsp; 到 &yuml;，码位 160–255，按顺序）
'nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml'
  .split(' ')
  .forEach((name, i) => (ENTITIES[name] = String.fromCharCode(160 + i)))

const ENTITY = /&(#\d+|#x[\da-f]+|[a-z][a-z\d]*);/gi
function decode(s: string): string {
  // 有的源会转义两遍（&amp;#8217;），最多解两层
  for (let i = 0; i < 2 && ENTITY.test(s); i++) {
    ENTITY.lastIndex = 0
    s = s.replace(ENTITY, (m, e: string) => {
      if (e[0] !== '#') return ENTITIES[e] ?? m
      const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m
    })
  }
  ENTITY.lastIndex = 0
  return s
}

const TAG = /<\/?[a-z][^>]*>/gi
/** 标签里的纯文本：去掉 CDATA 外壳和 HTML 标签，解实体，合并空白 */
function text(raw: string): string {
  const s = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(TAG, ' ')
  return decode(s).replace(TAG, ' ').replace(/\s+/g, ' ').trim()
}

/** 第一个同名标签里的内容 */
function field(block: string, names: string[]): string {
  for (const n of names) {
    const m = block.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'))
    if (m) return m[1]
  }
  return ''
}

function linkOf(block: string): string {
  // RSS：<link>网址</link>
  const t = text(field(block, ['link']))
  if (/^https?:\/\//i.test(t)) return t
  // Atom：<link rel="alternate" href="网址"/>
  for (const m of block.matchAll(/<link\b([^>]*)>/gi)) {
    const rel = m[1].match(/\brel\s*=\s*["']([^"']*)["']/i)?.[1]
    const href = m[1].match(/\bhref\s*=\s*["']([^"']*)["']/i)?.[1]
    if (href && (!rel || rel === 'alternate')) return decode(href).trim()
  }
  // 实在没有，guid 是网址也行
  const g = text(field(block, ['guid', 'id']))
  return /^https?:\/\//i.test(g) ? g : ''
}

const cut = (s: string, n = 100) => ([...s].length > n ? [...s].slice(0, n - 1).join('').trimEnd() + '…' : s)
const isUrl = (u: string) => /^https?:\/\/[^\s"<>]+$/i.test(u)

function parseFeed(xml: string, src: Feed, now: number): NewsItem[] {
  const out: NewsItem[] = []
  for (const m of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const block = m[2]
    const title = text(field(block, ['title']))
    const url = linkOf(block)
    if (!title || !isUrl(url)) continue
    if (src.only && !src.only.test(url)) continue
    const ts = Date.parse(text(field(block, ['pubDate', 'dc:date', 'published', 'updated'])))
    const item: NewsItem = { title: cut(title), url, source: src.name }
    // 时间对不上的（时区写错、定时发布）当成没有时间，排在后面，别一直霸占第一条
    if (!isNaN(ts) && ts < now + 3_600_000) item.time = new Date(ts).toISOString()
    feedOf.set(item, src.url)
    out.push(item)
  }
  return out
}

/** 按响应头或 XML 声明里的编码解码（多数是 UTF-8，也有 GBK、Big5、ISO-8859-1 的） */
function decodeBytes(buf: Uint8Array, contentType: string | null): string {
  const head = new TextDecoder('latin1').decode(buf.subarray(0, 300))
  const charset =
    contentType?.match(/charset=["']?([\w-]+)/i)?.[1] ?? head.match(/<\?xml[^>]*encoding=["']([\w-]+)["']/i)?.[1] ?? 'utf-8'
  try {
    return new TextDecoder(charset).decode(buf)
  } catch {
    return new TextDecoder('utf-8').decode(buf)
  }
}

async function get(url: string): Promise<Response> {
  const res = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, application/json;q=0.9, */*;q=0.5' },
    signal: AbortSignal.timeout(TIMEOUT),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res
}

async function fetchFeed(src: Feed, now: number): Promise<NewsItem[]> {
  const res = await get(src.url)
  const items = parseFeed(decodeBytes(new Uint8Array(await res.arrayBuffer()), res.headers.get('content-type')), src, now)
  if (!items.length) throw new Error('没有解析出条目')
  return items
}

// ---------------------------------------------------------------- 热榜

/** 今日头条热榜（不含置顶那条，置顶在 fixed_top_data 里）。ClusterId 超出 JS 整数精度，用字符串版 */
async function toutiaoHot(): Promise<NewsItem[]> {
  const json = await (await get('https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc')).json()
  const list: { Title?: string; ClusterIdStr?: string; Url?: string }[] = json?.data ?? []
  return list.flatMap(i => {
    const id = i.ClusterIdStr ?? i.Url?.match(/\/trending\/(\d+)/)?.[1]
    const title = i.Title?.trim()
    return title && id ? [{ title: cut(title, 40), url: `https://www.toutiao.com/trending/${id}/`, source: '今日头条' }] : []
  })
}

/** 抖音热榜（抖音网页“热榜”用的公开接口），链接到抖音里搜这个词 */
async function douyinHot(): Promise<NewsItem[]> {
  const json = await (await get('https://www.iesdouyin.com/web/api/v2/hotsearch/billboard/word/')).json()
  const list: { word?: string }[] = json?.word_list ?? []
  return list.flatMap(i => {
    const word = i.word?.trim()
    return word ? [{ title: cut(word, 40), url: `https://www.douyin.com/search/${encodeURIComponent(word)}`, source: '抖音' }] : []
  })
}

/** 百度热搜实时榜（去掉置顶那条，只要真正在涨的） */
async function baiduHot(): Promise<NewsItem[]> {
  const json = await (await get('https://top.baidu.com/api/board?platform=wise&tab=realtime')).json()
  const card = json?.data?.cards?.[0]?.content ?? []
  const list: { word?: string; isTop?: boolean }[] = card[0]?.content ?? card
  return list.flatMap(i => {
    const word = i.word?.trim()
    return word && !i.isTop ? [{ title: cut(word, 40), url: `https://www.baidu.com/s?wd=${encodeURIComponent(word)}`, source: '百度热搜' }] : []
  })
}

/** “2000+” “5万+” “1.5K+” → 数字，用来把搜索量大的排前面 */
function traffic(s: string): number {
  const m = s.replace(/,/g, '').match(/([\d.]+)\s*([KkMm万]?)/)
  if (!m) return 0
  return parseFloat(m[1]) * ({ k: 1e3, m: 1e6, 万: 1e4 }[m[2].toLowerCase()] ?? 1)
}

/** Google 趋势：当地最近的热门搜索词，按搜索量排；链接直接到第一篇相关报道（原网站），报道标题放进悬停提示 */
async function googleTrends(geo: string): Promise<NewsItem[]> {
  const res = await get(`https://trends.google.com/trending/rss?geo=${geo}`)
  const xml = decodeBytes(new Uint8Array(await res.arrayBuffer()), res.headers.get('content-type'))
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)]
    .map(m => {
      const b = m[1]
      const term = text(field(b, ['title']))
      const news = text(field(b, ['ht:news_item_url']))
      const item: NewsItem = {
        title: cut(term, 40),
        url: isUrl(news) ? news : `https://www.google.com/search?q=${encodeURIComponent(term)}`,
        source: 'Google',
      }
      const desc = text(field(b, ['ht:news_item_title']))
      if (desc) item.desc = cut(desc, 120)
      return { item, n: traffic(text(field(b, ['ht:approx_traffic']))) }
    })
    .filter(x => x.item.title)
    .sort((a, b) => b.n - a.n)
    .map(x => x.item)
}

// ---------------------------------------------------------------- 要闻 RSS

/** 每条新闻来自哪个 RSS（同一网站的几个频道各算各的配额） */
const feedOf = new WeakMap<NewsItem, string>()
const newestFirst = (a: NewsItem, b: NewsItem) => (b.time ?? '').localeCompare(a.time ?? '')

/** 去重、去掉太旧的、按时间排；每个 RSS 最多占几条，免得一个更新特别勤的源把别的挤掉 */
function pick(items: NewsItem[], now: number): NewsItem[] {
  const seen = new Set<string>()
  const pool = items
    .filter(i => !i.time || now - Date.parse(i.time) < MAX_AGE)
    .sort(newestFirst)
    .filter(i => {
      const keys = [i.url, i.title.toLowerCase().replace(/\s+/g, '')]
      if (keys.some(k => seen.has(k))) return false
      keys.forEach(k => seen.add(k))
      return true
    })
  const feed = (i: NewsItem) => feedOf.get(i) ?? i.source
  const cap = Math.ceil(PER_ROW / Math.max(1, new Set(pool.map(feed)).size)) + 1
  const out: NewsItem[] = []
  const count = new Map<string, number>()
  for (const i of pool) {
    if (out.length >= PER_ROW) break
    const c = count.get(feed(i)) ?? 0
    if (c < cap) out.push(i), count.set(feed(i), c + 1)
  }
  // 某个源条目不够时，用别的源补满
  for (const i of pool) {
    if (out.length >= PER_ROW) break
    if (!out.includes(i)) out.push(i)
  }
  return out.sort(newestFirst)
}

/** 一种语言的几个要闻 RSS 合在一起选 10 条；不够 10 条时拿线上那一行的旧新闻补 */
async function rssNews(lang: string, live: NewsItem[]): Promise<NewsItem[]> {
  const now = Date.now()
  const results = await Promise.all(
    (FEEDS[lang] ?? []).map(f => fetchFeed(f, now).then(items => ({ f, items, err: '' }), (e: Error) => ({ f, items: [] as NewsItem[], err: why(e) }))),
  )
  const failed = results.filter(r => r.err).map(r => `${r.f.name} ✗ ${r.err}`)
  if (failed.length) console.log(`      ${lang} 要闻源：${failed.join(' · ')}`)
  const got = results.flatMap(r => r.items)
  const items = pick(got, now)
  return items.length < PER_ROW && got.length ? pick([...got, ...live], now) : items
}

// ---------------------------------------------------------------- 主流程

/** 这次是定时更新新闻（不是推代码、也不是手动部署） */
const timed = process.env.GITHUB_EVENT_NAME === 'schedule' || process.env.NEWS_TIMER === 'true'

const why = (e: unknown) => ((e as Error).name === 'TimeoutError' ? '超时' : (e as Error).message)

/** 线上正在用的 news.json（带时间戳绕过 CDN 缓存） */
async function fetchLive(now: number): Promise<NewsFile | null> {
  try {
    const res = await fetch(`${SITE}/news.json?t=${now}`, { signal: AbortSignal.timeout(TIMEOUT) })
    if (!res.ok) return null
    const json = (await res.json()) as NewsFile
    return json && typeof json === 'object' ? json : null
  } catch {
    return null
  }
}

/** 一种语言的几行：每行按顺序试来源，都不行就沿用线上同一位置、同一类的那一行 */
async function buildRows(lang: string, liveRows: NewsList[]): Promise<{ rows: NewsList[]; fresh: number; log: string[] }> {
  const used = new Set<string>()
  const rows: NewsList[] = []
  const log: string[] = []
  let fresh = 0
  for (const [i, providers] of ROWS[lang].entries()) {
    const tried: string[] = []
    let row: NewsList | null = null
    for (const p of providers) {
      if (used.has(p.name)) continue
      const old = liveRows[i]?.kind === p.kind ? liveRows[i].items : []
      try {
        const items = (await p.get(lang, old)).slice(0, PER_ROW)
        if (items.length) {
          row = { kind: p.kind, source: p.name, items }
          used.add(p.name)
          fresh += items.length
          tried.push(`${p.name} ${items.length}`)
          break
        }
        tried.push(`${p.name} ✗ 空`)
      } catch (e) {
        tried.push(`${p.name} ✗ ${why(e)}`)
      }
    }
    if (!row && liveRows[i]?.items.length) {
      row = liveRows[i]
      tried.push('沿用线上')
    }
    if (row) rows.push(row)
    log.push(`第${i + 1}行 ${row ? `${row.items.length} 条` : '没有'}：${tried.join(' → ')}`)
  }
  return { rows, fresh, log }
}

function output(values: Record<string, boolean>) {
  const line = Object.entries(values).map(([k, v]) => `${k}=${v}`).join('\n') + '\n'
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, line)
  console.log(line.trim().replace(/\n/g, '  '))
}

async function main() {
  const now = Date.now()
  const rev = process.env.GITHUB_SHA ?? 'local'
  const langs = Object.keys(ROWS)

  const live = await fetchLive(now)
  console.log(`线上 news.json：${live ? `${live.updated}（${live.rev}）` : '没有'}`)
  const built = await Promise.all(langs.map(l => buildRows(l, live?.rows?.[l] ?? [])))

  const file: NewsFile = { updated: new Date(now).toISOString(), rev, rows: {} }
  let fresh = 0
  langs.forEach((l, i) => {
    file.rows[l] = built[i].rows
    fresh += built[i].fresh
    built[i].log.forEach((s, j) => console.log(`${(j ? '' : l).padEnd(6)}${s}`))
  })

  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, JSON.stringify(file))
  console.log(`写入 ${OUT}`)

  const same = !!live && JSON.stringify(live.rows) === JSON.stringify(file.rows)
  const code = !timed || live?.rev !== rev
  // 定时更新：内容没变或者一条都没抓到（网络坏了），代码也没变 → 不用部署
  output({ deploy: code || (!same && fresh > 0), code })
}

main().catch(e => {
  // 抓取出任何问题都不能挡住正常部署：输出 deploy=true，构建时没有 news.json 就不显示跑马灯
  console.error('news 出错：', e)
  output({ deploy: !timed, code: true })
})
