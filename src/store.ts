import { ref, watch } from 'vue'
import { trackGame } from './analytics'
import { GAMES } from './data/games'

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
export function openGame(slug: string) {
  markPlayed(slug)
  openSlug.value = slug
  trackGame(slug, GAMES.find(g => g.slug === slug)?.title ?? slug)
}
