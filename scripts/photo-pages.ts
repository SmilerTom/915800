// 图片工具的单项功能页：/photo/ 一个网址放了好几个功能，标题只能泛泛地写，哪个搜索词都排不上。
// 这里在构建后，拿 dist/photo/index.html（同一份工具代码）给每个功能生成一个独立网址，各有自己的
// 标题、描述、h1、使用说明和常见问题，打开时直接停在对应功能上。/photo/ 本身保持原样。
//
// 打开哪个功能、带什么默认设置，写在 <html data-preset-*> 上，public/photo/index.html 里读：
//   data-preset-tab   打开哪个标签（p-copy / p-swap / p-cut / p-wx）
//   data-preset-tool  “裁剪和水印”里选中哪个工具（wm = 水印）
//   data-preset-bg    AI 抠图的默认背景色
//
// 由 scripts/prerender.ts 调用（它负责把这些网址写进网站地图）。这个文件不要 import 网站代码。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://915800.xyz'

interface Faq { q: string; a: string }
interface PhotoPage {
  /** 网址：/photo/<slug>/ */
  slug: string
  /** 浏览器标题（含主搜索词） */
  title: string
  /** 链接文字、h1 */
  name: string
  /** 标题下面那行小字 */
  sub: string
  description: string
  preset: { tab: 'p-copy' | 'p-swap' | 'p-cut' | 'p-wx'; tool?: string; bg?: string }
  intro: string
  steps: string[]
  faq: Faq[]
}

export const PHOTO_PAGES: PhotoPage[] = [
  {
    slug: 'id-copy-a4',
    title: '身份证复印件 A4 排版｜正反面拍照排到一张 A4 打印，在线免费',
    name: '身份证复印件 A4 排版',
    sub: '手机拍身份证正反面，自动拉正、按实物尺寸排到一张 A4，直接打印或下载 —— 图片只在你的浏览器里处理，不上传',
    description:
      '免费在线身份证复印件制作：上传身份证正反面照片，自动识别四角拉正，按 85.6×54mm 实物尺寸排到一张 A4，可选竖版横版、白底或桌面背景，下载 600dpi PNG 或直接打印。也支持驾驶证、行驶证、护照、银行卡。图片不上传。',
    preset: { tab: 'p-copy' },
    intro:
      '没有复印机时，用手机拍下证件正反面就能做出一张“复印件”。工具会自动找到证件的四个角，把拍歪的照片拉正、裁掉多余背景，再按证件的实际尺寸排到 A4 纸上，打印出来和复印机复印的大小一致。',
    steps: [
      '在左侧选择证件类型：身份证 / 银行卡（85.6×54mm）、驾驶证 / 行驶证（88×60mm）或护照资料页（125×88mm）。',
      '点“添加证件照片”，按顺序选上正面和反面（可以一次多选）。每行排两张，排满自动换行。',
      '检查预览：角点识别不准时，在下方的小图里拖动四个角点；小字不清楚就把“文字加强”调大。',
      '按需要选竖版或横版 A4、白色或桌面背景、实物大小或放大 1.5 倍 / 2 倍。',
      '点“下载 A4”保存 600dpi 的 PNG，或点“打印 A4”直接打印。',
    ],
    faq: [
      { q: '打印出来的身份证是实际大小吗？', a: '是。选“实物大小”时按 85.6×54mm 排版，打印时选择 A4 纸、缩放 100%（不要选“适合页面”）即可和原件一样大。' },
      { q: '照片会上传到服务器吗？', a: '不会。识别、拉正和排版都在你自己的浏览器里完成，关掉页面就没有了，适合处理身份证这类敏感图片。' },
      { q: '可以给复印件加“仅供某某使用”的水印吗？', a: '可以。下载 A4 后，到 <a href="/photo/watermark/">图片加水印</a> 上传这张 A4，加上文字水印再下载。' },
      { q: '为什么打印出来四边有白边？', a: '多数家用打印机无法打印到纸张最边缘，会留 3–5mm 白边，这是打印机的限制，换成白色背景就看不出来。' },
    ],
  },
  {
    slug: 'id-photo-background',
    title: '证件照换底色｜蓝底、白底、红底在线一键更换，免费不上传',
    name: '证件照换底色',
    sub: '上传证件照，AI 自动抠出人像，换成蓝底、白底、红底或任意颜色 —— 图片只在你的浏览器里处理，不上传',
    description:
      '免费在线证件照换底色：上传一张证件照，AI 自动识别人像并去除原背景，一键换成蓝底（#438EDB）、白底、红底或任意颜色，可调边缘柔和、修发丝，下载 PNG。全部在浏览器本地处理，照片不上传。',
    preset: { tab: 'p-cut', bg: '#438edb' },
    intro:
      '报名、办证、简历常常要求不同底色的证件照。这个工具用 AI 把人像从原背景里抠出来，再铺上你要的颜色，不用重新去照相馆拍。页面打开时默认就是证件照常用的蓝底。',
    steps: [
      '点“点击或拖入一张图片”，选择你的证件照。第一次使用会下载 AI 模型（约 42–84MB），之后从缓存读取。',
      '背景默认是蓝底。要换颜色，点“自定义颜色”旁的色块：常用蓝底 #438EDB、红底 #FF0000、白底选“背景”里的白色。',
      '边缘不干净时：背景有残影调大“去除灰雾残留”，发丝被吃掉就调小；边缘发硬调大“边缘柔和”。',
      '点“下载 PNG”保存。需要一寸（25×35mm）、二寸（35×49mm）尺寸时，到<a href="/photo/">图片工具</a>的“裁剪和水印”里上传这张图，用“裁剪旋转”选对应比例。',
    ],
    faq: [
      { q: '蓝底、红底、白底的颜色值是多少？', a: '常用的蓝底是 RGB(67,142,219)，即 #438EDB；红底是 #FF0000；白底是 #FFFFFF。不同单位可能有自己的要求，以通知为准。' },
      { q: '头发边缘会不会很假？', a: 'AI 会保留大部分发丝。可以用“边缘柔和”和“边缘收缩 / 扩展”微调：头发被切掉往右扩展，边缘残留原背景色往左收缩。' },
      { q: '还能换成正装吗？', a: '可以。抠图后在“换装”里上传一张衣服的正面图（平铺或商品图），会自动穿到照片里的人身上，可以调大小、领口和位置。' },
      { q: '照片会上传吗？', a: '不会。AI 模型下载到你的浏览器里运行，照片始终留在你的设备上。' },
    ],
  },
  {
    slug: 'cutout',
    title: 'AI 抠图｜在线一键去除图片背景，导出透明 PNG，免费',
    name: 'AI 在线抠图',
    sub: 'AI 自动识别人像、商品、动物等主体，一键去掉背景，导出透明 PNG —— 图片只在你的浏览器里处理，不上传',
    description:
      '免费 AI 在线抠图：上传图片，自动识别人像、商品、动物等主体并去除背景，导出透明 PNG，也可以换成白底或任意颜色背景，可调边缘柔和、收缩扩展。不用注册，全部在浏览器本地运行，图片不上传。',
    preset: { tab: 'p-cut' },
    intro:
      '做商品主图、头像、海报素材时，经常需要把主体从背景里抠出来。这个工具在浏览器里运行 AI 抠图模型，自动找出图片的主体，去掉背景，导出带透明通道的 PNG，不需要 PS，也不用注册。',
    steps: [
      '点“点击或拖入一张图片”。第一次使用会下载 AI 模型：支持 WebGPU 的浏览器约 84MB，每张约 1 秒；其他浏览器约 42MB，每张约 10 秒。',
      '背景默认透明，也可以选白色，或者选“自定义颜色”换成任意底色（旁边的吸管可以从图上取色）。',
      '用“去除灰雾残留”“边缘柔和”“边缘收缩 / 扩展”修整边缘，预览会实时更新。',
      '点“下载 PNG”。透明背景的 PNG 可以直接放进 PPT、海报或电商详情页。',
    ],
    faq: [
      { q: '能抠哪些图片？', a: '人像、商品、动物、物品等有明显主体的照片效果最好。主体和背景颜色非常接近，或者画面里有好几个主体时，效果会差一些。' },
      { q: '要收费或注册吗？', a: '不用，打开即用。模型只在第一次使用时下载，之后从浏览器缓存读取。' },
      { q: '图片会上传到服务器吗？', a: '不会。抠图在你的浏览器里完成，适合处理不方便外传的图片。' },
      { q: '想抠证件照换底色？', a: '用 <a href="/photo/id-photo-background/">证件照换底色</a>，打开就是蓝底，并附有常用底色的颜色值。' },
    ],
  },
  {
    slug: 'watermark',
    title: '图片加水印｜身份证复印件加“仅供XX使用”水印，在线免费',
    name: '图片加水印',
    sub: '给身份证复印件、证件照片、作品图加文字或 Logo 水印，可平铺可单个 —— 图片只在你的浏览器里处理，不上传',
    description:
      '免费在线图片加水印：给身份证复印件等证件照片加上“仅供 XX 使用，他用无效”的文字水印，防止被挪作他用；也可以给作品、商品图加 Logo 水印。支持斜向平铺或单个水印，调整大小、角度、透明度、颜色，可保存常用水印。图片不上传。',
    preset: { tab: 'p-swap', tool: 'wm' },
    intro:
      '把身份证、驾驶证等证件照片发给别人办事前，加一行“仅供某某用途使用，他用无效”的水印，可以防止照片被拿去做别的事。这个工具也可以给摄影作品、商品图加 Logo 水印。',
    steps: [
      '点工具栏的“上传图片”，选择要加水印的图片（例如身份证照片或 <a href="/photo/id-copy-a4/">排好的 A4 复印件</a>）。',
      '水印已经打开。把“水印文字”改成你的用途，例如“仅供办理 XX 银行开户使用，他用无效”。',
      '选择“斜向平铺”或“单个”，调整大小、间距、透明度、角度和颜色；单个水印可以直接在图上拖动、缩放、旋转。',
      '常用的水印点“保存为预设”，下次点一下就能加上。最后点“下载 PNG”。',
    ],
    faq: [
      { q: '身份证复印件水印怎么写？', a: '写清楚用途、对象和日期，例如“仅供办理 XX 业务使用，他用无效 2026.12”。水印要覆盖到证件的文字区域，但不要挡住关键信息导致对方无法核对。' },
      { q: '能加 Logo 图片水印吗？', a: '可以。把“类型”改成“图片 / Logo”，选择你的 Logo 图片即可，白底的 Logo 会自动去掉背景。' },
      { q: '图片会上传吗？', a: '不会。加水印全部在浏览器里完成，证件照片不会离开你的设备。' },
    ],
  },
]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const stripTags = (s: string) => s.replace(/<[^>]+>/g, '')

/** 只换掉恰好出现一次的那段；对不上就报错（工具页改了结构时让构建失败，而不是悄悄生成错误的页面） */
function swap(html: string, from: string | RegExp, to: string, what: string): string {
  const n = typeof from === 'string' ? html.split(from).length - 1 : (html.match(new RegExp(from, 'g')) ?? []).length
  if (n !== 1) throw new Error(`photo-pages: 在 photo/index.html 里找到 ${n} 处「${what}」，应该正好 1 处`)
  return html.replace(from, () => to)
}

/** 页面底部：说明、步骤、常见问题、其他工具 */
function guide(p: PhotoPage): string {
  const others = PHOTO_PAGES.filter(x => x !== p).map(x => `<a href="/photo/${x.slug}/">${esc(x.name)}</a>`)
  return `<!--guide-->
<footer class="guide">
  <h2>${esc(p.name)}怎么用</h2>
  <p>${p.intro}</p>
  <ol>${p.steps.map(s => `<li>${s}</li>`).join('')}</ol>
  <h2>常见问题</h2>
  ${p.faq.map(f => `<h3>${esc(f.q)}</h3><p>${f.a}</p>`).join('\n  ')}
  <nav aria-label="图片工具"><b>更多图片工具：</b>${others.join(' · ')} · <a href="/photo/">全部图片工具</a> · <a href="/pindou/">拼豆图纸生成器</a> · <a href="/">915800 游乐场</a></nav>
</footer>
<!--/guide-->`
}

function jsonLd(p: PhotoPage, url: string): string {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: p.name,
        url,
        description: p.description,
        inLanguage: 'zh-CN',
        applicationCategory: 'MultimediaApplication',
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
          { '@type': 'ListItem', position: 2, name: '图片在线处理', item: `${SITE}/photo/` },
          { '@type': 'ListItem', position: 3, name: p.name, item: url },
        ],
      },
    ],
  }
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`
}

function build(src: string, p: PhotoPage): string {
  const url = `${SITE}/photo/${p.slug}/`
  const tab = p.preset.tab
  const data = [`data-preset-tab="${tab}"`]
  if (p.preset.tool) data.push(`data-preset-tool="${esc(p.preset.tool)}"`)
  if (p.preset.bg) data.push(`data-preset-bg="${esc(p.preset.bg)}"`)

  // <head> 和正文分开换：正文脚本里还有别的 <title>（打印用的小窗口）
  const cut = src.indexOf('</head>')
  if (cut < 0) throw new Error('photo-pages: photo/index.html 里没有 </head>')
  let h = src.slice(0, cut)
  h = swap(h, /<html lang="zh-CN">/, `<html lang="zh-CN" ${data.join(' ')}>`, '<html>')
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`, '<title>')
  h = swap(h, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.description)}">`, 'description')
  h = swap(h, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, 'canonical')
  h = swap(h, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)}">`, 'og:title')
  h = swap(h, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.description)}">`, 'og:description')
  h = swap(h, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">\n${jsonLd(p, url)}`, 'og:url')
  h += src.slice(cut)
  h = swap(h, /<header>\s*<h1>[^<]*<\/h1>\s*<p>[^<]*<\/p>/, `<header>\n  <h1>${esc(p.name)}</h1>\n  <p>${esc(p.sub)}</p>`, 'header')
  h = swap(h, /<!--guide-->[\s\S]*?<!--\/guide-->/, guide(p), 'guide')

  // 静态 HTML 里就显示对应的标签，不等脚本切换（避免先闪一下“证件处理”，搜索引擎看到的也是这个功能）
  h = h.replace(/(<button role="tab" aria-selected=")(true|false)(" aria-controls="(p-[a-z]+)")/g,
    (_, a, _sel, c, id) => `${a}${id === tab ? 'true' : 'false'}${c}`)
  h = h.replace(/(<section class="panel" id="(p-[a-z]+)" role="tabpanel" aria-labelledby="t-[a-z]+")( hidden)?>/g,
    (_, a, id) => `${a}${id === tab ? '' : ' hidden'}>`)
  return h
}

/** 生成全部功能页，返回它们在网站里的目录（photo/xxx），给网站地图用 */
export function buildPhotoPages(dist: string): string[] {
  const file = join(dist, 'photo', 'index.html')
  if (!existsSync(file)) return []
  const src = readFileSync(file, 'utf8')
  return PHOTO_PAGES.map(p => {
    const dir = join(dist, 'photo', p.slug)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), build(src, p))
    return `photo/${p.slug}`
  })
}
