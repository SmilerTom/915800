import { Plane } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'plane-war',
  title: '飞机大战',
  desc: '驾驶战机穿越城市、沙漠、雪山和火山，吃道具升级机炮、散射、激光和导弹',
  cover: Cover,
  icon: Plane,
  colors: ['#6fd3ff', '#2a5fbf'],
  board: { label: '最高分', unit: '' },
  tags: ['action'],
  status: 'ready',
  load: () => import('./PlaneWar.vue'),
  plays: 0,
}
export default meta
