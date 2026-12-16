import type { Component } from 'vue'
import { t, type MsgKey } from '../i18n'
import jellyMatch from '../games/jelly-match'
import bubbleWrap from '../games/bubble-wrap'
import woodenFish from '../games/wooden-fish'
import slime from '../games/slime'
import portStrike from '../games/port-strike'
import footballBounce from '../games/football-bounce'
import greedyDragon from '../games/greedy-dragon'
import sichuanMahjong from '../games/sichuan-mahjong'
import texasHoldem from '../games/texas-holdem'
import angryPig from '../games/angry-pig'
import planeWar from '../games/plane-war'
import cityLord from '../games/city-lord'
import pitchDuel from '../games/pitch-duel'
import motoBrawl from '../games/moto-brawl'
import bigFish from '../games/big-fish'
import dinoIsland from '../games/dino-island'
import starEmber from '../games/star-ember'
import dawnstar from '../games/dawnstar'

export type Tag = 'relax' | 'action'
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
  /** 全屏画布游戏：播放器铺满整个窗口，不限制在 960px 宽 */
  wide?: boolean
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

// 文字都用 getter，切换语言时界面自动跟着变
export const TAGS: { key: '' | Tag; label: string }[] = [
  { key: '', get label() { return t('tag.all') } },
  { key: 'relax', get label() { return t('tag.relax') } },
  { key: 'action', get label() { return t('tag.action') } },
]

export const TAG_LABEL: Record<Tag, string> = {
  get relax() { return t('tag.relax') },
  get action() { return t('tag.action') },
}

const raw: GameMeta[] = [dawnstar, starEmber, dinoIsland, motoBrawl, bigFish, pitchDuel, cityLord, planeWar, angryPig, texasHoldem, sichuanMahjong, greedyDragon, footballBounce, portStrike, jellyMatch, bubbleWrap, woodenFish, slime]

// 列表顺序 = 新到旧
export const GAMES: Game[] = raw.map((g, i) => {
  const k = (f: string) => `game.${g.slug}.${f}` as MsgKey
  const o = { ...g, added: raw.length - i } as Game
  Object.defineProperties(o, {
    title: { get: () => t(k('title')), enumerable: true },
    desc: { get: () => t(k('desc')), enumerable: true },
    board: { get: () => g.board && { label: t(k('board')), unit: t(k('unit')) }, enumerable: true },
  })
  return o
})
export const PLAYABLE: Game[] = GAMES.filter(g => g.status === 'ready')
