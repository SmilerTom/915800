<!-- 绿茵对决：游戏本体是一个独立页面（public/play/pitch-duel.html，用 three.js 渲染），这里用 iframe 装进全屏播放器 -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
const src = `${import.meta.env.BASE_URL}play/pitch-duel.html`
const frame = ref<HTMLIFrameElement>()
// 打开就把焦点给游戏，键盘和声音马上能用
onMounted(() => frame.value?.focus())
</script>

<template>
  <iframe
    ref="frame"
    class="gf"
    :src="src"
    title="绿茵对决"
    allow="fullscreen; autoplay"
    allowfullscreen
    @load="frame?.focus()"
  />
</template>

<style scoped>
.gf { display: block; width: 100%; height: 100%; border: 0; border-radius: 16px; background: #0b1622; }
</style>
