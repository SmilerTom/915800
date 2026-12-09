// 部署后通知搜索引擎哪些网址变了。GitHub Actions 里分两步跑：
//
//   node scripts/search-ping.ts diff   构建后、部署前：拿 dist 里每个页面和线上旧版对比，
//                                      把内容变了的网址写进 changed-urls.txt
//   node scripts/search-ping.ts push   部署后：把 changed-urls.txt 里的网址推给
//                                        * IndexNow（必应、Yandex、Naver、Seznam 等共享）
//                                        * 百度普通收录 API（只推中文页；需要环境变量 BAIDU_TOKEN，没有就跳过）
//
// 只推真正变了的页面：每次都推全部网址会被搜索引擎当成噪音。
// 对比时忽略带哈希的资源文件名（/assets/index-xxxx.js），否则改一行代码所有页面都算“变了”；
// 顶部新闻跑马灯也不算（每 10 分钟就换一批）。
// 需要 Node 22.18+（原生支持 TypeScript）
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://915800.xyz'
const HOST = '915800.xyz'
const INDEXNOW_KEY = 'c8f81fb3e9438f047216b5af245787c7' // 对应 public/<key>.txt
const ROOT = join(import.meta.dirname, '..')
const DIST = join(ROOT, 'dist')
const OUT = join(ROOT, 'changed-urls.txt')

/** 百度只收中文页：简体（根目录）、繁体（/zh-tw/）和几个独立小站 */
const isChinese = (u: string) => !/^https:\/\/915800\.xyz\/(en|ja|ko|es|pt|fr|de|ru)\//.test(u)

function sitemapUrls(): string[] {
  const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8')
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
}

function distFile(url: string) {
  const path = new URL(url).pathname
  return join(DIST, path.endsWith('/') ? path + 'index.html' : path)
}

/** 去掉每次构建都会变、但和页面内容无关的部分 */
const normalize = (html: string) =>
  html
    .replace(/\/assets\/[\w.-]+?-[\w-]{8}\.(js|css)/g, '/assets/X.$1')
    // 顶部新闻跑马灯每 10 分钟就变，不算页面内容变化
    .replace(/<!--news-->[\s\S]*?<!--\/news-->/g, '')
    .replace(/\s+/g, ' ')
    .trim()

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(15_000) })
    return res.ok ? await res.text() : null
  } catch {
    return null
  }
}

async function diff() {
  const urls = sitemapUrls()
  const changed: string[] = []
  for (let i = 0; i < urls.length; i += 10) {
    await Promise.all(
      urls.slice(i, i + 10).map(async url => {
        const file = distFile(url)
        if (!existsSync(file)) return
        const live = await fetchText(url)
        if (live === null || normalize(live) !== normalize(readFileSync(file, 'utf8'))) changed.push(url)
      }),
    )
  }
  changed.sort()
  writeFileSync(OUT, changed.join('\n') + (changed.length ? '\n' : ''))
  console.log(`search-ping diff: ${changed.length} / ${urls.length} pages changed`)
  for (const u of changed) console.log('  ' + u)
}

async function pushIndexNow(urls: string[]) {
  // 协议规定一次最多 10000 个；我们远少于这个数
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList: urls }),
  })
  // 200 = 收到；202 = 收到、密钥待验证；其他都是失败
  console.log(`IndexNow: HTTP ${res.status} ${res.status === 200 || res.status === 202 ? 'ok' : await res.text()}`)
}

async function pushBaidu(urls: string[]) {
  const token = process.env.BAIDU_TOKEN
  if (!token) return console.log('Baidu: 跳过（没有配置 BAIDU_TOKEN）')
  const zh = urls.filter(isChinese)
  if (!zh.length) return console.log('Baidu: 没有中文页面变化，跳过')
  const res = await fetch(`http://data.zz.baidu.com/urls?site=${encodeURIComponent(SITE)}&token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: zh.join('\n'),
  })
  // 成功返回 {"remain": 今日剩余配额, "success": 成功条数}；配额用完会返回 400 over quota
  console.log(`Baidu: HTTP ${res.status} ${await res.text()}`)
}

async function push() {
  const urls = existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean) : []
  if (!urls.length) return console.log('search-ping push: 没有变化的页面，不推送')
  console.log(`search-ping push: ${urls.length} urls`)
  // 推送失败不该让部署变红：各推各的，出错只打印
  await pushIndexNow(urls).catch(e => console.log('IndexNow 失败：', e))
  await pushBaidu(urls).catch(e => console.log('Baidu 失败：', e))
}

const cmd = process.argv[2]
if (cmd === 'diff') await diff()
else if (cmd === 'push') await push()
else {
  console.error('用法：node scripts/search-ping.ts diff|push')
  process.exit(1)
}
