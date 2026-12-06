import { Castle } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'city-lord',
  title: '我要当城主',
  desc: '从村长做起，经营城池、招揽门客、出征平乱，一路当上城主',
  cover: Cover,
  icon: Castle,
  colors: ['#f2c34e', '#a8721e'],
  board: { label: '平定关卡', unit: '关' },
  tags: ['relax'],
  status: 'ready',
  load: () => import('./CityLord.vue'),
  plays: 0,
}
export default meta
