import { Swords } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'dawnstar',
  title: '晨星纪元',
  desc: '选一个职业从晨星村出发，接任务、打怪升级、收集装备，闯过五片区域击败灰烬巨像的奇幻 RPG',
  cover: Cover,
  icon: Swords,
  colors: ['#ffd76a', '#a3302a'],
  board: { label: '最高战力', unit: '' },
  tags: ['action'],
  status: 'ready',
  load: () => import('./Dawnstar.vue'),
  plays: 0,
}
export default meta
