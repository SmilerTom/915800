import { Rocket } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'star-ember',
  title: '星烬裂空',
  desc: '扮演星术师抵御虚空潮汐，或驾驶星舰迎战虚空舰队，满屏光效的动作肉鸽',
  cover: Cover,
  icon: Rocket,
  colors: ['#7fe8ff', '#6a3cff'],
  board: { label: '最远波次', unit: '波' },
  tags: ['action'],
  status: 'ready',
  load: () => import('./StarEmber.vue'),
  plays: 0,
}
export default meta
