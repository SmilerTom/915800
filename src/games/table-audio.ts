// 牌桌类游戏共用的声音：真人配音（public/audio/<包>/ 里的音频精灵）+ 合成的实物音效（麻将碰撞、发牌、筹码）
// 配音用 macOS 系统语音录制，每个声音一个 mp3，index.json 记录每句台词的起点和时长

type Index = Record<string, Record<string, [number, number]>>

export function createTableAudio(pack: string) {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let muted = false
  let index: Promise<Index | null> | null = null
  const bufs = new Map<string, Promise<AudioBuffer | null>>()
  let noise: AudioBuffer | null = null
  const base = `${import.meta.env.BASE_URL}audio/${pack}/`

  function ac() {
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = 0.9
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  }
  const out = () => { ac(); return master! }

  function loadIndex() {
    index ??= fetch(base + 'index.json').then(r => (r.ok ? r.json() : null)).catch(() => null)
    return index
  }
  function load(id: string) {
    let p = bufs.get(id)
    if (!p) {
      p = fetch(`${base}${id}.mp3`)
        .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then(b => ac().decodeAudioData(b))
        .catch(() => null)
      bufs.set(id, p)
    }
    return p
  }

  /** 让某个声音说一句台词，返回这句的时长（秒）；没加载好或静音时返回 0 */
  async function say(id: string, key: string, vol = 1) {
    if (muted) return 0
    const [idx, buf] = await Promise.all([loadIndex(), load(id)])
    const seg = idx?.[id]?.[key]
    if (!buf || !seg || muted) return 0
    const a = ac()
    const src = a.createBufferSource()
    const g = a.createGain()
    g.gain.value = vol
    src.buffer = buf
    src.connect(g).connect(out())
    src.start(0, seg[0], seg[1])
    return seg[1]
  }
  function preload(ids: string[]) { loadIndex(); ids.forEach(load) }

  // ---------------------------------------------------------------- 合成音效
  function noiseBuf() {
    if (!noise) {
      const a = ac()
      noise = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate)
      const d = noise.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    return noise
  }
  function burst(at: number, dur: number, type: BiquadFilterType, freq: number, q: number, vol: number) {
    const a = ac()
    const s = a.createBufferSource()
    s.buffer = noiseBuf()
    const f = a.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    const g = a.createGain()
    g.gain.setValueAtTime(vol, at)
    g.gain.exponentialRampToValueAtTime(0.001, at + dur)
    s.connect(f).connect(g).connect(out())
    s.start(at, Math.random() * 0.3, dur + 0.02)
  }
  function ping(at: number, f1: number, f2: number, dur: number, type: OscillatorType, vol: number) {
    const a = ac()
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = type
    o.frequency.setValueAtTime(f1, at)
    o.frequency.exponentialRampToValueAtTime(f2, at + dur)
    g.gain.setValueAtTime(vol, at)
    g.gain.exponentialRampToValueAtTime(0.001, at + dur)
    o.connect(g).connect(out())
    o.start(at)
    o.stop(at + dur + 0.02)
  }
  const now = () => ac().currentTime
  const jit = (x: number) => x * (0.9 + Math.random() * 0.2)

  const sfx = {
    /** 麻将牌落在桌上：清脆的“咔” */
    clack(vol = 1) {
      if (muted) return
      const t = now()
      burst(t, 0.05, 'bandpass', jit(2600), 1.4, 0.9 * vol)
      ping(t, jit(1500), 900, 0.045, 'triangle', 0.22 * vol)
      ping(t, 170, 110, 0.07, 'sine', 0.35 * vol)
    },
    /** 碰、杠、胡时把牌拍在桌上 */
    slam() {
      if (muted) return
      const t = now()
      burst(t, 0.12, 'bandpass', 1800, 0.9, 1.1)
      burst(t + 0.015, 0.06, 'bandpass', 3200, 1.6, 0.6)
      ping(t, 120, 60, 0.18, 'sine', 0.7)
      ping(t, 1100, 700, 0.07, 'triangle', 0.25)
    },
    /** 摸牌：轻轻一推 */
    slide() {
      if (muted) return
      burst(now(), 0.09, 'bandpass', 1200, 0.7, 0.25)
    },
    /** 发一张扑克牌 */
    flick() {
      if (muted) return
      const t = now()
      burst(t, 0.035, 'highpass', jit(3500), 0.8, 0.55)
      burst(t + 0.01, 0.05, 'bandpass', 900, 0.8, 0.18)
    },
    /** 筹码碰撞，n 越大越响 */
    chips(n = 3) {
      if (muted) return
      const t = now()
      for (let k = 0; k < n; k++) {
        const at = t + k * jit(0.04)
        ping(at, jit(4300), 3900, 0.07, 'sine', 0.09)
        ping(at, jit(6200), 5600, 0.05, 'sine', 0.05)
        burst(at, 0.015, 'highpass', 5000, 0.7, 0.25)
      }
    },
    /** 洗牌 */
    shuffle() {
      if (muted) return
      const t = now()
      for (let k = 0; k < 14; k++) burst(t + k * 0.028, 0.03, 'highpass', jit(3000), 0.7, 0.3)
    },
    /** 敲一下桌子（过牌） */
    knock() {
      if (muted) return
      const t = now()
      ping(t, 160, 90, 0.09, 'sine', 0.5)
      burst(t, 0.03, 'lowpass', 700, 0.7, 0.4)
      ping(t + 0.12, 150, 85, 0.09, 'sine', 0.4)
      burst(t + 0.12, 0.03, 'lowpass', 700, 0.7, 0.3)
    },
    /** 赢了：亮晶晶的上行琶音 */
    win() {
      if (muted) return
      const t = now();
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => {
        ping(t + i * 0.07, f, f, 0.5, 'triangle', 0.12)
        ping(t + i * 0.07 + 0.09, f * 2, f * 2, 0.3, 'sine', 0.03)
      })
    },
    /** 输了：低沉的下行 */
    lose() {
      if (muted) return
      const t = now()
      ping(t, 392, 330, 0.35, 'triangle', 0.12)
      ping(t + 0.25, 311, 220, 0.5, 'triangle', 0.12)
    },
  }

  return {
    say,
    preload,
    sfx,
    get muted() { return muted },
    set muted(v: boolean) { muted = v },
    close() { ctx?.close().catch(() => {}); ctx = null },
  }
}
