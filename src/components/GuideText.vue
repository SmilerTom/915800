<!-- 长内容（攻略、首页介绍、关于和协议的补充）：HTML 由 content/types.ts 生成，内容来自本站自己的文件；样式在 style.css 的 .guide -->
<script setup lang="ts">
import { onLink, parsePath } from '../router'

defineProps<{ html: string }>()

/** 文字里的站内链接：游戏页走站内跳转，不整页刷新；工具页（/wheel/ 等）是独立页面，照常打开 */
function onClick(e: MouseEvent) {
  const a = (e.target as HTMLElement).closest('a')
  if (!a || a.origin !== location.origin) return
  const r = parsePath(a.pathname)
  if (r.name !== 'game') return
  onLink(e, r)
  if (e.defaultPrevented) window.scrollTo({ top: 0 })
}
</script>

<template>
  <div class="guide" @click="onClick" v-html="html" />
</template>
