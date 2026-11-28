import { Fish } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'wooden-fish',
  title: '电子木鱼',
  desc: '敲一下功德 +1，每次冒出的特效都不一样',
  cover: Cover,
  board: { label: '功德', unit: '' },
  icon: Fish,
  colors: ['#f6d365', '#c0752f'],
  tags: ['relax'],
  status: 'ready',
  load: () => import('./WoodenFish.vue'),
  plays: 1,
}
export default meta
