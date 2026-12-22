<!-- 圣诞特效开关：只在圣诞季出现 -->
<script setup lang="ts">
import { Snowflake } from 'lucide-vue-next'
import { xmasOn } from '../christmas'
import { t } from '../i18n'
</script>

<template>
  <button
    type="button"
    class="xt glass"
    role="switch"
    :aria-checked="xmasOn"
    :aria-label="t('xmas.label')"
    :title="t(xmasOn ? 'xmas.off' : 'xmas.on')"
    @click="xmasOn = !xmasOn"
  >
    <Snowflake :size="16" />
    <span class="xt__track"><span class="xt__thumb" /></span>
  </button>
</template>

<style scoped>
.xt {
  display: inline-flex; align-items: center; gap: 7px; height: 38px; padding: 0 11px; border-radius: 999px;
  cursor: pointer; color: var(--muted); transition: color .2s, border-color .2s;
}
.xt:hover { border-color: var(--line-strong); }
.xt[aria-checked='true'] { color: #d9ecff; }
.xt__track { width: 30px; height: 18px; padding: 2px; border-radius: 999px; background: rgba(255, 255, 255, .16); transition: background .2s; }
.xt__thumb { display: block; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: transform .2s; }
.xt[aria-checked='true'] .xt__track { background: #e23b4e; }
.xt[aria-checked='true'] .xt__thumb { transform: translateX(12px); }
</style>
