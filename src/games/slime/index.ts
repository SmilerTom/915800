import { Droplet } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'

// 开发中：只在列表里显示卡片，还没有游戏本体
const meta: GameMeta = {
  slug: 'slime',
  title: '史莱姆捏捏',
  desc: '揉、拉、戳一团软乎乎的史莱姆',
  icon: Droplet,
  colors: ['#d4fc79', '#43c6ac'],
  tags: ['relax'],
  status: 'dev',
  plays: 0,
}
export default meta
