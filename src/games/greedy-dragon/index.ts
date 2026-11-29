import { Worm } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'greedy-dragon',
  title: '贪吃龙',
  desc: '操控一条中国龙吃五色龙珠变长，颜色越稀有分越高，抢限时金元宝，别咬到自己',
  cover: Cover,
  board: { label: '最高分', unit: '' },
  icon: Worm,
  colors: ['#ffc53d', '#d8332a'],
  tags: ['action'],
  status: 'ready',
  load: () => import('./GreedyDragon.vue'),
  plays: 0,
}
export default meta
