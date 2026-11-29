// 分享：链接（系统分享 / 复制）+ 海报图（游戏名、成绩、二维码）
// 分享出去的网址带 ?s=l（链接）或 ?s=p（海报二维码），对方打开时上报 share_visit，用来算分享带来的访问
import { ref } from 'vue'
import type { Game } from './data/games'
import { trackEvent } from './analytics'
import { pathOf } from './router'
import { nickname } from './leaderboard'
import { drawQR } from './qr'
import { t, fmt } from './i18n'

export interface ShareReq {
  game: Game
  /** 要展示的成绩；没有就只分享游戏 */
  score?: number
  /** 成绩的说法，默认用游戏榜单的说法（最高分 / 功德…） */
  label?: string
  /** 分享的网址（挑战链接或游戏页） */
  url: string
  /** 是挑战链接：海报上写“来超过我” */
  challenge?: boolean
}

/** 当前打开的分享面板（App.vue 里挂着 ShareSheet） */
export const shareReq = ref<ShareReq | null>(null)

export function openShare(r: ShareReq) {
  shareReq.value = r
  trackEvent('share_open', { game_slug: r.game.slug, challenge: !!r.challenge, has_score: !!r.score })
}
export const closeShare = () => (shareReq.value = null)

export function gameUrl(slug: string) {
  return `${location.origin}${pathOf({ name: 'game', slug })}`
}

/** 给网址加上来源标记 s=l / s=p */
export function tagUrl(url: string, medium: 'l' | 'p') {
  const u = new URL(url)
  u.searchParams.set('s', medium)
  return u.toString()
}

export function shareText(r: ShareReq) {
  const b = r.game.board
  if (!r.score) return t('share.text', { game: r.game.title })
  return t('share.textScore', { game: r.game.title, label: r.label ?? b?.label ?? '', score: fmt(r.score), unit: b?.unit ?? '' })
}

// 对方从分享进来：上报一次，然后把 s= 从地址栏去掉（免得对方再分享时来源算错）
if (typeof window !== 'undefined') {
  const u = new URL(location.href)
  const s = u.searchParams.get('s')
  if (s === 'l' || s === 'p') {
    trackEvent('share_visit', { medium: s === 'p' ? 'poster' : 'link', page_path: u.pathname })
    u.searchParams.delete('s')
    history.replaceState(history.state, '', u.pathname + u.search + u.hash)
  }
}

/** 手机上弹系统分享，否则复制到剪贴板；都不行返回 'manual'，让用户自己复制 */
export async function shareLink(url: string, text: string): Promise<'shared' | 'copied' | 'manual'> {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text, url })
      return 'shared'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'manual'
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`)
    return 'copied'
  } catch {
    return 'manual'
  }
}

// ---------------------------------------------------------------- 海报
export const POSTER_W = 900
export const POSTER_H = 1200
const FONT = `'Noto Sans SC', system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif`
const NUM_FONT = `'Space Grotesk', ${FONT}`

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** 按宽度折行（中文按字、英文尽量按词），最多 maxLines 行，超出加省略号 */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number) {
  const tokens = text.match(/[A-Za-z0-9'’\-.,!?]+\s*|\s+|./gu) ?? []
  const lines: string[] = []
  let line = ''
  for (const tk of tokens) {
    if (ctx.measureText(line + tk).width > width && line) {
      lines.push(line.trimEnd())
      line = tk.trimStart()
      if (lines.length === maxLines) break
    } else line += tk
  }
  if (lines.length < maxLines && line) lines.push(line.trimEnd())
  else if (lines.length === maxLines && line) {
    let last = lines[maxLines - 1]
    while (last && ctx.measureText(last + '…').width > width) last = last.slice(0, -1)
    lines[maxLines - 1] = last + '…'
  }
  return lines
}

/** 字号从 size 往下缩，直到一行放得下 */
function fitFont(ctx: CanvasRenderingContext2D, text: string, width: number, size: number, weight: number, family: string, min = 28) {
  for (; size > min; size -= 2) {
    ctx.font = `${weight} ${size}px ${family}`
    if (ctx.measureText(text).width <= width) break
  }
  return size
}

/** 画海报，返回 PNG */
export async function renderPoster(r: ShareReq): Promise<Blob> {
  await document.fonts?.ready
  const W = POSTER_W, H = POSTER_H, PAD = 64
  const [c1, c2] = r.game.colors
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')!
  ctx.textBaseline = 'alphabetic'

  // 背景：深色底 + 两种游戏主题色的光晕
  ctx.fillStyle = '#0b0a16'
  ctx.fillRect(0, 0, W, H)
  const glow = (x: number, y: number, rad: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    ctx.globalAlpha = 1
  }
  glow(W * 0.85, 120, 620, c1, 0.55)
  glow(W * 0.1, H * 0.62, 640, c2, 0.4)
  // 点阵纹理
  ctx.fillStyle = 'rgba(255,255,255,.06)'
  for (let y = 24; y < H; y += 36) for (let x = 24; x < W; x += 36) ctx.fillRect(x, y, 3, 3)

  // 顶部：站名
  ctx.fillStyle = 'rgba(255,255,255,.72)'
  ctx.font = `700 30px ${FONT}`
  ctx.fillText(t('share.brand'), PAD, PAD + 30)
  // 色块标签
  const tagW = 14
  ctx.fillStyle = c1
  roundRect(ctx, W - PAD - tagW * 3 - 12, PAD + 8, tagW, tagW, 4); ctx.fill()
  ctx.fillStyle = c2
  roundRect(ctx, W - PAD - tagW * 2 - 6, PAD + 8, tagW, tagW, 4); ctx.fill()
  ctx.fillStyle = '#fff'
  roundRect(ctx, W - PAD - tagW, PAD + 8, tagW, tagW, 4); ctx.fill()

  // 游戏名 + 简介
  let y = 250
  const titleSize = fitFont(ctx, r.game.title, W - PAD * 2, 96, 900, FONT, 48)
  ctx.font = `900 ${titleSize}px ${FONT}`
  ctx.fillStyle = '#fff'
  ctx.fillText(r.game.title, PAD, y)
  y += 64
  ctx.font = `400 30px ${FONT}`
  ctx.fillStyle = 'rgba(235,230,255,.78)'
  for (const ln of wrap(ctx, r.game.desc, W - PAD * 2, 2)) {
    ctx.fillText(ln, PAD, y)
    y += 46
  }

  // 成绩卡片
  const cardY = 466, cardH = 360
  ctx.fillStyle = 'rgba(255,255,255,.07)'
  roundRect(ctx, PAD, cardY, W - PAD * 2, cardH, 36); ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,.14)'
  ctx.lineWidth = 2
  roundRect(ctx, PAD + 1, cardY + 1, W - PAD * 2 - 2, cardH - 2, 35); ctx.stroke()

  const inner = PAD + 44
  if (r.score && r.score > 0) {
    const label = r.label ?? r.game.board?.label ?? ''
    ctx.font = `700 32px ${FONT}`
    ctx.fillStyle = 'rgba(235,230,255,.75)'
    ctx.fillText(label, inner, cardY + 76)

    const num = fmt(r.score)
    const unit = r.game.board?.unit ?? ''
    ctx.font = `700 40px ${FONT}`
    const unitW = unit ? ctx.measureText(unit).width + 12 : 0
    const numSize = fitFont(ctx, num, W - PAD * 2 - 88 - unitW, 150, 700, NUM_FONT, 60)
    ctx.font = `700 ${numSize}px ${NUM_FONT}`
    const grad = ctx.createLinearGradient(inner, 0, inner + ctx.measureText(num).width, 0)
    grad.addColorStop(0, '#ffffff')
    grad.addColorStop(1, '#ffd76a')
    ctx.fillStyle = grad
    const baseY = cardY + 76 + 40 + numSize * 0.78
    ctx.fillText(num, inner, baseY)
    if (unit) {
      const nw = ctx.measureText(num).width
      ctx.font = `700 40px ${FONT}`
      ctx.fillStyle = '#ffd76a'
      ctx.fillText(unit, inner + nw + 12, baseY)
    }
    ctx.font = `700 34px ${FONT}`
    ctx.fillStyle = r.challenge ? '#ffd76a' : 'rgba(235,230,255,.85)'
    const foot = r.challenge ? t('share.beatMe', { nick: nickname.value }) : `— ${nickname.value}`
    ctx.fillText(wrap(ctx, foot, W - PAD * 2 - 88, 1)[0] ?? '', inner, cardY + cardH - 44)
  } else {
    ctx.font = `900 64px ${FONT}`
    ctx.fillStyle = '#fff'
    ctx.fillText(t('share.free'), inner, cardY + 150)
    ctx.font = `400 32px ${FONT}`
    ctx.fillStyle = 'rgba(235,230,255,.78)'
    let yy = cardY + 220
    for (const ln of wrap(ctx, t('share.invite'), W - PAD * 2 - 88, 2)) {
      ctx.fillText(ln, inner, yy)
      yy += 46
    }
  }

  // 底部白卡：二维码 + 说明
  const qrCardY = 860, qrCardH = H - qrCardY - PAD
  ctx.fillStyle = '#fff'
  roundRect(ctx, PAD, qrCardY, W - PAD * 2, qrCardH, 36); ctx.fill()
  const qrBox = qrCardH - 48
  const qrX = W - PAD - 24 - qrBox, qrY = qrCardY + 24
  drawQR(ctx, tagUrl(r.url, 'p'), qrX + 10, qrY + 10, qrBox - 20, '#14122a')

  const tx = PAD + 44, tw = qrX - tx - 24
  ctx.fillStyle = '#14122a'
  const scanSize = fitFont(ctx, t('share.scan'), tw, 46, 900, FONT, 28)
  ctx.font = `900 ${scanSize}px ${FONT}`
  ctx.fillText(t('share.scan'), tx, qrCardY + 96)
  ctx.font = `400 26px ${FONT}`
  ctx.fillStyle = '#5b5775'
  let ty = qrCardY + 140
  for (const ln of wrap(ctx, t('share.scanSub'), tw, 2)) {
    ctx.fillText(ln, tx, ty)
    ty += 36
  }
  ctx.font = `700 28px ${NUM_FONT}`
  ctx.fillStyle = '#5227FF'
  ctx.fillText(location.host || '915800.xyz', tx, qrCardY + qrCardH - 40)

  return new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'))
}
