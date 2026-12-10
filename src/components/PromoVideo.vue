<!-- 首页首屏宣传片：页面加载完就静音循环预览，点一下从头有声播放，播完给「再看一遍 / 去玩游戏」。
     预览用无声小文件（promo-<lang>-preview.mp4，960×540），点了才换成带声音的 720p / 1080p。
     简繁中文放中文版，其他语言放英文版。视频在 public/video/，制作脚本在仓库外的 promo/v3/source/ -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Play, VolumeX, RotateCcw, Gamepad2 } from 'lucide-vue-next'
import { t, lang } from '../i18n'
import { trackEvent } from '../analytics'

type Mode = 'idle' | 'preview' | 'sound' | 'ended'

const frame = ref<HTMLElement>()
const video = ref<HTMLVideoElement>()
const mode = ref<Mode>('idle')

const base = import.meta.env.BASE_URL
const vl = computed(() => (lang.value === 'zh' || lang.value === 'zh-TW' ? 'zh' : 'en'))
const small = typeof matchMedia !== 'undefined' && matchMedia('(max-width: 900px)').matches
const previewSrc = computed(() => `${base}video/promo-${vl.value}-preview.mp4`)
const fullSrc = computed(() => `${base}video/promo-${vl.value}-${small ? 720 : 1080}.mp4`)
const poster = computed(() => `${base}video/promo-${vl.value}.jpg`)

// 省流量模式或系统开了「减少动态效果」：不自动预览，只显示封面和播放键
const conn = typeof navigator !== 'undefined' ? (navigator as Navigator & { connection?: { saveData?: boolean } }).connection : undefined
const autoPreview = !conn?.saveData && !(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)

let ratio = 0
let io: IntersectionObserver | undefined

/** 换视频文件。src 不交给 Vue 绑定：有声播放要在点击里同步换源再 play()，Vue 晚一拍重设 src 会把播放打断 */
function setSrc(s: string) {
  const v = video.value
  if (v && v.getAttribute('src') !== s) v.setAttribute('src', s)
}

/** 等页面其他资源加载完再开始预览，别跟首屏的脚本、字体抢带宽 */
function afterLoad(fn: () => void) {
  if (document.readyState === 'complete') fn()
  else window.addEventListener('load', () => setTimeout(fn, 300), { once: true })
}

function preview() {
  const v = video.value
  if (!v || !autoPreview || mode.value !== 'idle') return
  setSrc(previewSrc.value)
  v.muted = true
  v.loop = true
  v.play().then(() => { if (mode.value === 'idle') mode.value = 'preview' }).catch(() => {})
}

/** 从头有声播放。要在点击事件里同步调用，手机浏览器才允许出声 */
function playWithSound() {
  const v = video.value
  if (!v) return
  setSrc(fullSrc.value)
  v.currentTime = 0
  v.loop = false
  v.muted = false
  mode.value = 'sound'
  // 个别浏览器仍然拒绝有声播放时，退回静音播放，用户可以在控制条里开声音
  v.play().catch(() => { v.muted = true; v.play().catch(() => {}) })
  trackEvent('promo_play', { lang: vl.value })
}

function onEnded() {
  if (mode.value !== 'sound') return
  mode.value = 'ended'
  trackEvent('promo_complete', { lang: vl.value })
}

function toGames() {
  document.getElementById('games')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  setSrc(previewSrc.value) // preload="none"：只设地址，不会下载
  io = new IntersectionObserver(([e]) => {
    ratio = e.intersectionRatio
    const v = video.value
    if (!v) return
    if (ratio >= 0.35) {
      if (mode.value === 'idle') afterLoad(() => { if (ratio >= 0.35) preview() })
      else if (mode.value === 'preview') v.play().catch(() => {})
    } else if (ratio === 0 && (mode.value === 'preview' || mode.value === 'sound')) {
      // 完全滚出屏幕就暂停；有声播放的不自动续播，免得突然出声
      v.pause()
    }
  }, { threshold: [0, 0.35] })
  if (frame.value) io.observe(frame.value)
})
onBeforeUnmount(() => io?.disconnect())

// 切换语言：换成对应语言的视频，回到封面状态
watch(vl, () => {
  video.value?.pause()
  mode.value = 'idle'
  setSrc(previewSrc.value)
  if (ratio >= 0.35) preview()
})
</script>

<template>
  <div id="promo" ref="frame" class="promo" :data-mode="mode">
    <video
      ref="video"
      class="promo__video"
      :poster="poster"
      :aria-label="t('promo.label')"
      :controls="mode === 'sound'"
      preload="none"
      muted
      playsinline
      @ended="onEnded"
    />

    <!-- 封面：大播放键（省流量 / 减少动态效果，或预览还没开始） -->
    <button v-if="mode === 'idle'" type="button" class="promo__big" @click="playWithSound">
      <span class="promo__ring"><Play :size="30" fill="currentColor" /></span>
      <span class="promo__label">{{ t('promo.play') }}</span>
    </button>

    <!-- 静音预览：整块都能点，左下角提示开声音 -->
    <button v-else-if="mode === 'preview'" type="button" class="promo__cover" :aria-label="t('promo.play')" @click="playWithSound">
      <span class="promo__hint glass"><VolumeX :size="15" /> {{ t('promo.unmute') }}</span>
    </button>

    <!-- 播完 -->
    <div v-else-if="mode === 'ended'" class="promo__end">
      <button type="button" class="promo__btn glass" @click="playWithSound"><RotateCcw :size="18" /> {{ t('promo.replay') }}</button>
      <button type="button" class="promo__btn promo__btn--go" @click="toGames"><Gamepad2 :size="18" /> {{ t('promo.toGames') }}</button>
    </div>
  </div>
</template>

<style scoped>
.promo {
  position: relative; isolation: isolate;
  width: 100%; aspect-ratio: 16 / 9;
  border-radius: var(--radius); overflow: hidden; background: #07060f;
  box-shadow: 0 40px 120px -40px rgba(82, 39, 255, .75), 0 24px 60px -30px rgba(0, 0, 0, .8);
}
/* 渐变描边，和首页紫粉配色一致 */
.promo::after {
  content: ''; position: absolute; inset: 0; z-index: 3; pointer-events: none;
  border-radius: inherit; padding: 1px;
  background: linear-gradient(120deg, rgba(82, 39, 255, .95), rgba(255, 159, 252, .75) 50%, rgba(177, 158, 239, .35));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}
.promo__video { display: block; width: 100%; height: 100%; object-fit: cover; background: #07060f; }

.promo__big {
  position: absolute; inset: 0; z-index: 2;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  border: 0; cursor: pointer; color: #fff;
  background: radial-gradient(ellipse at center, rgba(7, 6, 15, .1), rgba(7, 6, 15, .5));
}
.promo__ring {
  width: 76px; height: 76px; border-radius: 50%; display: grid; place-items: center; padding-left: 5px;
  background: linear-gradient(135deg, #5227ff, #ff9ffc);
  box-shadow: 0 0 0 8px rgba(255, 255, 255, .1), 0 18px 50px -10px rgba(255, 159, 252, .75);
  transition: transform .25s cubic-bezier(.2, .8, .2, 1);
}
.promo__big:hover .promo__ring { transform: scale(1.08); }
.promo__label { font-weight: 900; font-size: 15px; text-shadow: 0 2px 12px rgba(0, 0, 0, .7); }

.promo__cover { position: absolute; inset: 0; z-index: 2; border: 0; background: none; cursor: pointer; }
.promo__hint {
  position: absolute; left: 14px; bottom: 14px;
  display: inline-flex; align-items: center; gap: 7px; padding: 7px 13px; border-radius: 999px;
  font-size: 13px; font-weight: 700; color: #fff; transition: border-color .2s, transform .2s;
}
.promo__cover:hover .promo__hint { border-color: var(--line-strong); transform: translateY(-1px); }

.promo__end {
  position: absolute; inset: 0; z-index: 2;
  display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap;
  background: rgba(7, 6, 15, .6); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
}
.promo__btn {
  display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 20px; border-radius: 999px;
  font-weight: 900; color: #fff; cursor: pointer; border: 1px solid var(--line-strong); transition: transform .2s;
}
.promo__btn:hover { transform: translateY(-2px); }
.promo__btn--go { background: linear-gradient(120deg, #5227ff, #ff9ffc); border-color: transparent; box-shadow: 0 12px 30px -10px rgba(255, 159, 252, .6); }

@media (max-width: 640px) {
  .promo { border-radius: 16px; }
  .promo__ring { width: 58px; height: 58px; }
  .promo__ring :deep(svg) { width: 24px; height: 24px; }
  .promo__hint { left: 9px; bottom: 9px; font-size: 12px; padding: 5px 10px; }
  .promo__btn { height: 40px; padding: 0 15px; font-size: 14px; }
}
</style>
