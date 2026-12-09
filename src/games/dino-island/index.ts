import { Egg } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'dino-island',
  title: '恐龙岛',
  desc: '开局一条虫，全靠进化：吃掉比你小的生物攒 DNA，一路变成甲虫、蜥蜴、迅猛龙、霸王龙，最后挑战熔岩暴君',
  cover: Cover,
  icon: Egg,
  colors: ['#9be15d', '#1f7a4c'],
  board: { label: '最高分', unit: '' },
  tags: ['action'],
  wide: true,
  status: 'ready',
  load: () => import('./DinoIsland.vue'),
  plays: 0,
}
export default meta
