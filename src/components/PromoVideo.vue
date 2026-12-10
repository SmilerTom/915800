<!-- 首页宣传片：滚到这里自动静音循环预览，点一下从头有声播放，播完给「再看一遍 / 去玩游戏」。
     简繁中文放中文版，其他语言放英文版；小屏用 720p。视频在 public/video/，制作脚本在仓库外的 promo/v3/source/ -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Play, VolumeX, RotateCcw, Gamepad2 } from 'lucide-vue-next'
import { t, lang } from '../i18n'
import { trackEvent } from '../analytics'

type Mode = 'idle' | 'preview' | 'sound' | 'ended'

const frame = ref<HTMLElement>()
const video = ref<HTMLVideoElement>()
const mode = ref<Mode>('idle')

const base = import.meta.env.BASE_URL
// 目前只有中文版；英文版做好后（promo-en-*.mp4）改成：简繁中文用 zh，其他语言用 en
const vl = computed(() => (lang.value === 'zh' || lang.value === 'zh-TW' ? 'zh' : 'zh'))
const small = typeof matchMedia !== 'undefined' && matchMedia('(max-width: 900px)').matches
const src = computed(() => `${base}video/promo-${vl.value}-${small ? 720 : 1080}.mp4`)
const poster = computed(() => `${base}video/promo-${vl.value}.jpg`)

// 省流量模式或系统开了「减少动态效果」：不自动预览，只显示封面和播放键
const conn = typeof navigator !== 'undefined' ? (navigator as Navigator & { connection?: { saveData?: boolean } }).connection : undefined
const autoPreview = !conn?.saveData && !(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)

let ratio = 0
let io: IntersectionObserver | undefined

function preview() {
  const v = video.value
  if (!v || !autoPreview || mode.value !== 'idle') return
  v.muted = true
  v.loop = true
  v.play().then(() => { if (mode.value === 'idle') mode.value = 'preview' }).catch(() => {})
}

/** 从头有声播放。要在点击事件里同步调用，手机浏览器才允许出声 */
function playWithSound() {
  const v = video.value
  if (!v) return
  if (mode.value !== 'sound') v.currentTime = 0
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

/** 首屏「看宣传片」按钮调用：滚过来并开始有声播放 */
function start() {
  frame.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  playWithSound()
}
defineExpose({ start })

onMounted(() => {
  io = new IntersectionObserver(([e]) => {
    ratio = e.intersectionRatio
    const v = video.value
    if (!v) return
    if (ratio >= 0.35) {
      if (mode.value === 'idle') preview()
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
watch(src, async () => {
  mode.value = 'idle'
  await nextTick()
  if (ratio >= 0.35) preview()
})
</script>

<template>
  <section id="promo" class="promo wrap">
    <div class="promo__head">
      <span class="promo__eye">{{ t('promo.eyebrow') }}</span>
      <h2 class="promo__title">{{ t('promo.title') }}</h2>
      <p class="promo__sub">{{ t('promo.sub') }}</p>
    </div>

    <div ref="frame" class="promo__frame" :data-mode="mode">
      <video
        ref="video"
        :key="src"
        class="promo__video"
        :src="src"
        :poster="poster"
        :aria-label="t('promo.label')"
        :controls="mode === 'sound'"
        preload="none"
        muted
        playsinline
        @ended="onEnded"
      />

      <!-- 封面：大播放键 -->
      <button v-if="mode === 'idle'" type="button" class="promo__big" @click="playWithSound">
        <span class="promo__ring"><Play :size="34" fill="currentColor" /></span>
        <span class="promo__label">{{ t('promo.play') }}</span>
      </button>

      <!-- 静音预览：整块都能点，左下角提示开声音 -->
      <button v-else-if="mode === 'preview'" type="button" class="promo__cover" :aria-label="t('promo.play')" @click="playWithSound">
        <span class="promo__hint glass"><VolumeX :size="16" /> {{ t('promo.unmute') }}</span>
      </button>

      <!-- 播完 -->
      <div v-else-if="mode === 'ended'" class="promo__end">
        <button type="button" class="promo__btn glass" @click="playWithSound"><RotateCcw :size="18" /> {{ t('promo.replay') }}</button>
        <button type="button" class="promo__btn promo__btn--go" @click="toGames"><Gamepad2 :size="18" /> {{ t('promo.toGames') }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.promo { padding: 6px 0 20px; scroll-margin-top: 24px; }
.promo__head { text-align: center; max-width: 720px; margin: 0 auto 22px; }
.promo__eye { display: inline-block; font-size: 12.5px; font-weight: 700; letter-spacing: .28em; color: var(--accent); }
.promo__title { margin: 6px 0 0; font-size: clamp(24px, 3.4vw, 36px); font-weight: 900; line-height: 1.2; }
.promo__sub { margin: 8px 0 0; color: var(--muted); font-size: 15px; }

.promo__frame {
  position: relative; isolation: isolate;
  max-width: 1040px; margin: 0 auto; aspect-ratio: 16 / 9;
  border-radius: var(--radius); overflow: hidden; background: #07060f;
  box-shadow: 0 40px 120px -40px rgba(82, 39, 255, .7), 0 24px 60px -30px rgba(0, 0, 0, .8);
}
/* 渐变描边，和首页紫粉配色一致 */
.promo__frame::after {
  content: ''; position: absolute; inset: 0; z-index: 3; pointer-events: none;
  border-radius: inherit; padding: 1px;
  background: linear-gradient(120deg, rgba(82, 39, 255, .95), rgba(255, 159, 252, .75) 50%, rgba(177, 158, 239, .35));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}
.promo__video { display: block; width: 100%; height: 100%; object-fit: cover; background: #07060f; }

.promo__big {
  position: absolute; inset: 0; z-index: 2;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
  border: 0; cursor: pointer; color: #fff;
  background: radial-gradient(ellipse at center, rgba(7, 6, 15, .1), rgba(7, 6, 15, .5));
}
.promo__ring {
  width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; padding-left: 5px;
  background: linear-gradient(135deg, #5227ff, #ff9ffc);
  box-shadow: 0 0 0 8px rgba(255, 255, 255, .1), 0 18px 50px -10px rgba(255, 159, 252, .75);
  transition: transform .25s cubic-bezier(.2, .8, .2, 1);
}
.promo__big:hover .promo__ring { transform: scale(1.08); }
.promo__label { font-weight: 900; font-size: 16px; text-shadow: 0 2px 12px rgba(0, 0, 0, .7); }

.promo__cover { position: absolute; inset: 0; z-index: 2; border: 0; background: none; cursor: pointer; }
.promo__hint {
  position: absolute; left: 16px; bottom: 16px;
  display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 999px;
  font-size: 13.5px; font-weight: 700; color: #fff; transition: border-color .2s;
}
.promo__cover:hover .promo__hint { border-color: var(--line-strong); }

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
  .promo__frame { border-radius: 16px; }
  .promo__ring { width: 62px; height: 62px; }
  .promo__ring :deep(svg) { width: 26px; height: 26px; }
  .promo__hint { left: 10px; bottom: 10px; font-size: 12px; padding: 6px 11px; }
  .promo__btn { height: 40px; padding: 0 15px; font-size: 14px; }
}
</style>
