import { CircleDot } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'

const meta: GameMeta = {
  slug: 'bubble-wrap',
  title: '捏泡泡纸',
  desc: '一张捏不完的泡泡纸，按住滑过去一排全爆',
  icon: CircleDot,
  colors: ['#89f7fe', '#66a6ff'],
  tags: ['relax'],
  status: 'ready',
  load: () => import('./BubbleWrap.vue'),
  plays: 2,
}
export default meta
