<!-- 首页卡片动图：一团史莱姆被戳得 Q 弹晃动，会眨眼 -->
<template>
  <span class="cover" aria-hidden="true">
    <span class="shadow" />
    <span class="slime">
      <span class="shine" />
      <span class="eye eye--l" />
      <span class="eye eye--r" />
      <span class="mouth" />
    </span>
    <span class="poke" />
  </span>
</template>

<style scoped>
.cover { position: relative; display: block; width: 100%; height: 100%; }
.shadow {
  position: absolute; left: 50%; bottom: 14%; width: 44%; height: 8%; translate: -50% 0;
  border-radius: 50%; background: rgba(0,0,0,.35); animation: shadow 2.4s ease-in-out infinite;
}
.slime {
  position: absolute; left: 50%; bottom: 17%; width: 40%; aspect-ratio: 1.25; translate: -50% 0;
  background: radial-gradient(circle at 35% 30%, #f1ffc4, #9be15d 45%, #2fb38f);
  box-shadow: inset 0 -8px 14px rgba(0,80,60,.35), 0 8px 24px -6px rgba(67,198,172,.7);
  border-radius: 48% 52% 44% 46% / 62% 58% 36% 34%;
  transform-origin: 50% 100%;
  animation: wobble 2.4s cubic-bezier(.4,0,.3,1) infinite, morph 2.4s ease-in-out infinite;
}
.shine { position: absolute; left: 20%; top: 14%; width: 26%; height: 16%; border-radius: 50%; background: rgba(255,255,255,.7); filter: blur(1px); }
.eye {
  position: absolute; top: 40%; width: 9%; aspect-ratio: .8; border-radius: 50%; background: #123a2c;
  animation: blink 2.4s infinite;
}
.eye--l { left: 32%; }
.eye--r { right: 32%; }
.mouth { position: absolute; left: 50%; top: 58%; width: 14%; height: 8%; translate: -50% 0; border-bottom: 2.5px solid #123a2c; border-radius: 0 0 50% 50%; }
.poke {
  position: absolute; left: 50%; top: 4%; width: 7%; aspect-ratio: 1; translate: -50% 0; border-radius: 50%;
  background: #fff; box-shadow: 0 0 0 4px rgba(255,255,255,.3);
  animation: poke 2.4s ease-in-out infinite;
}
@keyframes poke {
  0%, 10% { transform: translateY(-10px); opacity: 0; }
  20% { opacity: 1; }
  30% { transform: translateY(34%); opacity: 1; }
  42% { transform: translateY(-6px); opacity: 0; }
  100% { opacity: 0; }
}
@keyframes wobble {
  0%, 24% { transform: scale(1, 1); }
  32% { transform: scale(1.22, .72); }
  42% { transform: scale(.88, 1.16); }
  52% { transform: scale(1.08, .92); }
  62% { transform: scale(.97, 1.04); }
  72%, 100% { transform: scale(1, 1); }
}
@keyframes morph {
  50% { border-radius: 54% 46% 50% 50% / 56% 64% 36% 38%; }
}
@keyframes shadow { 32% { transform: scaleX(1.25); } 42% { transform: scaleX(.85); } }
@keyframes blink { 0%, 84%, 92%, 100% { transform: scaleY(1); } 88% { transform: scaleY(.1); } }
@media (prefers-reduced-motion: reduce) { .slime, .shadow, .eye, .poke { animation: none; } .poke { opacity: 0; } }
</style>
