import type { Component } from 'vue'
import {
  Cat, Bot, Trophy, Footprints, Camera, Droplets, Disc3, Target, Crosshair, Rocket, Moon,
  Bird, Fish, Sparkles, Soup, Orbit, Scissors, Shapes, Dices, Brush, Pizza, Cake, Timer,
  Puzzle, Gamepad2, Music, Snowflake, Ghost, Zap, Flame,
} from 'lucide-vue-next'

export type Tag = 'versus' | 'ranking' | 'make' | 'image'

export interface Game {
  slug: string
  title: string
  desc: string
  icon: Component
  /** 占位图标的渐变色 */
  colors: [string, string]
  tags: Tag[]
  /** 越大越新 */
  added: number
  /** 占位用的人气值，接入统计后替换 */
  plays: number
}

export const TAGS: { key: '' | Tag; label: string }[] = [
  { key: '', label: '全部' },
  { key: 'versus', label: '对战' },
  { key: 'ranking', label: '排行榜' },
  { key: 'make', label: '创作' },
  { key: 'image', label: '图片' },
]

export const TAG_LABEL: Record<Tag, string> = {
  versus: '对战', ranking: '排行榜', make: '创作', image: '图片',
}

const raw: Omit<Game, 'added'>[] = [
  { slug: 'cat-bakery', title: '猫猫面包房', desc: '用肉垫揉面团，烤出一炉会喵喵叫的面包', icon: Cat, colors: ['#ff9a8b', '#ff6a88'], tags: ['make'], plays: 9120 },
  { slug: 'robo-brush', title: '机器人书法', desc: '遥控机器人在巨大宣纸上写下你的名字', icon: Bot, colors: ['#5ee7df', '#7f7fd5'], tags: ['make'], plays: 5400 },
  { slug: 'pixel-cup', title: '像素世界杯', desc: '两台小机器人抢一颗球，先进三球获胜', icon: Trophy, colors: ['#f6d365', '#fda085'], tags: ['versus'], plays: 12800 },
  { slug: 'keepy-uppy', title: '颠球大师', desc: '拖动双脚把球一直颠在空中，看你能撑多久', icon: Footprints, colors: ['#84fab0', '#8fd3f4'], tags: ['ranking'], plays: 15200 },
  { slug: 'group-selfie', title: '全员睁眼', desc: '在所有人都睁着眼的瞬间按下快门', icon: Camera, colors: ['#a18cd1', '#fbc2eb'], tags: ['ranking'], plays: 7300 },
  { slug: 'muddy-wash', title: '泥巴洗车场', desc: '拿水枪把泥猴一样的小车冲得锃亮', icon: Droplets, colors: ['#4facfe', '#00f2fe'], tags: [], plays: 4100 },
  { slug: 'pin-wheel', title: '钉子轮盘', desc: '插钉子圈地盘，押注小球最后落在谁家', icon: Disc3, colors: ['#fa709a', '#fee140'], tags: ['versus'], plays: 6600 },
  { slug: 'slingshot', title: '超级弹弓', desc: '拉满弹弓，击退一波又一波来袭的果冻怪', icon: Target, colors: ['#ff0844', '#ffb199'], tags: ['ranking'], plays: 11000 },
  { slug: 'plate-break', title: '摔盘子', desc: '扔球砸盘子，砸中的位置不同碎法也不同', icon: Crosshair, colors: ['#e0c3fc', '#8ec5fc'], tags: [], plays: 3900 },
  { slug: 'rocket-lab', title: '火箭工坊', desc: '自由拼装零件造火箭，挑战飞出大气层', icon: Rocket, colors: ['#667eea', '#764ba2'], tags: ['make', 'ranking'], plays: 13400 },
  { slug: 'late-again', title: '又睡过头了', desc: '闹钟没响！三分钟内冲到公司打卡', icon: Moon, colors: ['#30cfd0', '#330867'], tags: [], plays: 2800 },
  { slug: 'pelican', title: '大嘴鹈鹕', desc: '张开大嘴把飞来的东西一口吞下', icon: Bird, colors: ['#f093fb', '#f5576c'], tags: ['ranking'], plays: 8800 },
  { slug: 'sushi-kanji', title: '寿司茶杯', desc: '在寿司店的茶杯上找到题目里的鱼字', icon: Fish, colors: ['#43e97b', '#38f9d7'], tags: [], plays: 3300 },
  { slug: 'star-maker', title: '星座制造机', desc: '连接夜空中的星星，创造只属于你的星座', icon: Sparkles, colors: ['#0ba360', '#3cba92'], tags: ['make'], plays: 4700 },
  { slug: 'hotpot', title: '火锅舞蹈培训', desc: '跟着前辈跳拉面舞，最后看录像对答案', icon: Soup, colors: ['#ff5858', '#f09819'], tags: ['versus'], plays: 6100 },
  { slug: 'swingby', title: '引力快递', desc: '借助行星引力弯曲轨道，把包裹送给外星人', icon: Orbit, colors: ['#3a1c71', '#d76d77'], tags: ['ranking'], plays: 5200 },
  { slug: 'cookie-cut', title: '图片抠糖', desc: '把任意图片变成椪糖，看你能不能完整抠出', icon: Scissors, colors: ['#fccb90', '#d57eeb'], tags: ['image', 'make'], plays: 9900 },
  { slug: 'xo-cat', title: '和猫下棋', desc: '圆圈叉叉三角方块，连成一线就赢了猫', icon: Shapes, colors: ['#96fbc4', '#f9f586'], tags: ['versus'], plays: 4300 },
  { slug: 'dumpling', title: '最后一个饺子', desc: '转动圆桌，吃到最后一个饺子的人获胜', icon: Dices, colors: ['#fdfbfb', '#a6c1ee'], tags: ['versus'], plays: 7700 },
  { slug: 'modern-art', title: '现代艺术生成器', desc: '随手一划就是当代艺术，裱进画框挂起来', icon: Brush, colors: ['#ff9a9e', '#fad0c4'], tags: ['make', 'image'], plays: 3600 },
  { slug: 'pizza-dough', title: '图片披萨', desc: '把照片抻成披萨饼皮，再送进烤箱', icon: Pizza, colors: ['#f83600', '#f9d423'], tags: ['image'], plays: 5800 },
  { slug: 'cake-three', title: '蛋糕三等分', desc: '一刀一刀切蛋糕，能不能刚好分成三份', icon: Cake, colors: ['#ffecd2', '#fcb69f'], tags: ['ranking'], plays: 10100 },
  { slug: 'brim-pour', title: '表面张力', desc: '倒到杯口刚好不溢出，多一滴都算输', icon: Timer, colors: ['#89f7fe', '#66a6ff'], tags: ['ranking'], plays: 8200 },
  { slug: 'jelly-photo', title: '图片果冻', desc: '把喜欢的图片抠出来，变成 Q 弹果冻', icon: Puzzle, colors: ['#c471f5', '#fa71cd'], tags: ['image', 'make'], plays: 6900 },
  { slug: 'two-doors', title: '二选一', desc: '两扇门只有一扇是对的，一直选下去', icon: Gamepad2, colors: ['#48c6ef', '#6f86d6'], tags: ['ranking'], plays: 14100 },
  { slug: 'sing-face', title: '会唱歌的脸', desc: '上传一张脸，让它用合成音给你唱首歌', icon: Music, colors: ['#ee9ca7', '#ffdde1'], tags: ['image'], plays: 7000 },
  { slug: 'ice-face', title: '冰上拼脸', desc: '在冰面上滑动五官，给无脸人拼一张脸', icon: Snowflake, colors: ['#a1c4fd', '#c2e9fb'], tags: ['versus'], plays: 3100 },
  { slug: 'dont-whack', title: '别打地鼠', desc: '地鼠一个都别打，只准打冒出来的人', icon: Ghost, colors: ['#d4fc79', '#96e6a1'], tags: ['ranking'], plays: 9400 },
  { slug: 'pedal-power', title: '人力发电', desc: '疯狂蹬踏板，给各种奇怪的机器供电', icon: Zap, colors: ['#f7971e', '#ffd200'], tags: ['ranking'], plays: 4900 },
  { slug: 'spicy-250', title: '麻辣烫 250g', desc: '往碗里丢食材，挑战刚好 250 克', icon: Flame, colors: ['#e65c00', '#f9d423'], tags: ['ranking'], plays: 11800 },
]

// 列表顺序 = 新到旧
export const GAMES: Game[] = raw.map((g, i) => ({ ...g, added: raw.length - i }))
