<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Globe, Check } from 'lucide-vue-next'
import { LANGS, lang, setLang, t, type Lang } from '../i18n'

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const current = computed(() => LANGS.find(l => l.code === lang.value)?.label ?? '')

function choose(l: Lang) {
  setLang(l)
  open.value = false
}
const onDoc = (e: PointerEvent) => {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (open.value = false)
onMounted(() => {
  document.addEventListener('pointerdown', onDoc)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDoc)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="ls">
    <button
      type="button"
      class="ls__btn glass"
      :aria-label="t('lang.label')"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="open = !open"
    >
      <Globe :size="16" />
      <span>{{ current }}</span>
    </button>
    <Transition name="ls">
      <ul v-if="open" class="ls__menu" role="listbox" :aria-label="t('lang.label')">
        <li v-for="l in LANGS" :key="l.code">
          <button
            type="button"
            role="option"
            :aria-selected="l.code === lang"
            :lang="l.code"
            @click="choose(l.code)"
          >
            <span>{{ l.label }}</span>
            <Check v-if="l.code === lang" :size="15" />
          </button>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.ls { position: fixed; top: calc(var(--ticker-h, 0px) + max(12px, env(safe-area-inset-top))); right: 14px; z-index: 45; }
.ls__btn {
  display: inline-flex; align-items: center; gap: 7px; height: 38px; padding: 0 14px; border-radius: 999px;
  cursor: pointer; font-size: 13.5px; font-weight: 700; color: var(--text);
}
.ls__btn:hover { border-color: var(--line-strong); }
.ls__menu {
  position: absolute; right: 0; top: calc(100% + 8px); margin: 0; padding: 6px; list-style: none; min-width: 168px;
  border-radius: 16px; background: var(--surface-strong); border: 1px solid var(--line-strong);
  backdrop-filter: blur(18px); box-shadow: 0 24px 60px -20px rgba(0,0,0,.7);
  max-height: min(70vh, 460px); overflow-y: auto;
}
.ls__menu button {
  width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 9px 12px; border: 0; border-radius: 10px; background: none; cursor: pointer; font-size: 14px; text-align: left;
}
.ls__menu button:hover { background: rgba(255,255,255,.08); }
.ls__menu button[aria-selected='true'] { color: var(--accent-2); font-weight: 700; }
.ls-enter-active, .ls-leave-active { transition: opacity .18s, transform .18s; }
.ls-enter-from, .ls-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
