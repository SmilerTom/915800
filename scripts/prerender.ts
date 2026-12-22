// 构建后执行：给每个语言 × 每个页面生成一份带完整文字的静态 HTML，
// 再生成 sitemap.xml / robots.txt / 404.html。
// 这样搜索引擎不运行 JS 也能看到标题、介绍和玩法；用户打开后 Vue 会接管页面。
//
// 用法：node scripts/prerender.ts（需要 Node 22.18+，原生支持 TypeScript）
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import zh from '../src/i18n/locales/zh.ts'
import zhTW from '../src/i18n/locales/zh-TW.ts'
import en from '../src/i18n/locales/en.ts'
import ja from '../src/i18n/locales/ja.ts'
import ko from '../src/i18n/locales/ko.ts'
import es from '../src/i18n/locales/es.ts'
import pt from '../src/i18n/locales/pt.ts'
import fr from '../src/i18n/locales/fr.ts'
import de from '../src/i18n/locales/de.ts'
import ru from '../src/i18n/locales/ru.ts'
import zhContent from '../src/content/zh.ts'
import zhTWContent from '../src/content/zh-TW.ts'
import enContent from '../src/content/en.ts'
import { blocksHtml, guideHtml, type Content } from '../src/content/types.ts'
import { tickerBar, tickerRows } from '../src/ticker-markup.ts'
import { normalize } from './page-normalize.ts'
import { buildPhotoPages } from './photo-pages.ts'
import { buildWheelPages } from './wheel-pages.ts'
import { buildChristmasPages } from './christmas-pages.ts'
import { buildArticlePages } from './article-pages.ts'
import { addPolicyLinks } from './policy-links.ts'

const SITE = 'https://915800.xyz'
const DIST = join(import.meta.dirname, '..', 'dist')
const OG_IMAGE = `${SITE}/og.png`

type Msg = typeof zh
type Key = keyof Msg
interface Lang { code: string; slug: string; hreflang: string; ogLocale: string; dict: Msg }
const LANGS: Lang[] = [
  { code: 'zh-CN', slug: '', hreflang: 'zh-Hans', ogLocale: 'zh_CN', dict: zh },
  { code: 'zh-TW', slug: 'zh-tw', hreflang: 'zh-Hant', ogLocale: 'zh_TW', dict: zhTW },
  { code: 'en', slug: 'en', hreflang: 'en', ogLocale: 'en_US', dict: en },
  { code: 'ja', slug: 'ja', hreflang: 'ja', ogLocale: 'ja_JP', dict: ja },
  { code: 'ko', slug: 'ko', hreflang: 'ko', ogLocale: 'ko_KR', dict: ko },
  { code: 'es', slug: 'es', hreflang: 'es', ogLocale: 'es_ES', dict: es },
  { code: 'pt', slug: 'pt', hreflang: 'pt', ogLocale: 'pt_BR', dict: pt },
  { code: 'fr', slug: 'fr', hreflang: 'fr', ogLocale: 'fr_FR', dict: fr },
  { code: 'de', slug: 'de', hreflang: 'de', ogLocale: 'de_DE', dict: de },
  { code: 'ru', slug: 'ru', hreflang: 'ru', ogLocale: 'ru_RU', dict: ru },
]

// 长内容（攻略、首页介绍、关于和协议的补充），键是语言的 slug；其他语言还没有（同 src/content/index.ts）
const CONTENT: Record<string, Content | undefined> = { '': zhContent, 'zh-tw': zhTWContent, en: enContent }
/** 还没有长内容的语言，正文太短，先不让谷歌收录（谷歌按整个网站评内容质量）：页面加 googlebot noindex，也不进网站地图和 hreflang。
 *  访客照常能打开和切换。给某种语言写好 src/content 并加进 CONTENT，它就自动恢复收录 */
const INDEXED = LANGS.filter(l => CONTENT[l.slug])

// 和 src/data/games.ts 保持一致（只列可以玩的）
const GAMES = ['dawnstar', 'star-ember', 'dino-island', 'moto-brawl', 'big-fish', 'pitch-duel', 'city-lord', 'plane-war', 'angry-pig', 'texas-holdem', 'sichuan-mahjong', 'greedy-dragon', 'football-bounce', 'port-strike', 'jelly-match', 'bubble-wrap', 'wooden-fish', 'slime']
const INFO = ['about', 'privacy', 'terms'] as const

type Route = { name: 'home' } | { name: 'game'; slug: string } | { name: 'info'; page: (typeof INFO)[number] }
const ROUTES: Route[] = [
  { name: 'home' },
  ...GAMES.map(slug => ({ name: 'game' as const, slug })),
  ...INFO.map(page => ({ name: 'info' as const, page })),
]

const pathOf = (r: Route, l: Lang) => {
  const p = l.slug ? `/${l.slug}` : ''
  if (r.name === 'game') return `${p}/games/${r.slug}/`
  if (r.name === 'info') return `${p}/${r.page}/`
  return `${p}/`
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const cut = (s: string, n = 155) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s)
const stripTags = (s: string) => s.replace(/<[^>]+>/g, '')
/** 把简介和玩法拼成一句描述：中日文用句号直接接，其他语言用空格 */
const CJK = new Set(['', 'zh-tw', 'ja'])
function joinSentences(a: string, b: string, l: Lang) {
  const end = /[。！？!?.…~]$/.test(a)
  if (CJK.has(l.slug)) return a + (end ? '' : '。') + b
  return a + (end ? ' ' : '. ') + b
}

function page(r: Route, l: Lang) {
  const t = (k: string) => (l.dict as Record<string, string>)[k] ?? (zh as Record<string, string>)[k] ?? k
  const brand = `915800 ${t('site.name')}`
  const sep = l.slug === '' || l.slug === 'zh-tw' ? '｜' : ' | '
  const url = SITE + pathOf(r, l)
  const long = CONTENT[l.slug]
  const gameLink = (slug: string) =>
    `<li><a href="${pathOf({ name: 'game', slug }, l)}">${esc(t(`game.${slug}.title`))}</a> — ${esc(t(`game.${slug}.desc`))}</li>`
  const allGames = () => `<ul>${GAMES.map(gameLink).join('')}</ul>`
  // 游戏页底部只列名字：每页都把另外十几个游戏的简介重复一遍，会占掉近一半正文，搜索引擎和 AdSense 都把大段重复文字当低质量内容
  const otherGames = (skip: string) =>
    `<ul>${GAMES.filter(g => g !== skip).map(slug => `<li><a href="${pathOf({ name: 'game', slug }, l)}">${esc(t(`game.${slug}.title`))}</a></li>`).join('')}</ul>`

  let title: string, desc: string, body: string, ld: object
  if (r.name === 'game') {
    const guide = long?.games[r.slug]
    if (long && !guide) console.warn(`prerender: src/content 里 ${l.code} 缺少 ${r.slug} 的攻略，这一页先不放广告`)
    const name = t(`game.${r.slug}.title`)
    const howto = t(`game.${r.slug}.howto`)
    // 游戏名是自己起的，没人会搜；后面接上大家搜这类游戏用的说法（同 src/pageMeta.ts）
    const seo = t(`game.${r.slug}.seo`)
    // 页面上那行「搜索词 · 免费 · 免安装 · …」：搜索词里已经有「免费」就不再重复（同 GamePage.vue）
    const metaItems = t('gp.meta').split(' · ')
    if (seo.toLowerCase().includes(metaItems[0].toLowerCase())) metaItems.shift()
    title = `${name} - ${seo}${sep}${brand}`
    desc = cut(joinSentences(seo, joinSentences(t(`game.${r.slug}.desc`), howto, l), l))
    body = `<h1>${esc(name)}</h1>
<p>${esc(t(`game.${r.slug}.desc`))}</p>
<p>${esc([seo, ...metaItems].join(' · '))}</p>
<p><a href="${pathOf(r, l)}">▶ ${esc(t('gp.play'))}</a></p>
<h2>${esc(t('gp.howto'))}</h2>
<p>${esc(howto)}</p>
${long && guide ? guideHtml(guide, long.faqTitle, long.note) : ''}
<h2>${esc(t('gp.more'))}</h2>
${otherGames(r.slug)}`
    const shots = (guide?.blocks ?? []).flatMap(b => b.img ?? []).map(x => SITE + x.src)
    ld = {
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      name,
      description: t(`game.${r.slug}.desc`),
      url,
      image: shots[0] ?? OG_IMAGE,
      ...(shots.length ? { screenshot: shots } : {}),
      inLanguage: l.code,
      genre: ['Casual', 'Relaxing'],
      gamePlatform: ['Web browser', 'Mobile', 'Desktop'],
      applicationCategory: 'Game',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: '915800', url: SITE },
    }
  } else if (r.name === 'info') {
    const keys = Object.keys(l.dict).filter(k => k.startsWith(`${r.page}.`) && k !== `${r.page}.title`)
    title = `${t(`${r.page}.title`)}${sep}${brand}`
    desc = cut(stripTags(t(`${r.page}.p1`)))
    body = `<h1>${esc(t(`${r.page}.title`))}</h1>\n` +
      // 「运营者」这个标题下面是网站名，词典里没有对应的一段（同 InfoPage.vue）
      keys.map(k => k === 'about.h2' ? `<h2>${esc(t(k))}</h2>\n<p>915800.xyz</p>` : (/\.h\d$/.test(k) ? `<h2>${esc(t(k))}</h2>` : `<p>${/<a /.test(t(k)) ? t(k) : esc(t(k))}</p>`)).join('\n') +
      (long ? `\n${blocksHtml(long[r.page])}` : '')
    ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: t(`${r.page}.title`), url, inLanguage: l.code }
  } else {
    title = t('site.title')
    desc = t('site.desc')
    body = `<h1>${esc(brand)}</h1>
<p>${esc(t('site.desc'))}</p>
<p>${esc(t('home.pill'))}</p>
<h2>${esc(t('home.list'))}</h2>
${allGames()}
${long ? guideHtml(long.home, long.faqTitle) : ''}`
    ld = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', name: brand, url: SITE + pathOf(r, l), inLanguage: l.code, description: t('site.desc') },
        {
          '@type': 'ItemList',
          itemListElement: GAMES.map((slug, i) => ({
            '@type': 'ListItem', position: i + 1, name: t(`game.${slug}.title`), url: SITE + pathOf({ name: 'game', slug }, l),
          })),
        },
      ],
    }
  }

  // 页脚：站内链接 + 其他语言版本（帮助爬虫发现所有页面）
  const footer = `<footer>
<nav>${INFO.map(p => `<a href="${pathOf({ name: 'info', page: p }, l)}">${esc(t(`footer.${p}`))}</a>`).join(' · ')}${l.slug === '' ? ' · <a href="/articles/">文章</a>' : ''}</nav>
<nav>${LANGS.map(x => `<a href="${pathOf(r, x)}" hreflang="${x.hreflang}" lang="${x.code}">${esc(LABELS[x.code])}</a>`).join(' · ')}</nav>
<nav>${esc(t('footer.links'))}：${['pindou', 'wheel', 'blindbox', 'fortune'].map(k => `<a href="/${k}/">${esc(t(`footer.${k}`))}</a>（${esc(t(`footer.${k}.desc`))}）`).join(' · ')}</nav>
</footer>`

  const alternates = long
    ? INDEXED.map(x => `<link rel="alternate" hreflang="${x.hreflang}" href="${SITE + pathOf(r, x)}" />`).join('\n    ') +
      `\n    <link rel="alternate" hreflang="x-default" href="${SITE + pathOf(r, LANGS[0])}" />`
    : '<meta name="googlebot" content="noindex" />'

  const head = `<title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <link rel="canonical" href="${url}" />
    ${alternates}
    <meta property="og:type" content="${r.name === 'game' ? 'article' : 'website'}" />
    <meta property="og:site_name" content="${esc(brand)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="${l.ogLocale}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(desc)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />
    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`

  const content = `<div class="ssr">
<header><a href="${pathOf({ name: 'home' }, l)}">${esc(brand)}</a></header>
<main>
${body}
</main>
${footer}
</div>`
  // 只有正文充实的页面才放广告：谷歌不允许在内容太少的页面上展示广告（AdSense 会以“低价值内容”拒绝整个网站）
  return { head, content, path: pathOf(r, l), ads: r.name === 'game' ? !!long?.games[r.slug] : r.name === 'home' && !!long }
}

const LABELS: Record<string, string> = {
  'zh-CN': '简体中文', 'zh-TW': '繁體中文', en: 'English', ja: '日本語', ko: '한국어',
  es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', ru: 'Русский',
}

// ---------------------------------------------------------------- 生成
const template = readFileSync(join(DIST, 'index.html'), 'utf8')
// 去掉模板里会被替换的旧标签
const base = template
  .replace(/<title>[\s\S]*?<\/title>\s*/, '')
  .replace(/<meta name="description"[^>]*>\s*/, '')
  .replace(/<link rel="canonical"[^>]*>\s*/, '')
  .replace(/<meta property="og:[^>]*>\s*/g, '')

// 顶部两行跑马灯：站内游戏 + 站内工具（ticker-markup.ts），写在 #app 外面，Vue 接管页面时不会动它
function ticker(l: Lang) {
  const t = (k: string) => (l.dict as Record<string, string>)[k] ?? (zh as Record<string, string>)[k] ?? k
  return tickerBar(tickerRows(GAMES, t, l.code, slug => pathOf({ name: 'game', slug }, l)), l.code)
}

const AD_SCRIPT = /[ \t]*<!-- 广告脚本[^>]*-->\s*<script async src="https:\/\/pagead2\.googlesyndication\.com\/[^>]*><\/script>\n?/
if (!AD_SCRIPT.test(base)) throw new Error('prerender: index.html 里找不到广告脚本，AD_SCRIPT 要跟着改')

function render(head: string, content: string, l: Lang, ads: boolean) {
  const bar = ticker(l)
  return (ads ? base : base.replace(AD_SCRIPT, ''))
    .replace(/<html lang="[^"]*">/, `<html lang="${l.code}">`)
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="app"></div>', () => `<div id="app">${content}</div>`)
    .replace('<!--ticker-->', () => bar) // 用函数：标题里的 $ 不能被当成替换模式
}

let count = 0
/** 网址 → 生成的页面，下面算网站地图修改日期用 */
const html = new Map<string, string>()
for (const r of ROUTES) {
  for (const l of LANGS) {
    const { head, content, path, ads } = page(r, l)
    const file = join(DIST, path, 'index.html')
    const out = render(head, content, l, ads)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, out)
    html.set(SITE + path, out)
    count++
  }
}

// 404：单页应用兜底，不让搜索引擎收录
const home = page({ name: 'home' }, LANGS[0])
writeFileSync(
  join(DIST, '404.html'),
  render(`${home.head.match(/<title>.*?<\/title>/)![0]}\n    <meta name="robots" content="noindex" />`, '', LANGS[0], false),
)

// sitemap 的修改日期：页面内容真的变了才改成今天，否则沿用上一版的日期。
// 要是每次部署都把所有网址改成今天，搜索引擎会发现这个日期不可信，干脆不再参考它。
// 做法：给每个页面算一个内容指纹（去掉带哈希的资源文件名，规则见 page-normalize.ts），
// 连同日期写进 sitemap-state.json 一起部署；下次构建取线上那份来比，指纹一样就沿用原来的日期。
// 取不到线上那份（第一次、断网）时全部算今天。
const STATE = 'sitemap-state.json'
type PageState = Record<string, { hash: string; lastmod: string }>
const today = new Date().toISOString().slice(0, 10)
const before: PageState = await fetch(`${SITE}/${STATE}?t=${Date.now()}`, { signal: AbortSignal.timeout(10_000) })
  .then(res => (res.ok ? res.json() : {}))
  .catch(() => ({}))
const state: PageState = {}
let kept = 0
function lastmod(url: string, page: string): string {
  const hash = createHash('sha256').update(normalize(page)).digest('base64url').slice(0, 16)
  const old = before[url]
  const date = old && old.hash === hash ? old.lastmod : today
  if (date !== today) kept++
  state[url] = { hash, lastmod: date }
  return date
}

// sitemap：只列让谷歌收录的语言，每个网址都带上这些语言版本
const entries = ROUTES.flatMap(r =>
  INDEXED.map(l => {
    const links = INDEXED.map(x => `    <xhtml:link rel="alternate" hreflang="${x.hreflang}" href="${SITE + pathOf(r, x)}"/>`).join('\n')
    return `  <url>
    <loc>${SITE + pathOf(r, l)}</loc>
    <lastmod>${lastmod(SITE + pathOf(r, l), html.get(SITE + pathOf(r, l))!)}</lastmod>
    <changefreq>${r.name === 'info' ? 'monthly' : 'weekly'}</changefreq>
    <priority>${r.name === 'home' ? '1.0' : r.name === 'game' ? '0.8' : '0.3'}</priority>
${links}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE + pathOf(r, LANGS[0])}"/>
  </url>`
  }),
)
// 独立工具页（public/ 下的 pindou、wheel、blindbox、fortune、photo、christmas，不走 Vue 路由），
// 加上图片工具的单项功能页（photo/id-copy-a4 等，由 photo-pages.ts 生成）和转盘专题页（wheel/annual-party，由 wheel-pages.ts 生成）
const photoPages = buildPhotoPages(DIST)
const wheelPages = buildWheelPages(DIST)
// 圣诞礼物盒的其他语言版（christmas/en 等，由 christmas-pages.ts 生成；简体中文版 christmas/ 在上面的列表里）
const xmasPages = buildChristmasPages(DIST, LANGS.map(l => ({ code: l.code, slug: l.slug, hreflang: l.hreflang, ogLocale: l.ogLocale, siteName: l.dict['site.name'] })))
const toolPages = ['pindou', 'wheel', 'blindbox', 'fortune', 'photo', 'christmas', ...xmasPages, ...photoPages, ...wheelPages]
addPolicyLinks(DIST, toolPages, LANGS.map(l => ({ slug: l.slug, about: l.dict['footer.about'], privacy: l.dict['footer.privacy'], terms: l.dict['footer.terms'] })))
const articlePages = buildArticlePages(DIST)
for (const p of [...toolPages, ...articlePages]) {
  const file = join(DIST, p, 'index.html')
  entries.push(`  <url>
    <loc>${SITE}/${p}/</loc>
    <lastmod>${lastmod(`${SITE}/${p}/`, existsSync(file) ? readFileSync(file, 'utf8') : '')}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`)
}
writeFileSync(join(DIST, STATE), JSON.stringify(state))
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`,
)

writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(`prerender: ${count} pages, sitemap ${entries.length} urls（${kept} 个沿用原来的修改日期）, robots.txt, 404.html, 图片功能页 ${photoPages.length} 个, 转盘专题页 ${wheelPages.length} 个, 圣诞其他语言版 ${xmasPages.length} 个, 文章页 ${articlePages.length} 个`)
