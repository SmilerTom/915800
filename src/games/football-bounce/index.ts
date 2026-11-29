import { Goal } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'football-bounce',
  title: '足球破砖',
  desc: '瞄准角度射门，撞碎彩色横杠，再用横杠把球接住',
  cover: Cover,
  board: { label: '最高分', unit: '' },
  icon: Goal,
  colors: ['#7be25a', '#1f7a3a'],
  tags: ['action'],
  status: 'ready',
  load: () => import('./FootballBounce.vue'),
  plays: 0,
}
export default meta
