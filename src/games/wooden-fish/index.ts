import { Fish } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'

const meta: GameMeta = {
  slug: 'wooden-fish',
  title: '电子木鱼',
  desc: '敲一下，功德 +1。烦了就多敲几下',
  icon: Fish,
  colors: ['#f6d365', '#c0752f'],
  tags: ['relax'],
  status: 'ready',
  load: () => import('./WoodenFish.vue'),
  plays: 1,
}
export default meta
