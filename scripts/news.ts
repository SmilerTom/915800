// 抓各语言的最新热点新闻，写进 public/news.json —— 网站顶部的新闻跑马灯就用它。
//
//   node scripts/news.ts      （或 npm run news）
//
// GitHub Actions 每 10 分钟跑一次（.github/workflows/deploy.yml）。之后构建时 prerender.ts
// 把新闻写进每个静态页（搜索引擎不运行 JS 也能看到）；浏览器里 src/news.ts 每 10 分钟
// 再拉一次 /news.json，页面一直开着也会换成最新的。
//
// * 每种语言配几个新闻网站公开的 RSS（要闻 / 头条 / 热门榜），只取标题和链接，点了跳到原文
// * 某个源抓不到不影响别的源；一种语言整体不够 10 条时，用线上 news.json 里的旧新闻补上，跑马灯不会空
// * 在 GitHub Actions 里给后面的步骤输出两个值：
//     deploy  要不要构建部署。定时任务里新闻和线上一样、代码也没变时是 false，整个流程直接跳过
//     code    代码变没变（要不要和线上逐页对比、通知搜索引擎）。定时任务只换了新闻时是 false
//
// 需要 Node 22.18+（原生支持 TypeScript）
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { NewsFile, NewsItem } from '../src/news-markup.ts'

const SITE = 'https://915800.xyz'
const OUT = join(import.meta.dirname, '..', 'public', 'news.json')

/** 每种语言显示几条 */
const PER_LANG = 10
/** 比这更旧的不要（源坏了很久时，旧新闻最多留这么久） */
const MAX_AGE = 3 * 86_400_000
const TIMEOUT = 15_000
const UA = 'Mozilla/5.0 (compatible; NewsTicker/1.0; RSS reader)'

interface Source {
  name: string
  url: string
  /** 只要链接匹配的条目 */
  only?: RegExp
}

// 新闻来源。键是网站的语言代码（同 src/i18n），换源、加源只改这里。
// 选源标准：综合要闻 / 头条 / 热门榜、更新勤、RSS 带发布时间、当地读者打得开。
// 简体中文用中新网（国内都能打开）；同一个网站的几个频道 name 写一样，跑马灯上只显示网站名。
const SOURCES: Record<string, Source[]> = {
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

function parseFeed(xml: string, src: Source, now: number): NewsItem[] {
  const out: NewsItem[] = []
  for (const m of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const block = m[2]
    const title = text(field(block, ['title']))
    const url = linkOf(block)
    if (!title || !/^https?:\/\/[^\s"<>]+$/i.test(url)) continue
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

async function fetchFeed(src: Source, now: number): Promise<NewsItem[]> {
  const res = await fetch(src.url, {
    headers: { 'user-agent': UA, accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9, */*;q=0.5' },
    signal: AbortSignal.timeout(TIMEOUT),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const xml = decodeBytes(new Uint8Array(await res.arrayBuffer()), res.headers.get('content-type'))
  const items = parseFeed(xml, src, now)
  if (!items.length) throw new Error('没有解析出条目')
  return items
}

/** 线上正在用的 news.json（带时间戳绕过 CDN 缓存） */
async function fetchLive(now: number): Promise<NewsFile | null> {
  try {
    const res = await fetch(`${SITE}/news.json?t=${now}`, { signal: AbortSignal.timeout(TIMEOUT) })
    if (!res.ok) return null
    const json = (await res.json()) as NewsFile
    return json && typeof json.items === 'object' ? json : null
  } catch {
    return null
  }
}

// ---------------------------------------------------------------- 选出每种语言的 10 条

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
  const cap = Math.ceil(PER_LANG / Math.max(1, new Set(pool.map(feed)).size)) + 1
  const out: NewsItem[] = []
  const count = new Map<string, number>()
  for (const i of pool) {
    if (out.length >= PER_LANG) break
    const c = count.get(feed(i)) ?? 0
    if (c < cap) out.push(i), count.set(feed(i), c + 1)
  }
  // 某个源条目不够时，用别的源补满
  for (const i of pool) {
    if (out.length >= PER_LANG) break
    if (!out.includes(i)) out.push(i)
  }
  return out.sort(newestFirst)
}

// ---------------------------------------------------------------- 主流程

function output(values: Record<string, boolean>) {
  const line = Object.entries(values).map(([k, v]) => `${k}=${v}`).join('\n') + '\n'
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, line)
  console.log(line.trim().replace(/\n/g, '  '))
}

async function main() {
  const now = Date.now()
  const event = process.env.GITHUB_EVENT_NAME ?? 'local'
  const rev = process.env.GITHUB_SHA ?? 'local'
  const langs = Object.keys(SOURCES)

  const [live, results] = await Promise.all([
    fetchLive(now),
    Promise.all(langs.map(l => Promise.all(SOURCES[l].map(s => fetchFeed(s, now).then(
      items => ({ src: s, items, error: '' }),
      (e: Error) => ({ src: s, items: [] as NewsItem[], error: e.name === 'TimeoutError' ? '超时' : e.message }),
    ))))),
  ])
  console.log(`线上 news.json：${live ? `${live.updated}（${live.rev}）` : '没有'}`)

  const file: NewsFile = { updated: new Date(now).toISOString(), rev, items: {} }
  let fresh = 0
  langs.forEach((l, i) => {
    const got = results[i].flatMap(r => r.items)
    let items = pick(got, now)
    const usedLive = items.length < PER_LANG && !!live?.items[l]?.length
    if (usedLive) items = pick([...got, ...live!.items[l]], now)
    fresh += got.length
    file.items[l] = items
    const detail = results[i].map(r => `${r.src.name} ${r.error ? `✗ ${r.error}` : r.items.length}`).join(' · ')
    console.log(`${l.padEnd(5)} ${String(items.length).padStart(2)} 条${usedLive ? '（含线上旧新闻）' : ''}  ${detail}`)
  })

  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, JSON.stringify(file))
  console.log(`写入 ${OUT}`)

  const sameItems = !!live && JSON.stringify(live.items) === JSON.stringify(file.items)
  const code = event !== 'schedule' || live?.rev !== rev
  // 定时任务：新闻没变或者一条都没抓到（网络坏了），代码也没变 → 不用部署
  output({ deploy: code || (!sameItems && fresh > 0), code })
}

main().catch(e => {
  // 抓新闻出任何问题都不能挡住正常部署：输出 deploy=true，构建时没有 news.json 就不显示跑马灯
  console.error('news 出错：', e)
  output({ deploy: process.env.GITHUB_EVENT_NAME !== 'schedule', code: true })
})
