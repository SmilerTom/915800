import { Bike } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'moto-brawl',
  title: '狂飙铁骑',
  desc: '伪 3D 摩托格斗竞速，5 张地图边飙车边出拳，路上能捡氮气、医疗包、防护罩、铁棍、金币和加速带',
  cover: Cover,
  icon: Bike,
  colors: ['#ff8a3d', '#c0260a'],
  board: { label: '单场最高分', unit: '' },
  tags: ['action'],
  status: 'ready',
  load: () => import('./MotoBrawl.vue'),
  plays: 0,
}
export default meta
