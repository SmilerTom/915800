// 页面标题和描述：跟着当前页面和语言变，规则和 scripts/prerender.ts 生成的静态页完全一致。
// 以前加载后会把所有页面的标题都改成首页标题：GA 里分不出页面，谷歌渲染 JS 后也会看到错误的标题。
// 必须在 App.vue 之前 import（main.ts 里），这样路由变化时先改标题、再由 trackPage 上报。
import { watch } from 'vue'
import { lang, t, type MsgKey } from './i18n'
import { route, type Route } from './router'
import { GAMES } from './data/games'

const CJK = () => lang.value === 'zh' || lang.value === 'zh-TW' || lang.value === 'ja'

/** 简介和玩法拼成一句：中日文用句号直接接，其他语言用空格（同 prerender.ts） */
function joinSentences(a: string, b: string) {
  const end = /[。！？!?.…~]$/.test(a)
  if (CJK()) return a + (end ? '' : '。') + b
  return a + (end ? ' ' : '. ') + b
}
const cut = (s: string, n = 155) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s)
const stripTags = (s: string) => s.replace(/<[^>]+>/g, '')

export function pageMeta(r: Route): { title: string; desc: string } {
  const brand = `915800 ${t('site.name')}`
  const sep = lang.value === 'zh' || lang.value === 'zh-TW' ? '｜' : ' | '
  if (r.name === 'game' && GAMES.some(g => g.slug === r.slug)) {
    const k = (f: string) => `game.${r.slug}.${f}` as MsgKey
    // 游戏名是自己起的，没人会搜；后面接上大家搜这类游戏用的说法（贪吃龙 - 贪吃蛇小游戏在线玩），描述也以它开头
    const seo = t(k('seo'))
    return {
      title: `${t(k('title'))} - ${seo}${sep}${brand}`,
      desc: cut(joinSentences(seo, joinSentences(t(k('desc')), t(k('howto'))))),
    }
  }
  if (r.name === 'info') {
    return {
      title: `${t(`${r.page}.title` as MsgKey)}${sep}${brand}`,
      desc: cut(stripTags(t(`${r.page}.p1` as MsgKey))),
    }
  }
  return { title: t('site.title'), desc: t('site.desc') }
}

function apply() {
  const { title, desc } = pageMeta(route.value)
  document.title = title
  document.querySelector('meta[name="description"]')?.setAttribute('content', desc)
}

watch([route, lang], apply, { flush: 'sync' })
apply()
