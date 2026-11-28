import { Droplet } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'slime',
  title: '史莱姆捏捏',
  desc: '喂史莱姆吃东西，吃辣会冒烟、吃冰会发抖、吃饱还会打嗝',
  cover: Cover,
  board: { label: '喂食次数', unit: '口' },
  icon: Droplet,
  colors: ['#d4fc79', '#43c6ac'],
  tags: ['relax'],
  status: 'ready',
  load: () => import('./Slime.vue'),
  plays: 0,
}
export default meta
