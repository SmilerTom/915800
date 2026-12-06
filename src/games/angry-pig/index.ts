import { PiggyBank } from 'lucide-vue-next'
import type { GameMeta } from '../../data/games'
import Cover from './Cover.vue'

const meta: GameMeta = {
  slug: 'angry-pig',
  title: '愤怒的猪',
  desc: '拉弹弓发射小猪，借助地形撞塌堡垒，把躲在里面的坏蛋全部打下来',
  cover: Cover,
  icon: PiggyBank,
  colors: ['#ff9aa8', '#c23a4e'],
  board: { label: '最高分', unit: '分' },
  tags: ['action'],
  status: 'ready',
  load: () => import('./AngryPig.vue'),
  plays: 0,
}
export default meta
