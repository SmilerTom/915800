<!-- 分享面板：海报预览 + 保存图片 / 分享图片 / 发送链接。由 share.ts 的 openShare() 打开，挂在 App.vue -->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, nextTick } from 'vue'
import { X, Download, Image as ImageIcon, Link2, Check } from 'lucide-vue-next'
import { shareReq, closeShare, renderPoster, shareLink, shareText, tagUrl } from '../share'
import { trackEvent } from '../analytics'
import { t } from '../i18n'

const req = computed(() => shareReq.value)
const img = ref('')
const blob = ref<Blob | null>(null)
const failed = ref(false)
const linkState = ref<'idle' | 'shared' | 'copied' | 'manual'>('idle')
const imgState = ref<'idle' | 'saved' | 'shared'>('idle')
const panel = ref<HTMLElement | null>(null)
let opener: Element | null = null

// 手机上能直接分享图片文件（微信内置浏览器等不行，就只给“保存”）
const canShareFile = ref(false)
const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

watch(req, async r => {
  if (img.value) URL.revokeObjectURL(img.value)
  img.value = ''
  blob.value = null
  failed.value = false
  linkState.value = 'idle'
  imgState.value = 'idle'
  if (!r) {
    (opener as HTMLElement | null)?.focus?.()
    return
  }
  opener = document.activeElement
  nextTick(() => panel.value?.focus())
  try {
    const b = await renderPoster(r)
    if (shareReq.value !== r) return // 生成期间换了 / 关了
    blob.value = b
    img.value = URL.createObjectURL(b)
    const f = new File([b], fileName(), { type: 'image/png' })
    canShareFile.value = coarse && !!navigator.canShare?.({ files: [f] })
  } catch {
    failed.value = true
  }
})
onBeforeUnmount(() => img.value && URL.revokeObjectURL(img.value))

const fileName = () => `915800-${req.value?.game.slug ?? 'share'}.png`

function save() {
  if (!img.value || !req.value) return
  const a = document.createElement('a')
  a.href = img.value
  a.download = fileName()
  document.body.appendChild(a)
  a.click()
  a.remove()
  imgState.value = 'saved'
  trackEvent('share_poster', { game_slug: req.value.game.slug, method: 'save' })
}

async function shareImage() {
  if (!blob.value || !req.value) return
  try {
    await navigator.share({ files: [new File([blob.value], fileName(), { type: 'image/png' })], text: shareText(req.value) })
    imgState.value = 'shared'
    trackEvent('share_poster', { game_slug: req.value.game.slug, method: 'share' })
  } catch { /* 用户取消 */ }
}

async function sendLink() {
  const r = req.value
  if (!r) return
  linkState.value = await shareLink(tagUrl(r.url, 'l'), shareText(r))
  trackEvent('share_link', { game_slug: r.game.slug, method: linkState.value, challenge: !!r.challenge })
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') closeShare()
}
</script>

<template>
  <Transition name="ss">
    <div v-if="req" class="ss" role="dialog" aria-modal="true" :aria-label="t('share.title')" @click.self="closeShare" @keydown.stop="onKey">
      <div ref="panel" class="ss__card glass" tabindex="-1">
        <header class="ss__head">
          <h2>{{ t('share.title') }}</h2>
          <button type="button" class="ss__x" :aria-label="t('common.close')" @click="closeShare"><X :size="18" /></button>
        </header>

        <div class="ss__poster">
          <img v-if="img" :src="img" :alt="t('share.posterAlt', { game: req.game.title })" />
          <p v-else-if="failed" class="ss__wait">{{ t('share.fail') }}</p>
          <p v-else class="ss__wait">{{ t('share.making') }}</p>
        </div>
        <p v-if="img && coarse" class="ss__hint">{{ t('share.longPress') }}</p>

        <div class="ss__actions">
          <button v-if="canShareFile" type="button" class="ss__btn ss__btn--primary" :disabled="!img" @click="shareImage">
            <Check v-if="imgState === 'shared'" :size="18" /><ImageIcon v-else :size="18" /> {{ t('share.sendImg') }}
          </button>
          <button v-else type="button" class="ss__btn ss__btn--primary" :disabled="!img" @click="save">
            <Check v-if="imgState === 'saved'" :size="18" /><Download v-else :size="18" /> {{ t('share.save') }}
          </button>
          <button type="button" class="ss__btn" @click="sendLink">
            <Check v-if="linkState === 'copied' || linkState === 'shared'" :size="18" /><Link2 v-else :size="18" />
            {{ linkState === 'copied' ? t('share.copied') : linkState === 'shared' ? t('share.sent') : t('share.link') }}
          </button>
        </div>
        <input v-if="linkState === 'manual'" class="ss__manual" :value="tagUrl(req.url, 'l')" :aria-label="t('ch.manual')" readonly @focus="($event.target as HTMLInputElement).select()" />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.ss {
  position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 16px;
  padding-bottom: max(16px, env(safe-area-inset-bottom));
  background: rgba(5, 4, 12, .66); backdrop-filter: blur(8px);
}
.ss__card {
  width: min(420px, 100%); max-height: 100%; overflow: auto; border-radius: 26px; padding: 16px 18px 18px;
  background: var(--surface-strong); box-shadow: 0 40px 120px -20px rgba(0,0,0,.8); outline: none;
}
.ss__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.ss__head h2 { margin: 0; font-size: 18px; font-weight: 900; }
.ss__x {
  width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer;
  background: rgba(255,255,255,.06); border: 1px solid var(--line);
}
.ss__x:hover { background: rgba(255,255,255,.12); }
.ss__poster {
  aspect-ratio: 3 / 4; max-height: 58vh; margin: 0 auto; border-radius: 16px; overflow: hidden;
  display: grid; place-items: center; background: rgba(255,255,255,.04); border: 1px solid var(--line);
}
.ss__poster img { width: 100%; height: 100%; object-fit: contain; display: block; -webkit-touch-callout: default; user-select: auto; }
.ss__wait { color: var(--muted); margin: 0; }
.ss__hint { margin: 10px 0 0; text-align: center; color: var(--muted); font-size: 13px; }
.ss__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
.ss__btn {
  height: 46px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.05); cursor: pointer; font-weight: 700; white-space: nowrap;
}
.ss__btn:hover:not(:disabled) { background: rgba(255,255,255,.1); }
.ss__btn:disabled { opacity: .55; cursor: progress; }
.ss__btn--primary { border: 0; background: linear-gradient(120deg, #5227FF, #FF9FFC); color: #fff; }
.ss__btn--primary:hover:not(:disabled) { background: linear-gradient(120deg, #5f37ff, #ffb0fd); }
.ss__manual {
  margin-top: 10px; width: 100%; height: 38px; padding: 0 10px; border-radius: 10px; font-size: 13px;
  border: 1px solid var(--line-strong); background: rgba(0,0,0,.3); color: var(--text);
}
.ss-enter-active, .ss-leave-active { transition: opacity .25s; }
.ss-enter-active .ss__card, .ss-leave-active .ss__card { transition: transform .35s cubic-bezier(.2,.9,.25,1.2); }
.ss-enter-from, .ss-leave-to { opacity: 0; }
.ss-enter-from .ss__card, .ss-leave-to .ss__card { transform: translateY(24px) scale(.96); }
</style>
