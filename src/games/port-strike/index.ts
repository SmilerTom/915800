import { Crosshair } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'port-strike',
  title: '港区突围',
  desc: '3D 第一人称射击：切断三处中继，突破港区封锁，登船撤离',
  cover: Cover,
  icon: Crosshair,
  colors: ['#ffb347', '#d2622a'],
  board: { label: '最高行动分', unit: '' },
  tags: ['action'],
  status: 'ready',
  load: () => import('./PortStrike.vue'),
  plays: 0,
}
export default meta
