import { Candy } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'jelly-match',
  title: '果冻消消乐',
  desc: '滑动交换果冻，三个连成一线就消掉，连四个变炸弹',
  cover: Cover,
  board: { label: '最高分', unit: '分' },
  icon: Candy,
  colors: ['#ff9a8b', '#a66bff'],
  tags: ['relax'],
  status: 'ready',
  load: () => import('./JellyMatch.vue'),
  plays: 3,
}
export default meta
