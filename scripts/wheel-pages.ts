// 大转盘的专题页：/wheel/ 是通用的“幸运大转盘”，搜“年会抽奖”的人找不到它。
// 这里在构建后，拿 dist/wheel/index.html（同一份转盘代码）给每个专题生成一个独立网址，
// 各有自己的标题、描述、h1、使用说明和常见问题，打开就是这个专题的默认奖项。/wheel/ 本身保持原样。
//
// 默认奖项写在 public/wheel/index.html 的 PRESETS 里，这里只在 <html data-preset> 上指定用哪一套。
// 由 scripts/prerender.ts 调用（它负责把这些网址写进网站地图）。这个文件不要 import 网站代码。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://915800.xyz'

interface Faq { q: string; a: string }
interface WheelPage {
  /** 网址：/wheel/<slug>/ */
  slug: string
  /** public/wheel/index.html 里 PRESETS 的键 */
  preset: string
  title: string
  /** h1、链接文字 */
  name: string
  /** h1 下面那行小字 */
  sub: string
  description: string
  intro: string
  steps: string[]
  faq: Faq[]
}

export const WHEEL_PAGES: WheelPage[] = [
  {
    slug: 'annual-party',
    preset: 'annual',
    title: '年会抽奖转盘｜公司年会在线抽奖，奖项自定义，可全屏投大屏，免费',
    name: '年会抽奖转盘',
    sub: '填上年会奖项，点「开转」抽奖，可以全屏投到会场大屏幕',
    description:
      '免费在线年会抽奖转盘：已填好特等奖、一等奖、二等奖、三等奖、幸运奖、老板红包，可改成自己的奖项；一键全屏投到会场大屏幕，带灯珠、音效和彩纸特效，可设置抽中后去掉该奖项。不用下载安装，打开就能用。',
    intro:
      '公司年会、尾牙、团建、晚会抽奖，用一个大转盘最热闹：奖项写在转盘上，大家看着指针一格一格慢下来。转盘已经填好常见的年会奖项，改成你们自己的奖品就能直接用，也可以全屏投到会场的大屏幕上。',
    steps: [
      '在右边“自定义奖项”里改成你们的奖品，一行一个，2 到 12 项，改好点“更新转盘”。奖项会保存在这台电脑的浏览器里，下次打开还在。',
      '奖品有数量（比如一等奖只有一个）时，勾选“抽中后从转盘去掉这一项”，抽中后这一格会自动去掉，不会被重复抽到。',
      '电脑接上投影或大屏幕，点右上角的“全屏”，转盘会铺满屏幕。',
      '请中奖人或主持人点转盘中间的「开转」，指针停下就是结果，右边“抽奖记录”会按时间记下每一次的结果。',
    ],
    faq: [
      { q: '每个奖项被抽中的概率一样吗？', a: '一样，每一格的概率相同，结果完全随机。想让大奖更难抽中，可以把“谢谢参与”或小奖多写几行，转盘上就会多出几格。' },
      { q: '最多能放几个奖项？', a: '2 到 12 项。奖项太多时转盘上的字会很小，坐在后排看不清；奖品种类多的话，可以分几轮抽。' },
      { q: '抽中的奖能自动去掉吗？', a: '可以。勾选“抽中后从转盘去掉这一项”，抽中的那一格会从转盘上去掉；“谢谢参与”和“再转一次”不会被去掉。想恢复，点“恢复默认”或重新填写奖项。' },
      { q: '怎么投到会场的大屏幕上？', a: '用笔记本电脑连接投影仪或大屏幕，打开这个页面后点右上角“全屏”。手机投屏到电视也可以，把声音打开，转动和中奖时都有音效。' },
      { q: '会和普通大转盘的奖项混在一起吗？', a: '不会。年会抽奖转盘的奖项单独保存，平时在 <a href="/wheel/">幸运大转盘</a> 里抽奶茶、选午饭的奖项不受影响。' },
      { q: '需要下载或注册吗？', a: '不需要，打开网页就能用，手机和电脑都可以。' },
    ],
  },
]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const stripTags = (s: string) => s.replace(/<[^>]+>/g, '')

/** 只换掉恰好出现一次的那段；对不上就报错（转盘页改了结构时让构建失败，而不是悄悄生成错误的页面） */
function swap(html: string, from: RegExp, to: string, what: string): string {
  const n = (html.match(new RegExp(from, 'g')) ?? []).length
  if (n !== 1) throw new Error(`wheel-pages: 在 wheel/index.html 里找到 ${n} 处「${what}」，应该正好 1 处`)
  return html.replace(from, () => to)
}

function guide(p: WheelPage): string {
  return `<section class="howto">
  <h2>${esc(p.name)}怎么用</h2>
  <p>${p.intro}</p>
  <ol>${p.steps.map(s => `<li>${s}</li>`).join('')}</ol>
  <h2>常见问题</h2>
  ${p.faq.map(f => `<h3>${esc(f.q)}</h3><p>${f.a}</p>`).join('\n  ')}
</section>`
}

function jsonLd(p: WheelPage, url: string): string {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: p.name,
        url,
        description: p.description,
        inLanguage: 'zh-CN',
        applicationCategory: 'EntertainmentApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'CNY' },
        publisher: { '@type': 'Organization', name: '915800', url: SITE },
      },
      {
        '@type': 'FAQPage',
        mainEntity: p.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: stripTags(f.a) } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '915800 游乐场', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: '幸运大转盘', item: `${SITE}/wheel/` },
          { '@type': 'ListItem', position: 3, name: p.name, item: url },
        ],
      },
    ],
  }
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`
}

function build(src: string, p: WheelPage): string {
  const url = `${SITE}/wheel/${p.slug}/`
  const cut = src.indexOf('</head>')
  if (cut < 0) throw new Error('wheel-pages: wheel/index.html 里没有 </head>')
  let h = src.slice(0, cut)
  h = swap(h, /<html lang="zh-CN">/, `<html lang="zh-CN" data-preset="${esc(p.preset)}">`, '<html>')
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`, '<title>')
  h = swap(h, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.description)}">`, 'description')
  h = swap(h, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, 'canonical')
  h = swap(h, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)}">`, 'og:title')
  h = swap(h, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.description)}">`, 'og:description')
  h = swap(h, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">\n${jsonLd(p, url)}`, 'og:url')
  h += src.slice(cut)
  h = swap(h, /<div class="room-head"><h1>[^<]*<\/h1><p>[^<]*<\/p><\/div>/, `<div class="room-head"><h1>${esc(p.name)}</h1><p>${esc(p.sub)}</p></div>`, 'h1')
  h = swap(h, /<!--guide-->/, guide(p), 'guide')
  // 页脚：专题页链回普通转盘，不链自己
  h = swap(h, new RegExp(`<a href="/wheel/${p.slug}/">[^<]*</a>`), '<a href="/wheel/">幸运大转盘</a>', '页脚链接')
  return h
}

/** 生成全部专题页，返回它们在网站里的目录（wheel/xxx），给网站地图用 */
export function buildWheelPages(dist: string): string[] {
  const file = join(dist, 'wheel', 'index.html')
  if (!existsSync(file)) return []
  const src = readFileSync(file, 'utf8')
  return WHEEL_PAGES.map(p => {
    const dir = join(dist, 'wheel', p.slug)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), build(src, p))
    return `wheel/${p.slug}`
  })
}
