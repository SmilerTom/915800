<!-- 牌桌美女：原创矢量插画。dealer = 德州荷官（白衬衫黑马甲红领结），qipao = 麻将桌的旗袍姑娘
     talking 时嘴巴一张一合，happy 时笑眯眼；平时会眨眼、轻轻晃动 -->
<script setup lang="ts">
defineProps<{ variant: 'dealer' | 'qipao'; talking?: boolean; happy?: boolean }>()
</script>

<template>
  <svg class="hostess" :class="{ talking, happy }" viewBox="0 0 200 220" aria-hidden="true">
    <defs>
      <linearGradient id="hsSkin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffeadb" />
        <stop offset="1" stop-color="#f7cdb5" />
      </linearGradient>
      <radialGradient id="hsIris" cx="50%" cy="35%" r="70%">
        <stop offset="0" stop-color="#9a6248" />
        <stop offset=".6" stop-color="#5a2f22" />
        <stop offset="1" stop-color="#22100a" />
      </radialGradient>
      <linearGradient id="hsQipao" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e8213f" />
        <stop offset="1" stop-color="#8e0b22" />
      </linearGradient>
      <linearGradient id="hsVest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2b2340" />
        <stop offset="1" stop-color="#120d20" />
      </linearGradient>
    </defs>

    <g class="sway">
      <!-- 后面的头发 -->
      <template v-if="variant === 'dealer'">
        <path d="M50 88 Q44 36 100 28 Q156 36 150 88 L158 168 Q152 198 128 204 L72 204 Q48 198 42 168 Z" fill="#3a2320" />
      </template>
      <template v-else>
        <circle cx="100" cy="28" r="21" fill="#1c1822" />
        <path d="M100 8 L100 48" stroke="#e8b84a" stroke-width="2.4" stroke-linecap="round" transform="rotate(-35 100 28)" />
        <circle cx="114" cy="10" r="3" fill="#e8b84a" />
        <path d="M56 92 Q50 38 100 32 Q150 38 144 92 Q146 128 132 142 L68 142 Q54 128 56 92 Z" fill="#1c1822" />
      </template>

      <!-- 身体和衣服 -->
      <g class="breath">
        <template v-if="variant === 'dealer'">
          <path d="M22 220 Q26 176 64 164 Q82 158 90 150 L110 150 Q118 158 136 164 Q174 176 178 220 Z" fill="#f4f2fb" />
          <path d="M22 220 Q26 176 64 164 Q76 160 84 156 L97 220 Z" fill="url(#hsVest)" />
          <path d="M178 220 Q174 176 136 164 Q124 160 116 156 L103 220 Z" fill="url(#hsVest)" />
          <path d="M90 150 L100 166 L110 150 L114 156 L100 172 L86 156 Z" fill="#ffffff" stroke="#d9d4ea" stroke-width=".8" />
          <path d="M88 162 L100 168 L88 175 Z M112 162 L100 168 L112 175 Z" fill="#d7143a" />
          <circle cx="100" cy="168" r="3.2" fill="#a80d2b" />
          <rect x="52" y="186" width="18" height="5" rx="1.5" fill="#e8b84a" />
          <circle cx="99.5" cy="190" r="1.6" fill="#cfc8e6" /><circle cx="99" cy="204" r="1.6" fill="#cfc8e6" />
        </template>
        <template v-else>
          <path d="M22 220 Q26 176 64 164 Q82 158 90 150 L110 150 Q118 158 136 164 Q174 176 178 220 Z" fill="url(#hsQipao)" />
          <path d="M100 164 Q118 168 132 182" fill="none" stroke="#f2c35b" stroke-width="2.4" stroke-linecap="round" />
          <path d="M112 166 l6 -3 m-6 3 l5 4 M124 172 l6 -3 m-6 3 l5 4" stroke="#f2c35b" stroke-width="1.6" stroke-linecap="round" />
          <g fill="none" stroke="#f2c35b" stroke-width="1.2" opacity=".75">
            <path d="M48 196 q8 -8 16 0 q8 8 16 0" /><path d="M140 204 q8 -8 16 0" /><circle cx="60" cy="182" r="4" /><circle cx="150" cy="190" r="3" />
          </g>
          <rect x="86" y="144" width="28" height="14" rx="4" fill="#c8102e" stroke="#f2c35b" stroke-width="1.6" />
        </template>
      </g>

      <!-- 脖子、耳朵 -->
      <path d="M88 126 L88 152 Q100 160 112 152 L112 126 Z" fill="#f2c2a8" />
      <ellipse cx="60" cy="98" rx="5" ry="8" fill="#f7cdb5" />
      <ellipse cx="140" cy="98" rx="5" ry="8" fill="#f7cdb5" />
      <template v-if="variant === 'dealer'">
        <circle cx="60" cy="108" r="2.4" fill="#e8b84a" /><circle cx="140" cy="108" r="2.4" fill="#e8b84a" />
      </template>
      <template v-else>
        <path d="M60 106 v4 M140 106 v4" stroke="#e8b84a" stroke-width="1.2" />
        <ellipse cx="60" cy="114" rx="2.4" ry="3.4" fill="#2fbf80" /><ellipse cx="140" cy="114" rx="2.4" ry="3.4" fill="#2fbf80" />
      </template>

      <!-- 脸 -->
      <path d="M60 86 Q60 46 100 44 Q140 46 140 86 Q140 120 116 136 Q100 146 84 136 Q60 120 60 86 Z" fill="url(#hsSkin)" />
      <ellipse cx="77" cy="112" rx="8" ry="4.5" fill="#ff8f9a" opacity=".35" />
      <ellipse cx="123" cy="112" rx="8" ry="4.5" fill="#ff8f9a" opacity=".35" />

      <!-- 眉毛 -->
      <path d="M72 82 Q82 76 92 80" fill="none" stroke="#4a2b24" stroke-width="2" stroke-linecap="round" />
      <path d="M108 80 Q118 76 128 82" fill="none" stroke="#4a2b24" stroke-width="2" stroke-linecap="round" />

      <!-- 眼睛 -->
      <g v-if="happy" fill="none" stroke="#2a1410" stroke-width="2.8" stroke-linecap="round">
        <path d="M74 100 Q83 90 92 100" /><path d="M108 100 Q117 90 126 100" />
      </g>
      <template v-else>
        <g v-for="x in [83, 117]" :key="x" class="eye" :transform="`translate(${x} 98)`">
          <g class="eye__in">
            <ellipse rx="9" ry="9.5" fill="#fff" />
            <ellipse rx="6.6" ry="8" cy="1" fill="url(#hsIris)" />
            <ellipse rx="3" ry="4" cy="1.5" fill="#160a06" />
            <circle cx="-2.6" cy="-3" r="2.4" fill="#fff" />
            <circle cx="2.6" cy="3.4" r="1.1" fill="#fff" opacity=".85" />
            <path :d="x < 100 ? 'M-11 -3 Q0 -14 11 -5 L13 -8 L11 -1 Q0 -10 -11 0 Z' : 'M11 -3 Q0 -14 -11 -5 L-13 -8 L-11 -1 Q0 -10 11 0 Z'" fill="#22100a" />
          </g>
        </g>
      </template>

      <!-- 鼻子、嘴 -->
      <path d="M100 107 Q98 112 101 113" fill="none" stroke="#e0a088" stroke-width="1.4" stroke-linecap="round" />
      <g class="mouth">
        <path v-if="happy" d="M90 121 Q100 133 110 121 Z" fill="#b83a4e" />
        <ellipse v-else-if="talking" class="mouth__talk" cx="100" cy="124" rx="5" ry="4" fill="#a8304a" />
        <path v-else d="M92 122 Q100 128 108 122" fill="none" stroke="#c4505e" stroke-width="2.2" stroke-linecap="round" />
      </g>

      <!-- 刘海和前面的头发 -->
      <template v-if="variant === 'dealer'">
        <path d="M58 94 Q52 42 100 36 Q150 40 144 94 Q138 70 124 60 Q120 74 104 66 Q96 80 80 64 Q70 78 58 94 Z" fill="#4a2c27" />
        <path d="M60 86 Q50 132 60 178 Q72 152 68 110 Z" fill="#4a2c27" />
        <path d="M140 86 Q150 132 140 178 Q128 152 132 110 Z" fill="#4a2c27" />
        <path d="M74 50 Q96 40 122 48" fill="none" stroke="#7a4c40" stroke-width="3" stroke-linecap="round" opacity=".7" />
        <path d="M64 70 l4 -6 l3 6 l-3 6 Z" fill="#e8f0ff" stroke="#9ab8ff" stroke-width=".8" />
      </template>
      <template v-else>
        <path d="M60 90 Q56 44 100 40 Q144 44 140 90 Q132 62 100 56 Q68 62 60 90 Z" fill="#1c1822" />
        <path d="M62 84 Q58 104 64 118" fill="none" stroke="#1c1822" stroke-width="5" stroke-linecap="round" />
        <path d="M138 84 Q142 104 136 118" fill="none" stroke="#1c1822" stroke-width="5" stroke-linecap="round" />
        <path d="M76 50 Q98 42 122 50" fill="none" stroke="#3b3547" stroke-width="3" stroke-linecap="round" />
        <g transform="translate(132 50)">
          <circle r="7" fill="#e8213f" /><circle cx="-6" cy="-5" r="5" fill="#ff5a73" /><circle cx="6" cy="-5" r="5" fill="#ff5a73" />
          <circle r="2.6" fill="#ffd34d" />
        </g>
      </template>
    </g>
  </svg>
</template>

<style scoped>
.hostess { display: block; width: 100%; height: auto; overflow: visible; filter: drop-shadow(0 10px 24px rgba(0, 0, 0, .45)); }
.sway { transform-box: view-box; transform-origin: 100px 220px; animation: sway 6s ease-in-out infinite; }
@keyframes sway { 50% { transform: rotate(1.4deg); } }
.breath { transform-box: view-box; transform-origin: 100px 220px; animation: breath 3.4s ease-in-out infinite; }
@keyframes breath { 50% { transform: scaleY(1.012); } }
.eye__in { animation: blink 4.6s infinite; }
@keyframes blink { 0%, 93%, 100% { transform: scaleY(1); } 95.5% { transform: scaleY(.08); } }
.mouth__talk { transform-box: fill-box; transform-origin: center; animation: talk .22s ease-in-out infinite alternate; }
@keyframes talk { from { transform: scaleY(.25); } to { transform: scaleY(1.1); } }
.happy .sway { animation: hop .5s ease-in-out 3; }
@keyframes hop { 50% { transform: translateY(-5px); } }
@media (prefers-reduced-motion: reduce) { .sway, .breath, .eye__in, .mouth__talk { animation: none; } }
</style>
