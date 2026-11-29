<!-- 首页卡片动图：一排麻将牌，最后一张亮起，“胡”字带光冲出来 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <defs>
      <radialGradient id="mjFelt" cx="50%" cy="45%" r="70%">
        <stop offset="0" stop-color="#1c6b58" />
        <stop offset="1" stop-color="#06201f" />
      </radialGradient>
    </defs>
    <rect width="160" height="100" fill="url(#mjFelt)" />
    <g v-for="(c, i) in ROW" :key="i" class="t" :class="{ win: i === ROW.length - 1 }" :style="{ animationDelay: `${i * 0.06}s` }">
      <rect :x="13 + i * 15" y="56" width="13" height="18" rx="2" class="t__edge" />
      <rect :x="13 + i * 15" y="54" width="13" height="18" rx="2" class="t__face" />
      <text :x="19.5 + i * 15" y="66.5" class="t__txt" :class="'s' + c[1]">{{ c[0] }}</text>
    </g>
    <text x="80" y="38" class="hu">胡</text>
  </svg>
</template>

<script setup lang="ts">
// [显示的字, 颜色组]
const ROW: [string, number][] = [['一', 0], ['二', 0], ['三', 0], ['❂', 2], ['❂', 2], ['❂', 2], ['‖', 1], ['‖', 1], ['八', 0]]
</script>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.t__edge { fill: #0f7a4c; }
.t__face { fill: #fbf6e6; }
.t__txt { font: 900 8px "PingFang SC", sans-serif; text-anchor: middle; }
.s0 { fill: #14213d; } .s1 { fill: #17924f; } .s2 { fill: #1f63c9; }
.t { animation: rise 3s ease-in-out infinite; }
.t.win { animation: winTile 3s ease-in-out infinite; }
@keyframes rise { 0%, 100% { transform: translateY(0); } 10% { transform: translateY(-2px); } 20% { transform: translateY(0); } }
@keyframes winTile { 0%, 40% { transform: translateY(0); filter: none; } 50%, 85% { transform: translateY(-6px); filter: drop-shadow(0 0 4px #5effc6); } 100% { transform: translateY(0); } }
.hu {
  font: 900 34px "PingFang SC", sans-serif; text-anchor: middle; fill: #fff;
  filter: drop-shadow(0 0 4px #ffd34d) drop-shadow(0 0 10px #ff5e3a);
  opacity: 0; transform-box: fill-box; transform-origin: center; animation: hu 3s ease-out infinite;
}
@keyframes hu { 0%, 45% { opacity: 0; transform: scale(2.2); } 55% { opacity: 1; transform: scale(1); } 85% { opacity: 1; } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .t, .t.win, .hu { animation: none; } .hu { opacity: 1; } }
</style>
