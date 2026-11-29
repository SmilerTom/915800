import { Spade } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'texas-holdem',
  title: '德州扑克',
  desc: '霓虹牌桌五人局，美女荷官发牌报牌，和四位电脑斗智斗勇，虚拟筹码不涉及真钱',
  cover: Cover,
  board: { label: '最高筹码', unit: '' },
  icon: Spade,
  colors: ['#ff3dc8', '#6a2cff'],
  tags: ['action'],
  status: 'ready',
  load: () => import('./TexasHoldem.vue'),
  plays: 0,
}
export default meta
