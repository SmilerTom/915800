import type { Component } from 'vue'
import jellyMatch from '../games/jelly-match'
import bubbleWrap from '../games/bubble-wrap'
import woodenFish from '../games/wooden-fish'
import slime from '../games/slime'

export type Tag = 'relax'
/** ready = 可以玩；dev = 开发中，只展示卡片 */
export type GameStatus = 'ready' | 'dev'

export interface Game {
  slug: string
  title: string
  desc: string
  icon: Component
  /** 首页卡片上的动图（每个游戏文件夹里的 Cover.vue） */
  cover?: Component
  /** 排行榜按什么排：比如 { label: '累计捏爆', unit: '个' } */
  board?: { label: string; unit: string }
  /** 图标的渐变色 */
  colors: [string, string]
  tags: Tag[]
  status: GameStatus
  /** 游戏本体，懒加载；开发中的游戏没有 */
  load?: () => Promise<{ default: Component }>
  /** 越大越新 */
  added: number
  /** 「最热」排序用的权重，接入统计后替换 */
  plays: number
}

/** 每个游戏文件夹的 index.ts 默认导出这个 */
export type GameMeta = Omit<Game, 'added'>

export const TAGS: { key: '' | Tag; label: string }[] = [
  { key: '', label: '全部' },
  { key: 'relax', label: '解压' },
]

export const TAG_LABEL: Record<Tag, string> = { relax: '解压' }

const raw: GameMeta[] = [jellyMatch, bubbleWrap, woodenFish, slime]

// 列表顺序 = 新到旧
export const GAMES: Game[] = raw.map((g, i) => ({ ...g, added: raw.length - i }))
export const PLAYABLE: Game[] = GAMES.filter(g => g.status === 'ready')
