<!-- 狂飙铁骑：游戏本体是一个独立页面（public/play/moto-brawl.html，canvas 伪 3D 绘制），这里用 iframe 装进全屏播放器 -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
const src = `${import.meta.env.BASE_URL}play/moto-brawl.html`
const frame = ref<HTMLIFrameElement>()
// 打开就把焦点给游戏，键盘和声音马上能用
onMounted(() => frame.value?.focus())
</script>

<template>
  <iframe
    ref="frame"
    class="gf"
    :src="src"
    title="狂飙铁骑"
    allow="fullscreen; autoplay"
    allowfullscreen
    @load="frame?.focus()"
  />
</template>

<style scoped>
.gf { display: block; width: 100%; height: 100%; border: 0; border-radius: 16px; background: #05060c; }
</style>
