// 当前语言的长内容（攻略、首页介绍等）。只有简体中文、繁体中文、英文有；其他语言是 null，页面上不显示这一块。
// 每种语言约 20 KB（压缩后），按需加载，不拖慢首屏。
import { shallowRef, watch } from 'vue'
import { lang, type Lang } from '../i18n'
import type { Content } from './types'

const LOAD: Partial<Record<Lang, () => Promise<{ default: Content }>>> = {
  zh: () => import('./zh'),
  'zh-TW': () => import('./zh-TW'),
  en: () => import('./en'),
}

export const content = shallowRef<Content | null>(null)

watch(lang, async l => {
  content.value = null
  // 网络失败时不显示攻略，其他内容不受影响
  const mod = await LOAD[l]?.().catch(() => null)
  if (lang.value === l) content.value = mod?.default ?? null
}, { immediate: true })
