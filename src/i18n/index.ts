// 多语言：自动按浏览器语言 / 时区选，用户手动切换后记住
import { ref, watch } from 'vue'
// 简体中文和英文是兜底语言，直接打包；其他语言按需加载（每种约 30 KB，用户一般只看一种）
import zh from './locales/zh'
import en from './locales/en'

export type Messages = typeof zh
export type MsgKey = keyof Messages
export type Lang = 'zh' | 'zh-TW' | 'en' | 'ja' | 'ko' | 'es' | 'pt' | 'fr' | 'de' | 'ru'

export const LANGS: { code: Lang; label: string }[] = [
  { code: 'zh', label: '简体中文' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'ru', label: 'Русский' },
]

const DICT: Partial<Record<Lang, Messages>> = { zh, en }
const LOAD: Record<Exclude<Lang, 'zh' | 'en'>, () => Promise<{ default: Messages }>> = {
  'zh-TW': () => import('./locales/zh-TW'),
  ja: () => import('./locales/ja'),
  ko: () => import('./locales/ko'),
  es: () => import('./locales/es'),
  pt: () => import('./locales/pt'),
  fr: () => import('./locales/fr'),
  de: () => import('./locales/de'),
  ru: () => import('./locales/ru'),
}
/** 下载某种语言的翻译；失败时界面先用英文兜底 */
async function loadDict(l: Lang) {
  if (DICT[l]) return
  try { DICT[l] = (await LOAD[l as keyof typeof LOAD]()).default } catch { /* 网络失败：t() 会退回英文 */ }
}
const KEY = 'lang'

/** 浏览器语言代码 → 我们支持的语言 */
function fromTag(tag: string): Lang | null {
  const t = tag.toLowerCase()
  if (t.startsWith('zh')) {
    return /hant|tw|hk|mo/.test(t) ? 'zh-TW' : 'zh'
  }
  const base = t.split('-')[0]
  return (['en', 'ja', 'ko', 'es', 'pt', 'fr', 'de', 'ru'] as Lang[]).find(l => l === base) ?? null
}

/** 浏览器没给出支持的语言时，按时区猜（不需要查 IP） */
const TZ: Record<string, Lang> = {
  'Asia/Shanghai': 'zh', 'Asia/Chongqing': 'zh', 'Asia/Harbin': 'zh', 'Asia/Urumqi': 'zh',
  'Asia/Taipei': 'zh-TW', 'Asia/Hong_Kong': 'zh-TW', 'Asia/Macau': 'zh-TW',
  'Asia/Tokyo': 'ja', 'Asia/Seoul': 'ko', 'Europe/Moscow': 'ru',
  'Europe/Madrid': 'es', 'America/Mexico_City': 'es', 'America/Bogota': 'es', 'America/Argentina/Buenos_Aires': 'es',
  'America/Sao_Paulo': 'pt', 'Europe/Lisbon': 'pt', 'Europe/Paris': 'fr', 'Europe/Berlin': 'de', 'Europe/Vienna': 'de', 'Europe/Zurich': 'de',
}

/** 每种语言在网址里的前缀：简体中文是根目录，其余如 /en/ /zh-tw/ */
export const LANG_SLUG: Record<Lang, string> = {
  zh: '', 'zh-TW': 'zh-tw', en: 'en', ja: 'ja', ko: 'ko', es: 'es', pt: 'pt', fr: 'fr', de: 'de', ru: 'ru',
}
const SLUG_LANG = Object.fromEntries(Object.entries(LANG_SLUG).filter(([, v]) => v).map(([k, v]) => [v, k])) as Record<string, Lang>

/** 从网址第一段读语言；根目录返回 null */
export function langFromPath(path: string): Lang | null {
  const first = path.split('/').filter(Boolean)[0]?.toLowerCase()
  return (first && SLUG_LANG[first]) || null
}

/** 搜索引擎爬虫：不做自动切换，网址是什么语言就显示什么语言 */
export const isBot = typeof navigator !== 'undefined' && /bot|crawl|spider|slurp|mediapartners|lighthouse|bingpreview/i.test(navigator.userAgent)

function detect(): Lang {
  const fromUrl = langFromPath(location.pathname)
  if (fromUrl) return fromUrl
  if (isBot) return 'zh'
  const saved = localStorage.getItem(KEY) as Lang | null
  if (saved && LANGS.some(x => x.code === saved)) return saved
  for (const tag of navigator.languages ?? [navigator.language]) {
    const l = fromTag(tag)
    if (l) return l
  }
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  return TZ[tz] ?? 'en'
}

const first = detect()
// 首屏语言的翻译要在界面渲染前就绪（顶层 await：等它下载完，导入本模块的代码才继续执行）
await loadDict(first)
export const lang = ref<Lang>(first)

/** 切换语言：先下载翻译再切，避免界面先闪一下英文 */
let wanted: Lang = first
export async function setLang(l: Lang) {
  wanted = l
  localStorage.setItem(KEY, l)
  await loadDict(l)
  if (wanted === l) lang.value = l // 连续切换时只认最后一次
}

/** 取一句翻译；{name} 会被 params 替换 */
export function t(key: MsgKey, params?: Record<string, string | number>): string {
  let s: string = DICT[lang.value]?.[key] ?? en[key] ?? zh[key] ?? key
  if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

/** 取一组词（翻译里用 | 分隔） */
export const tl = (key: MsgKey) => t(key).split('|')

/** 按当前语言格式化数字 */
export const fmt = (n: number) => n.toLocaleString(lang.value)

// 页面语言跟着切换（标题和描述按页面设置，见 pageMeta.ts）
function applyDoc() {
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : lang.value
}
watch(lang, applyDoc)
applyDoc()
