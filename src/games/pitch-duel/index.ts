import { Volleyball } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'pitch-duel',
  title: '绿茵对决',
  desc: '3D 四人制足球，前后左右运球突破，蓄力射门、传球、铲球，一场场打败更强的对手',
  cover: Cover,
  icon: Volleyball,
  colors: ['#7be25a', '#1f6a33'],
  board: { label: '累计胜场', unit: '场' },
  tags: ['action'],
  status: 'ready',
  load: () => import('./PitchDuel.vue'),
  plays: 0,
}
export default meta
