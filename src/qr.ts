// 极简二维码生成器（不引第三方库）：字节模式、纠错等级 M、版本 1–10（最多 213 字节，网址足够用）
// 按 ISO/IEC 18004 实现：数据编码 → Reed-Solomon 纠错 → 交错 → 放置 → 选掩码 → 格式/版本信息
// 返回 size×size 的布尔矩阵，true = 深色

// 版本 1–10，纠错 M：[每块纠错码字数, 第一组块数, 第一组每块数据码字, 第二组块数, 第二组每块数据码字]
const BLOCKS: [number, number, number, number, number][] = [
  [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0],
  [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44],
]
const ALIGN: number[][] = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]]

// ---------------------------------------------------------------- GF(256) 与 Reed-Solomon
const EXP = new Uint8Array(512)
const LOG = new Uint8Array(256)
{
  let x = 1
  for (let i = 0; i < 255; i++) {
    EXP[i] = x
    LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]
}
const mul = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0)

function rsGenerator(deg: number) {
  let g = [1]
  for (let i = 0; i < deg; i++) {
    const next = new Array(g.length + 1).fill(0)
    for (let j = 0; j < g.length; j++) {
      next[j] ^= g[j]
      next[j + 1] ^= mul(g[j], EXP[i])
    }
    g = next
  }
  return g // 首项系数 1，长度 deg+1
}

function rsRemainder(data: number[], deg: number) {
  const gen = rsGenerator(deg)
  const res = new Array(deg).fill(0)
  for (const b of data) {
    const f = b ^ res.shift()!
    res.push(0)
    for (let i = 0; i < deg; i++) res[i] ^= mul(gen[i + 1], f)
  }
  return res
}

// ---------------------------------------------------------------- 编码
function encodeData(bytes: Uint8Array, ver: number) {
  const [, n1, d1, n2, d2] = BLOCKS[ver - 1]
  const capacity = n1 * d1 + n2 * d2
  const bits: number[] = []
  const put = (v: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((v >>> i) & 1) }
  put(0b0100, 4)
  put(bytes.length, ver < 10 ? 8 : 16)
  bytes.forEach(b => put(b, 8))
  put(0, Math.min(4, capacity * 8 - bits.length))
  while (bits.length % 8) bits.push(0)
  const out: number[] = []
  for (let i = 0; i < bits.length; i += 8) out.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0))
  for (let pad = 0xec; out.length < capacity; pad ^= 0xec ^ 0x11) out.push(pad)
  return out
}

function interleave(data: number[], ver: number) {
  const [ec, n1, d1, n2, d2] = BLOCKS[ver - 1]
  const blocks: number[][] = []
  let k = 0
  for (let i = 0; i < n1 + n2; i++) {
    const len = i < n1 ? d1 : d2
    blocks.push(data.slice(k, k + len))
    k += len
  }
  const ecs = blocks.map(b => rsRemainder(b, ec))
  const out: number[] = []
  const maxLen = Math.max(d1, d2)
  for (let i = 0; i < maxLen; i++) for (const b of blocks) if (i < b.length) out.push(b[i])
  for (let i = 0; i < ec; i++) for (const e of ecs) out.push(e[i])
  return out
}

// ---------------------------------------------------------------- 矩阵
export function makeQR(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text)
  let ver = 1
  for (; ver <= 10; ver++) {
    const [, n1, d1, n2, d2] = BLOCKS[ver - 1]
    const headerBits = 4 + (ver < 10 ? 8 : 16)
    if (headerBits + bytes.length * 8 <= (n1 * d1 + n2 * d2) * 8) break
  }
  if (ver > 10) throw new Error('text too long for QR')

  const size = ver * 4 + 17
  const mods: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false))
  const fn: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false))
  const set = (x: number, y: number, dark: boolean) => { mods[y][x] = dark; fn[y][x] = true }

  // 定位图形 + 分隔符
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy
      if (x < 0 || y < 0 || x >= size || y >= size) continue
      const d = Math.max(Math.abs(dx), Math.abs(dy))
      set(x, y, d !== 2 && d !== 4)
    }
  }
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4)
  // 时序图形
  for (let i = 0; i < size; i++) {
    if (!fn[6][i]) set(i, 6, i % 2 === 0)
    if (!fn[i][6]) set(6, i, i % 2 === 0)
  }
  // 校正图形
  const al = ALIGN[ver - 1]
  for (const ay of al) for (const ax of al) {
    if ((ax === 6 && ay === 6) || (ax === 6 && ay === al[al.length - 1]) || (ax === al[al.length - 1] && ay === 6)) continue
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
  }
  // 先占住格式 / 版本信息的位置
  drawFormat(0)
  drawVersion()

  // 放数据（从右下角开始，两列一组之字形）
  const code = interleave(encodeData(bytes, ver), ver)
  let bit = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const upward = ((right + 1) & 2) === 0
        const y = upward ? size - 1 - vert : vert
        if (fn[y][x]) continue
        if (bit < code.length * 8) mods[y][x] = ((code[bit >>> 3] >>> (7 - (bit & 7))) & 1) === 1
        bit++
      }
    }
  }

  // 选罚分最低的掩码
  let best = 0, bestScore = Infinity
  for (let m = 0; m < 8; m++) {
    applyMask(m)
    drawFormat(m)
    const s = penalty()
    if (s < bestScore) { bestScore = s; best = m }
    applyMask(m) // 异或两次 = 还原
  }
  applyMask(best)
  drawFormat(best)
  return mods

  function drawFormat(mask: number) {
    const data = (0b00 << 3) | mask // 纠错等级 M = 00
    let rem = data
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const bits = ((data << 10) | rem) ^ 0x5412
    const b = (i: number) => ((bits >>> i) & 1) === 1
    for (let i = 0; i <= 5; i++) set(8, i, b(i))
    set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8))
    for (let i = 9; i < 15; i++) set(14 - i, 8, b(i))
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, b(i))
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, b(i))
    set(8, size - 8, true) // 固定的深色模块
  }

  function drawVersion() {
    if (ver < 7) return
    let rem = ver
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bits = (ver << 12) | rem
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1
      const a = size - 11 + (i % 3), b = Math.floor(i / 3)
      set(a, b, dark); set(b, a, dark)
    }
  }

  function applyMask(m: number) {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (fn[y][x]) continue
      let inv: boolean
      switch (m) {
        case 0: inv = (x + y) % 2 === 0; break
        case 1: inv = y % 2 === 0; break
        case 2: inv = x % 3 === 0; break
        case 3: inv = (x + y) % 3 === 0; break
        case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break
        case 5: inv = ((x * y) % 2) + ((x * y) % 3) === 0; break
        case 6: inv = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; break
        default: inv = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
      }
      if (inv) mods[y][x] = !mods[y][x]
    }
  }

  function penalty() {
    let score = 0
    const at = (x: number, y: number, horiz: boolean) => (horiz ? mods[y][x] : mods[x][y])
    for (const horiz of [true, false]) {
      for (let a = 0; a < size; a++) {
        // 规则 1：连续同色 ≥5
        let run = 1
        for (let b = 1; b < size; b++) {
          if (at(b, a, horiz) === at(b - 1, a, horiz)) {
            run++
            if (run === 5) score += 3
            else if (run > 5) score++
          } else run = 1
        }
        // 规则 3：类似定位图形 1011101 且一侧有 4 个浅色
        for (let b = 0; b + 10 < size; b++) {
          const p = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0].every((v, i) => at(b + i, a, horiz) === (v === 1))
          const q = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1].every((v, i) => at(b + i, a, horiz) === (v === 1))
          if (p || q) score += 40
        }
      }
    }
    // 规则 2：2×2 同色块
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
      const c = mods[y][x]
      if (c === mods[y][x + 1] && c === mods[y + 1][x] && c === mods[y + 1][x + 1]) score += 3
    }
    // 规则 4：深色比例偏离 50%
    let dark = 0
    for (const row of mods) for (const v of row) if (v) dark++
    score += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10
    return score
  }
}

/** 把二维码画到 canvas 上：(x, y) 左上角，w 宽度（含 4 格静区由调用方自己留） */
export function drawQR(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, color = '#000') {
  const m = makeQR(text)
  const cell = w / m.length
  ctx.fillStyle = color
  for (let r = 0; r < m.length; r++) for (let c = 0; c < m.length; c++) {
    // 稍微多画一点点，避免缩放后格子之间出现细缝
    if (m[r][c]) ctx.fillRect(x + c * cell, y + r * cell, cell + 0.5, cell + 0.5)
  }
}
