// 圣诞特效的开关：每年 12 月 10 日到次年 1 月 3 日出现，默认开，访客关掉后记住。
// 过了季节特效和开关按钮都不显示，不用改代码。
import { computed, ref, watch } from 'vue'

export function inSeason(d = new Date()) {
  const m = d.getMonth() + 1, day = d.getDate()
  return (m === 12 && day >= 10) || (m === 1 && day <= 3)
}

const KEY = 'xmas'
function load() {
  try { return localStorage.getItem(KEY) !== 'off' } catch { return true }
}

export const season = inSeason()
export const xmasOn = ref(load())
/** 现在要不要显示特效 */
export const xmas = computed(() => season && xmasOn.value)
watch(xmasOn, v => {
  try { localStorage.setItem(KEY, v ? 'on' : 'off') } catch { /* 隐私模式等 */ }
})
