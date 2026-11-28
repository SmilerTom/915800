import { CircleDot } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'bubble-wrap',
  title: '捏泡泡纸',
  desc: '捏一个蹦一个小惊喜，按住滑过去一排全爆',
  cover: Cover,
  icon: CircleDot,
  colors: ['#89f7fe', '#66a6ff'],
  tags: ['relax'],
  status: 'ready',
  load: () => import('./BubbleWrap.vue'),
  plays: 2,
}
export default meta
