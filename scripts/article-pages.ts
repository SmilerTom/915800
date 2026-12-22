// 文章栏目：/articles/（列表）和 /articles/<slug>/（正文），内容在 articles.ts。
// 独立静态页，不加载 Vue，打开快，关掉 JS 也能看。只有简体中文。
//
// 由 scripts/prerender.ts 调用（它负责把这些网址写进网站地图）。
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { blocksHtml, inline } from '../src/content/types.ts'
import { ARTICLES, type Article } from './articles.ts'

const SITE = 'https://915800.xyz'
const AD_CLIENT = 'ca-pub-2002415694423435'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const day = (d: string) => { const [y, m, n] = d.split('-').map(Number); return `${y} 年 ${m} 月 ${n} 日` }

const CSS = `
:root{--bg:#0b0a14;--card:#14121f;--line:#2b2740;--text:#f2effc;--body:#cdc8e6;--muted:#a19bbd;--link:#ffb3fd}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--body);font:16px/1.85 "Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;overflow-wrap:anywhere}
a{color:var(--link);text-underline-offset:3px}
a:focus-visible{outline:2px solid var(--link);outline-offset:3px;border-radius:4px}
.top,.wrap,.foot{max-width:760px;margin:0 auto;padding:0 20px}
.top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 20px;padding-top:18px;padding-bottom:14px;border-bottom:1px solid var(--line);font-size:15px}
.top a{color:var(--body);text-decoration:none}
.top a:hover{color:var(--text)}
.top a:first-child{color:var(--text);font-weight:700;margin-right:auto}
.crumb{margin:22px 0 0;font-size:14px;color:var(--muted)}
.crumb a{color:var(--muted)}
h1{margin:10px 0 8px;font-size:clamp(26px,5.4vw,36px);line-height:1.35;color:var(--text);text-wrap:balance}
.meta{margin:0 0 22px;font-size:14px;color:var(--muted)}
.lead{font-size:17px;color:var(--text)}
h2{margin:36px 0 8px;font-size:22px;line-height:1.4;color:var(--text)}
p{margin:0 0 12px}
ul{margin:0 0 14px;padding-left:1.3em;display:grid;gap:7px}
.guide__shot{margin:16px 0 20px}
.guide__shot img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:10px}
.guide__shot figcaption{margin-top:8px;font-size:14px;line-height:1.65;color:var(--muted)}
.guide__scroll{overflow-x:auto;margin:6px 0 16px;border:1px solid var(--line);border-radius:10px}
table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.6;font-variant-numeric:tabular-nums;overflow-wrap:normal}
th,td{padding:9px 14px;text-align:left;vertical-align:top}
th{color:var(--text);white-space:nowrap;background:var(--card)}
td:first-child{white-space:nowrap;color:var(--text)}
tbody tr+tr td{border-top:1px solid var(--line)}
@media (max-width:700px){table{width:max-content;min-width:100%}th,td{max-width:14em;padding:8px 12px}}
.list{list-style:none;padding:0;gap:0;margin:20px 0 0}
.list li{padding:18px 0;border-top:1px solid var(--line)}
.list h2{margin:0 0 4px;font-size:19px}
.list h2 a{color:var(--text);text-decoration:none}
.list h2 a:hover{color:var(--link)}
.list p{margin:0;font-size:15px}
.list .meta{margin-top:4px;font-size:13.5px}
.foot{margin-top:48px;padding-top:18px;padding-bottom:40px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:6px 18px;font-size:14px;color:var(--muted)}
.foot a{color:var(--muted)}
`

function layout(o: { title: string; desc: string; path: string; ld: object; body: string; ads: boolean; article?: Article }) {
  const url = SITE + o.path
  const image = o.article?.blocks.flatMap(b => b.img ?? [])[0]?.src ?? '/og.png'
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}｜915800 游乐场</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta name="theme-color" content="#0b0a14">
<meta property="og:type" content="${o.article ? 'article' : 'website'}">
<meta property="og:site_name" content="915800 游乐场">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${image}">
<meta name="google-adsense-account" content="${AD_CLIENT}">
${o.ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}" crossorigin="anonymous"></script>\n` : ''}<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>
<style>${CSS}</style>
</head>
<body>
<header class="top"><a href="/">915800 游乐场</a><a href="/#games">游戏</a><a href="/articles/">文章</a><a href="/about/">关于</a></header>
<main class="wrap">
${o.body}
</main>
<footer class="foot"><a href="/about/">关于本站 · 联系我们</a><a href="/privacy/">隐私政策</a><a href="/terms/">用户协议</a><a href="/articles/">全部文章</a><a href="/">915800 游乐场</a></footer>
</body>
</html>
`
}

function articlePage(a: Article): string {
  const path = `/articles/${a.slug}/`
  const updated = a.updated ?? a.date
  const body = `<nav class="crumb" aria-label="当前位置"><a href="/">首页</a> / <a href="/articles/">文章</a></nav>
<article>
<h1>${esc(a.title)}</h1>
<p class="meta">915800 游乐场 · <time datetime="${a.date}">${day(a.date)}</time>${updated !== a.date ? ` · 修改于 <time datetime="${updated}">${day(updated)}</time>` : ''}</p>
${a.lead.map(x => `<p class="lead">${inline(x)}</p>`).join('\n')}
${blocksHtml(a.blocks)}
<h2>相关页面</h2>
<ul>${a.related.map(([n, u]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ul>
<p class="meta">发现数字不对或者说得不清楚，请到<a href="/about/">关于本站</a>找邮箱告诉我们。</p>
</article>`
  const org = { '@type': 'Organization', name: '915800 游乐场', url: `${SITE}/` }
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article', headline: a.title, description: a.desc, inLanguage: 'zh-CN', url: SITE + path, mainEntityOfPage: SITE + path,
        datePublished: a.date, dateModified: updated, author: org, publisher: org,
        image: a.blocks.flatMap(b => b.img ?? []).map(x => SITE + x.src),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '915800 游乐场', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: '文章', item: `${SITE}/articles/` },
          { '@type': 'ListItem', position: 3, name: a.title, item: SITE + path },
        ],
      },
    ],
  }
  return layout({ title: a.title, desc: a.desc, path, ld, body, ads: true, article: a })
}

/** 列表页只是导航，正文少，不放广告 */
function indexPage(): string {
  const desc = '915800 游乐场的文章：小游戏怎么选、网页游戏故障排查、抽奖概率、四川麻将听牌、拼豆尺寸换算、证件照规格和身份证复印件打印。'
  const body = `<nav class="crumb" aria-label="当前位置"><a href="/">首页</a></nav>
<h1>文章</h1>
<p>做游戏和工具时遇到的实际问题，整理成能直接查的表和步骤。概率和尺寸都是算出来的，算法写在文中，可以自己验证。</p>
<ul class="list">${ARTICLES.map(a => `<li><h2><a href="/articles/${a.slug}/">${esc(a.title)}</a></h2><p>${esc(a.desc)}</p><p class="meta"><time datetime="${a.updated ?? a.date}">${day(a.updated ?? a.date)}</time></p></li>`).join('')}</ul>`
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: '文章', url: `${SITE}/articles/`, inLanguage: 'zh-CN',
    hasPart: ARTICLES.map(a => ({ '@type': 'Article', headline: a.title, url: `${SITE}/articles/${a.slug}/` })),
  }
  return layout({ title: '文章：小游戏、工具和实用对照表', desc, path: '/articles/', ld, body, ads: false })
}

/** 生成列表页和全部文章，返回它们在网站里的目录，给网站地图用 */
export function buildArticlePages(dist: string): string[] {
  const write = (dir: string, html: string) => {
    mkdirSync(join(dist, dir), { recursive: true })
    writeFileSync(join(dist, dir, 'index.html'), html)
    return dir
  }
  for (const a of ARTICLES) {
    for (const s of a.blocks.flatMap(b => b.img ?? [])) if (!existsSync(join(dist, s.src))) throw new Error(`article-pages: ${a.slug} 的图片 ${s.src} 不存在`)
  }
  return [write('articles', indexPage()), ...ARTICLES.map(a => write(`articles/${a.slug}`, articlePage(a)))]
}
