// 圣诞礼物盒的多语言版：public/christmas/index.html 是简体中文版（/christmas/），构建后在这里生成
// /christmas/zh-tw/、/christmas/en/ … 每种语言一个网址，各有自己的标题、描述、正文、常见问题和结构化数据，
// 并在所有版本里互相标上 hreflang、页脚放语言列表。翻译在 christmas-i18n.ts。
//
// 页面里要翻译的地方：data-t（元素文字）、data-tp（placeholder）、data-ta（aria-label）；
// 脚本里的文字通过 window.XMAS_L 传进去（页面里 <!--l10n--> 的位置）。
// 由 scripts/prerender.ts 调用（它负责把这些网址写进网站地图）。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { XMAS, type XmasDict } from './christmas-i18n.ts'

const SITE = 'https://915800.xyz'

export interface XmasLang {
  /** HTML 语言代码：zh-CN、zh-TW、en… */
  code: string
  /** 网址里的语言段：''（简体中文）、zh-tw、en… */
  slug: string
  hreflang: string
  ogLocale: string
  /** 各语言词典里的 site.name（游乐场 / Playground …） */
  siteName: string
}

const LABELS: Record<string, string> = {
  'zh-CN': '简体中文', 'zh-TW': '繁體中文', en: 'English', ja: '日本語', ko: '한국어',
  es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', ru: 'Русский',
}

/** 脚本里用到的键（其余是页面固定文字和 <head>，构建时就换好了） */
const SCRIPT_KEYS = ['soundOn', 'soundOff', 'result', 'friend', 'copied', 'emptyMsg', 'shareTitle', 'shareText', 'someone', 'oTitleTo', 'oTitleYou',
  'docTitle', 'previewTitle', 'dear', 'dearNone', 'giftLine', 'sign', 'again', 'back', 'mine', 'makeBtn', 'gifts', 'wishes', 'themes'] as const

export const xmasPath = (slug: string) => (slug ? `/christmas/${slug}/` : '/christmas/')
const homePath = (slug: string) => (slug ? `/${slug}/` : '/')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** 只换掉恰好出现一次的那段；对不上就报错（页面改了结构时让构建失败，而不是悄悄生成错误的页面） */
function swap(html: string, from: RegExp, to: string, what: string): string {
  const n = (html.match(new RegExp(from, 'g')) ?? []).length
  if (n !== 1) throw new Error(`christmas-pages: 在 christmas/index.html 里找到 ${n} 处「${what}」，应该正好 1 处`)
  return html.replace(from, () => to)
}

/** 页面固定文字的键 → 译文（steps、faq 拆成 step1…、faq1q/faq1a…） */
function flat(d: XmasDict, siteName: string): Record<string, string> {
  const out: Record<string, string> = { brand: `915800 ${siteName}` }
  for (const [k, v] of Object.entries(d)) if (typeof v === 'string') out[k] = v
  d.steps.forEach((s, i) => (out[`step${i + 1}`] = s))
  d.faq.forEach(([q, a], i) => { out[`faq${i + 1}q`] = q; out[`faq${i + 1}a`] = a })
  return out
}

function translate(body: string, t: Record<string, string>, code: string): string {
  const need = (k: string) => {
    if (t[k] === undefined) throw new Error(`christmas-pages: ${code} 缺少译文「${k}」`)
    return esc(t[k])
  }
  let n = 0
  body = body.replace(/(<([a-z0-9]+)\b[^>]*\bdata-t="(\w+)"[^>]*>)([^<]*)(<\/\2>)/g, (_, open, _tag, k, _old, close) => (n++, open + need(k) + close))
  body = body.replace(/<[^>]*\bdata-tp="(\w+)"[^>]*>/g, (tag, k) => tag.replace(/placeholder="[^"]*"/, `placeholder="${need(k)}"`))
  body = body.replace(/<[^>]*\bdata-ta="(\w+)"[^>]*>/g, (tag, k) => tag.replace(/aria-label="[^"]*"/, `aria-label="${need(k)}"`))
  if (n < 20) throw new Error(`christmas-pages: 只换了 ${n} 处 data-t，页面结构可能变了`)
  return body
}

function jsonLd(d: XmasDict, url: string, code: string): string {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication', name: d.h1, url, description: d.ogDesc, inLanguage: code,
        applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@type': 'Organization', name: '915800', url: `${SITE}/` },
      },
      { '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  }
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`
}

function build(src: string, l: XmasLang, langs: XmasLang[]): string {
  const url = SITE + xmasPath(l.slug)
  const d = l.slug ? XMAS[l.code] : null
  if (l.slug && !d) throw new Error(`christmas-pages: christmas-i18n.ts 里没有 ${l.code}`)
  const cut = src.indexOf('</head>')
  if (cut < 0) throw new Error('christmas-pages: christmas/index.html 里没有 </head>')

  // <head>：所有版本都加上 hreflang 和 og:locale；其他语言再换标题、描述、结构化数据
  let head = src.slice(0, cut)
  const alternates = langs.map(x => `<link rel="alternate" hreflang="${x.hreflang}" href="${SITE + xmasPath(x.slug)}">`).join('\n') +
    `\n<link rel="alternate" hreflang="x-default" href="${SITE + xmasPath('')}">\n<meta property="og:locale" content="${l.ogLocale}">`
  head = swap(head, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">\n${alternates}`, 'canonical')
  if (d) {
    head = swap(head, /<html lang="zh-CN">/, `<html lang="${l.code}">`, '<html>')
    head = swap(head, /<title>[^<]*<\/title>/, `<title>${esc(d.title)}</title>`, '<title>')
    head = swap(head, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(d.desc)}">`, 'description')
    head = swap(head, /<meta property="og:site_name" content="[^"]*">/, `<meta property="og:site_name" content="${esc(`915800 ${l.siteName}`)}">`, 'og:site_name')
    head = swap(head, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(d.ogTitle)}">`, 'og:title')
    head = swap(head, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(d.ogDesc)}">`, 'og:description')
    head = swap(head, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`, 'og:url')
    head = swap(head, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, jsonLd(d, url, l.code), 'JSON-LD')
  }

  // 正文
  let body = src.slice(cut)
  const langLabel = d ? d.langs : '语言'
  const nav = `<nav class="langs" aria-label="${esc(langLabel)}">` +
    langs.map(x => `<a href="${xmasPath(x.slug)}" hreflang="${x.hreflang}" lang="${x.code}"${x.code === l.code ? ' aria-current="page"' : ''}>${esc(LABELS[x.code])}</a>`).join('') +
    `</nav>`
  // 制作页页脚下面一份，拆礼物页底部一份（收到礼物的人也能换成自己的语言，礼物跟着带过去）
  const slots = body.split('<!--langs-->').length - 1
  if (slots !== 2) throw new Error(`christmas-pages: 找到 ${slots} 处 <!--langs-->，应该正好 2 处`)
  body = body.replaceAll('<!--langs-->', nav)
  if (d) {
    body = translate(body, flat(d, l.siteName), l.code)
    body = swap(body, /<a class="brand" href="\/" data-home>/, `<a class="brand" href="${homePath(l.slug)}" data-home>`, 'brand')
    // 页脚：中文版推荐的几个中文页面换成回这个语言的首页
    body = swap(body, /<!--more-->[\s\S]*?<!--\/more-->/, `<a href="${homePath(l.slug)}">${esc(`915800 ${l.siteName}`)}</a>`, '页脚')
    const script: Record<string, unknown> = {}
    for (const k of SCRIPT_KEYS) script[k] = d[k as keyof XmasDict]
    body = swap(body, /<!--l10n-->/, `<script>window.XMAS_L=${JSON.stringify(script).replace(/</g, '\\u003c')}</script>`, '<!--l10n-->')
  }
  return head + body
}

/** 生成全部语言版（简体中文版就地补上 hreflang 和语言列表），返回其他语言版的目录（christmas/en …），给网站地图用 */
export function buildChristmasPages(dist: string, langs: XmasLang[]): string[] {
  const file = join(dist, 'christmas', 'index.html')
  if (!existsSync(file)) return []
  const src = readFileSync(file, 'utf8')
  const out: string[] = []
  for (const l of langs) {
    const dir = join(dist, 'christmas', l.slug)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), build(src, l, langs))
    if (l.slug) out.push(`christmas/${l.slug}`)
  }
  return out
}
