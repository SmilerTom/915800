// 给独立工具页（pindou、wheel、photo 等，不走 Vue 路由）的页脚加上「关于 · 隐私政策 · 用户协议」。
// 这些页面有的放了广告：AdSense 要求访客能找到隐私政策和联系方式，原来只有 Vue 页面的页脚有这些链接。
//
// 由 scripts/prerender.ts 在所有工具页生成之后调用。这个文件不要 import 网站代码。
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export interface PolicyLang { slug: string; about: string; privacy: string; terms: string }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 页面用哪种语言：只有 christmas/en 这样的页面带语言，其余都是简体中文 */
const slugOf = (page: string) => page.match(/^christmas\/([\w-]+)$/)?.[1] ?? ''

export function addPolicyLinks(dist: string, pages: string[], langs: PolicyLang[]) {
  for (const page of pages) {
    const l = langs.find(x => x.slug === slugOf(page))
    if (!l) throw new Error(`policy-links: ${page} 找不到对应的语言`)
    const base = l.slug ? `/${l.slug}` : ''
    const links = [
      `<a href="${base}/about/">${esc(l.about)}</a>`,
      `<a href="${base}/privacy/">${esc(l.privacy)}</a>`,
      `<a href="${base}/terms/">${esc(l.terms)}</a>`,
      ...(l.slug ? [] : ['<a href="/articles/">文章</a>']),
    ]
    const file = join(dist, page, 'index.html')
    const html = readFileSync(file, 'utf8')
    // 每个页面正好一个 </footer>；对不上就报错，不悄悄漏掉
    if (html.split('</footer>').length !== 2) throw new Error(`policy-links: ${page} 里的 </footer> 应该正好 1 个`)
    const nav = `<div class="policy" style="flex-basis:100%;margin-top:10px;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;font-size:13px">${links.join('')}</div>`
    writeFileSync(file, html.replace('</footer>', () => `${nav}</footer>`))
  }
}
