import { Fish } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'big-fish',
  title: '大鱼吃小鱼',
  desc: '从珊瑚礁游到海藻森林再闯远洋，每条鱼都有等级和血量，多咬几口也能吃掉比你大的鱼，15 种海洋生物',
  cover: Cover,
  icon: Fish,
  colors: ['#3ee0cf', '#1b4f80'],
  board: { label: '最高分', unit: '' },
  tags: ['action'],
  wide: true,
  status: 'ready',
  load: () => import('./BigFish.vue'),
  plays: 0,
}
export default meta
