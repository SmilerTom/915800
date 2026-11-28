import { ref, watch } from 'vue'
import { trackGame } from './analytics'
import { GAMES } from './data/games'
import { navigate, route } from './router'

function load(key: string): string[] {
  try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}
function persist(key: string, v: string[]) {
  try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* 隐私模式等 */ }
}

export const favorites = ref<string[]>(load('fav'))
export const recent = ref<string[]>(load('recent'))
watch(favorites, v => persist('fav', v), { deep: true })
watch(recent, v => persist('recent', v), { deep: true })

export function toggleFav(slug: string) {
  const i = favorites.value.indexOf(slug)
  if (i >= 0) favorites.value.splice(i, 1)
  else favorites.value.unshift(slug)
}
export function markPlayed(slug: string) {
  recent.value = [slug, ...recent.value.filter(s => s !== slug)].slice(0, 12)
}

/** 当前打开的游戏（占位弹窗） */
export const openSlug = ref<string | null>(null)
let pushed = false // 打开游戏时是否新加了一条浏览记录（关闭时要退回去）
export function openGame(slug: string) {
  const g = GAMES.find(x => x.slug === slug)
  if (!g) return
  markPlayed(slug)
  // 开发中的游戏只弹介绍卡片，不换网址
  if (g.status === 'ready' && !(route.value.name === 'game' && route.value.slug === slug)) {
    navigate({ name: 'game', slug })
    pushed = true
  } else pushed = false
  openSlug.value = slug
  trackGame(slug, g.title)
}
export function closeGame() {
  openSlug.value = null
  if (pushed && history.state?.inApp) history.back()
  pushed = false
}
// 浏览器“后退”离开游戏页时，顺手关掉游戏
watch(route, r => {
  if (openSlug.value && !(r.name === 'game' && r.slug === openSlug.value)) {
    openSlug.value = null
    pushed = false
  }
})
