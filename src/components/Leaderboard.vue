<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { X, Pencil, Check, RotateCw } from 'lucide-vue-next'
import type { Game } from '../data/games'
import { boardEnabled, flushScore, getBoard, getMyRank, nickname, type BoardRow, type MyRank } from '../leaderboard'
import { t, fmt } from '../i18n'

const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ close: [] }>()

const rows = ref<BoardRow[]>([])
const me = ref<MyRank | null>(null)
const state = ref<'loading' | 'ok' | 'error'>('loading')
const editing = ref(false)
const draft = ref(nickname.value)

async function load() {
  if (!boardEnabled) return
  state.value = 'loading'
  try {
    await flushScore(props.game.slug)
    const [b, m] = await Promise.all([getBoard(props.game.slug), getMyRank(props.game.slug)])
    rows.value = b
    me.value = m
    state.value = 'ok'
  } catch {
    state.value = 'error'
  }
}

async function saveNick() {
  const v = draft.value.trim().slice(0, 12)
  if (v && v !== nickname.value) nickname.value = v
  draft.value = nickname.value
  editing.value = false
  setTimeout(load, 600) // 等改名请求发完再刷新
}

const medal = (r: number) => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : '')
const meInTop = () => rows.value.some(r => r.is_me)

onMounted(load)
</script>

<template>
  <div class="lb" role="dialog" aria-modal="true" :aria-label="t('lb.title', { game: game.title })" @click.self="emit('close')">
    <div class="lb__card">
      <header class="lb__head">
        <h3>🏆 {{ t('lb.title', { game: game.title }) }}</h3>
        <button type="button" class="lb__icon" :aria-label="t('lb.refresh')" @click="load"><RotateCw :size="16" /></button>
        <button type="button" class="lb__icon" :aria-label="t('common.close')" @click="emit('close')"><X :size="18" /></button>
      </header>
      <p class="lb__sub">{{ t('lb.by', { label: game.board?.label ?? '' }) }}</p>

      <div class="lb__nick">
        <span>{{ t('lb.nick') }}</span>
        <template v-if="editing">
          <input v-model="draft" maxlength="12" :aria-label="t('lb.nickAria')" @keydown.enter="saveNick" />
          <button type="button" class="lb__icon" :aria-label="t('lb.saveNick')" @click="saveNick"><Check :size="16" /></button>
        </template>
        <template v-else>
          <b>{{ nickname }}</b>
          <button type="button" class="lb__icon" :aria-label="t('lb.editNick')" @click="editing = true; draft = nickname"><Pencil :size="14" /></button>
        </template>
      </div>

      <p v-if="!boardEnabled" class="lb__msg">{{ t('lb.soon') }}</p>
      <p v-else-if="state === 'loading'" class="lb__msg">{{ t('lb.loading') }}</p>
      <p v-else-if="state === 'error'" class="lb__msg">{{ t('lb.error') }}<button type="button" class="lb__link" @click="load">{{ t('lb.retry') }}</button></p>
      <template v-else>
        <p v-if="!rows.length" class="lb__msg">{{ t('lb.empty') }}</p>
        <ol v-else class="lb__list">
          <li v-for="r in rows" :key="r.rank + r.nickname" :class="{ 'is-me': r.is_me, 'is-top': r.rank <= 3 }">
            <span class="lb__rank num">{{ medal(r.rank) || r.rank }}</span>
            <span class="lb__name">{{ r.nickname }}<em v-if="r.is_me">{{ t('lb.me') }}</em></span>
            <span class="lb__score num">{{ fmt(r.score) }}<small>{{ game.board?.unit }}</small></span>
          </li>
        </ol>
        <div v-if="me && !meInTop()" class="lb__mine">
          <span class="lb__rank num">{{ me.rank }}</span>
          <span class="lb__name">{{ nickname }}<em>{{ t('lb.me') }}</em></span>
          <span class="lb__score num">{{ fmt(me.score) }}<small>{{ game.board?.unit }}</small></span>
        </div>
        <p v-if="me" class="lb__foot">{{ t('lb.foot', { total: fmt(me.total), rank: me.rank }) }}</p>
        <p v-else class="lb__foot">{{ t('lb.notYet') }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.lb { position: absolute; inset: 0; z-index: 10; display: grid; place-items: center; padding: 16px; background: rgba(5,4,12,.6); backdrop-filter: blur(6px); }
.lb__card {
  width: min(420px, 100%); max-height: 100%; display: flex; flex-direction: column; overflow: hidden;
  border-radius: 24px; padding: 18px 18px 14px; background: var(--surface-strong); border: 1px solid var(--line-strong);
  box-shadow: 0 40px 100px -30px rgba(255,159,252,.45); animation: in .3s cubic-bezier(.2,1.4,.4,1);
}
@keyframes in { from { transform: scale(.92) translateY(12px); opacity: 0; } }
.lb__head { display: flex; align-items: center; gap: 6px; }
.lb__head h3 { flex: 1; margin: 0; font-size: 19px; font-weight: 900; }
.lb__icon {
  display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; cursor: pointer;
  border: 1px solid var(--line); background: rgba(255,255,255,.06);
}
.lb__sub { margin: 4px 0 12px; color: var(--muted); font-size: 13px; }
.lb__nick {
  display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 12px; margin-bottom: 12px;
  background: rgba(255,255,255,.05); border: 1px solid var(--line); font-size: 14px;
}
.lb__nick > span { color: var(--muted); }
.lb__nick b { flex: 1; }
.lb__nick input { flex: 1; min-width: 0; height: 32px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--line-strong); background: rgba(0,0,0,.3); color: var(--text); font: inherit; }
.lb__msg { text-align: center; color: var(--muted); padding: 28px 0; margin: 0; }
.lb__link { background: none; border: 0; color: var(--accent-2); cursor: pointer; padding: 0; text-decoration: underline; }
.lb__list { list-style: none; margin: 0; padding: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
.lb__list li, .lb__mine {
  display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 12px; background: rgba(255,255,255,.03);
}
.lb__list li.is-top { background: rgba(255,215,106,.07); }
.lb__list li.is-me, .lb__mine { background: linear-gradient(120deg, rgba(82,39,255,.35), rgba(255,159,252,.22)); border: 1px solid rgba(255,159,252,.4); }
.lb__mine { margin-top: 8px; }
.lb__rank { width: 30px; text-align: center; font-weight: 700; color: var(--muted); font-size: 15px; }
.is-top .lb__rank { font-size: 20px; }
.lb__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; }
.lb__name em { font-style: normal; color: var(--accent-2); font-weight: 400; font-size: 12px; }
.lb__score { font-weight: 700; color: #ffd76a; }
.lb__score small { font-size: 11px; color: var(--muted); margin-left: 2px; font-weight: 400; }
.lb__foot { margin: 10px 0 0; text-align: center; color: var(--muted); font-size: 12.5px; }
</style>
