import { Fish } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'big-fish',
  title: '大鱼吃小鱼',
  desc: '在珊瑚海里从一尾鱼苗吃到海洋之王，15 种海洋生物，小心比你大的鱼和水母',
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
