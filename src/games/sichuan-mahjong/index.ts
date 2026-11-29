import { Grid3x3 } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'sichuan-mahjong',
  title: '四川麻将',
  desc: '血战到底：定缺、碰、杠、胡，和三家电脑一决高下',
  cover: Cover,
  board: { label: '最高积分', unit: '' },
  icon: Grid3x3,
  colors: ['#5effc6', '#0b6b43'],
  tags: ['action'],
  status: 'ready',
  load: () => import('./SichuanMahjong.vue'),
  plays: 0,
}
export default meta
