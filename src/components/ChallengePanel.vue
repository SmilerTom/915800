<!-- 挑战链接：游戏上方的“对手分数”提示条 + 一局结束后的结算卡片（发起 / 回敬挑战） -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Swords, X, Check, Copy, Image as ImageIcon } from 'lucide-vue-next'
import type { Game } from '../data/games'
import { challengeFor, createChallenge, lastRound } from '../challenge'
import { shareLink, openShare } from '../share'
import { t, fmt } from '../i18n'

/** banner = 游戏上方的对手提示条（放在舞台外）；card = 结算卡片（盖在舞台上） */
const props = defineProps<{ game: Game; part: 'banner' | 'card' }>()
const vs = computed(() => challengeFor(props.game.slug))

const round = ref<{ score: number } | null>(null)
const status = ref<'idle' | 'making' | 'shared' | 'copied' | 'manual' | 'fail'>('idle')
const link = ref('')
const card = ref<HTMLElement | null>(null)

watch(lastRound, r => {
  if (!r || r.game !== props.game.slug || r.score <= 0) return
  round.value = { score: r.score }
  status.value = 'idle'
  link.value = ''
})

const result = computed(() => {
  const c = vs.value
  if (!round.value || !c || c.mine) return null
  const diff = c.score - round.value.score
  if (diff < 0) return t('ch.win', { score: fmt(round.value.score), their: fmt(c.score), nick: c.nick })
  if (diff === 0) return t('ch.tie', { nick: c.nick })
  return t('ch.lose', { diff: fmt(diff), nick: c.nick })
})
const won = computed(() => !!vs.value && !vs.value.mine && !!round.value && round.value.score > vs.value.score)

async function start() {
  if (!round.value || status.value === 'making') return
  status.value = 'making'
  const url = await createChallenge(props.game.slug, round.value.score)
  if (!url) { status.value = 'fail'; return }
  link.value = url
  status.value = await shareLink(url, t('ch.shareText', { game: props.game.title, score: fmt(round.value.score) }))
}

function poster() {
  if (!round.value || !link.value) return
  openShare({ game: props.game, score: round.value.score, label: t('ch.roundLabel'), url: link.value, challenge: true })
}

function close() { round.value = null }
// 点到卡片外面（游戏里点击 = 重新开始）或按键开新局时，收起卡片
function onOutside(e: Event) {
  if (round.value && card.value && !card.value.contains(e.target as Node)) close()
}
onMounted(() => {
  if (props.part !== 'card') return
  window.addEventListener('pointerdown', onOutside, true)
  window.addEventListener('keydown', onOutside, true)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onOutside, true)
  window.removeEventListener('keydown', onOutside, true)
})
</script>

<template>
  <div v-if="part === 'banner' && vs" class="chv" :data-mine="vs.mine || undefined">
    <Swords :size="15" />
    <span>{{ vs.mine ? t('ch.mine', { score: fmt(vs.score) }) : t('ch.vs', { nick: vs.nick, score: fmt(vs.score) }) }}</span>
  </div>

  <Transition name="chc">
    <div v-if="part === 'card' && round" ref="card" class="chc glass" role="status" :data-won="won || undefined" @keydown.stop>
      <button type="button" class="chc__x" :aria-label="t('common.close')" @click="close"><X :size="16" /></button>
      <p class="chc__score">{{ t('ch.round', { score: fmt(round.score) }) }}</p>
      <p v-if="result" class="chc__result">{{ result }}</p>

      <button v-if="status === 'idle' || status === 'making' || status === 'fail'" type="button" class="chc__go" :disabled="status === 'making'" @click="start">
        <Swords :size="18" />
        {{ status === 'making' ? t('ch.making') : won ? t('ch.reply') : t('ch.create') }}
      </button>
      <p v-if="status === 'fail'" class="chc__note">{{ t('ch.fail') }}</p>
      <p v-else-if="status === 'shared' || status === 'copied'" class="chc__note chc__note--ok">
        <Check :size="16" /> {{ status === 'shared' ? t('ch.shared') : t('ch.copied') }}
      </p>
      <template v-else-if="status === 'manual'">
        <p class="chc__note"><Copy :size="14" /> {{ t('ch.manual') }}</p>
        <input class="chc__link" :value="link" readonly @focus="($event.target as HTMLInputElement).select()" />
      </template>
      <button v-if="link" type="button" class="chc__poster" @click="poster"><ImageIcon :size="16" /> {{ t('share.posterBtn') }}</button>
    </div>
  </Transition>
</template>

<style scoped>
.chv {
  margin: 0 auto 10px; width: fit-content; max-width: min(960px, 100%);
  display: flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 999px; pointer-events: none;
  background: rgba(82,39,255,.82); border: 1px solid rgba(255,159,252,.5); color: #fff; font-weight: 700; font-size: 13.5px;
  box-shadow: 0 10px 30px -10px rgba(82,39,255,.8); white-space: nowrap;
}
.chv span { overflow: hidden; text-overflow: ellipsis; }
.chv[data-mine] { background: rgba(20,18,40,.82); border-color: var(--line-strong); }

.chc {
  position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 4; width: min(340px, calc(100% - 24px));
  padding: 16px 18px 18px; border-radius: 20px; text-align: center; background: var(--surface-strong);
  box-shadow: 0 30px 80px -20px rgba(0,0,0,.7);
}
.chc[data-won] { box-shadow: 0 30px 80px -20px rgba(255,215,106,.5); border-color: rgba(255,215,106,.45); }
.chc__x {
  position: absolute; top: 8px; right: 8px; width: 30px; height: 30px; border-radius: 10px; display: grid; place-items: center;
  background: transparent; border: 0; color: var(--muted); cursor: pointer;
}
.chc__x:hover { color: var(--text); background: rgba(255,255,255,.08); }
.chc__score { margin: 0; font-size: 22px; font-weight: 900; }
.chc__result { margin: 4px 0 0; color: #ddd8f5; font-weight: 700; }
.chc[data-won] .chc__result { color: #ffd76a; }
.chc__go {
  margin-top: 14px; width: 100%; height: 46px; border: 0; border-radius: 14px; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  background: linear-gradient(120deg, #5227FF, #FF9FFC); color: #fff; font-weight: 900; font-size: 16px;
  transition: transform .2s, opacity .2s;
}
.chc__go:hover:not(:disabled) { transform: translateY(-1px) scale(1.02); }
.chc__go:disabled { opacity: .7; cursor: progress; }
.chc__note { margin: 12px 0 0; color: var(--muted); font-size: 13.5px; display: flex; align-items: center; justify-content: center; gap: 6px; }
.chc__note--ok { color: #7be0a1; font-weight: 700; }
.chc__poster {
  margin-top: 10px; width: 100%; height: 40px; border-radius: 12px; cursor: pointer; font-weight: 700;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  border: 1px solid var(--line-strong); background: rgba(255,255,255,.05);
}
.chc__poster:hover { background: rgba(255,255,255,.1); }
.chc__link {
  margin-top: 8px; width: 100%; height: 38px; padding: 0 10px; border-radius: 10px; font-size: 13px;
  border: 1px solid var(--line-strong); background: rgba(0,0,0,.3); color: var(--text);
}
.chc-enter-active, .chc-leave-active { transition: opacity .25s, transform .3s cubic-bezier(.2,.9,.25,1.2); }
.chc-enter-from, .chc-leave-to { opacity: 0; transform: translate(-50%, 16px); }
</style>
