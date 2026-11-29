<!-- 港区突围：游戏本体是一个独立的 3D 页面（public/play/port-strike.html），这里用 iframe 装进全屏播放器 -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
const src = `${import.meta.env.BASE_URL}play/port-strike.html`
const frame = ref<HTMLIFrameElement>()
// 打开就把焦点给游戏，键盘马上能用
onMounted(() => frame.value?.focus())
</script>

<template>
  <iframe
    ref="frame"
    class="ps"
    :src="src"
    title="港区突围"
    allow="fullscreen; gamepad; autoplay"
    allowfullscreen
    @load="frame?.focus()"
  />
</template>

<style scoped>
.ps { display: block; width: 100%; height: 100%; border: 0; border-radius: 16px; background: #0b0d0f; }
</style>
