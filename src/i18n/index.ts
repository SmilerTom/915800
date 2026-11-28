// 多语言：自动按浏览器语言 / 时区选，用户手动切换后记住
import { ref, watch } from 'vue'
import zh from './locales/zh'
import zhTW from './locales/zh-TW'
import en from './locales/en'
import ja from './locales/ja'
import ko from './locales/ko'
import es from './locales/es'
import pt from './locales/pt'
import fr from './locales/fr'
import de from './locales/de'
import ru from './locales/ru'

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

const DICT: Record<Lang, Messages> = { zh, 'zh-TW': zhTW, en, ja, ko, es, pt, fr, de, ru }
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
  if (saved && saved in DICT) return saved
  for (const tag of navigator.languages ?? [navigator.language]) {
    const l = fromTag(tag)
    if (l) return l
  }
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  return TZ[tz] ?? 'en'
}

export const lang = ref<Lang>(detect())

export function setLang(l: Lang) {
  lang.value = l
  localStorage.setItem(KEY, l)
}

/** 取一句翻译；{name} 会被 params 替换 */
export function t(key: MsgKey, params?: Record<string, string | number>): string {
  let s: string = DICT[lang.value][key] ?? en[key] ?? zh[key] ?? key
  if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

/** 取一组词（翻译里用 | 分隔） */
export const tl = (key: MsgKey) => t(key).split('|')

/** 按当前语言格式化数字 */
export const fmt = (n: number) => n.toLocaleString(lang.value)

// 页面语言、标题、描述跟着切换
function applyDoc() {
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : lang.value
  document.title = t('site.title')
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('site.desc'))
}
watch(lang, applyDoc)
applyDoc()
