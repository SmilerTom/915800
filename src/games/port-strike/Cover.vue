<!-- 首页卡片动图：圣诞港口，红绿集装箱顶着雪，准星扫过，枪口闪光，飘雪 -->
<template>
  <span class="cover" aria-hidden="true">
    <span class="sky" />
    <span class="crane" />
    <span class="box box--a" />
    <span class="box box--b" />
    <span class="box box--c" />
    <span class="drone"><i /></span>
    <span class="aim"><i /><i /><i /><i /></span>
    <span class="flash" />
    <span class="snow" />
  </span>
</template>

<style scoped>
.cover { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; }
.sky { position: absolute; inset: 0; background: radial-gradient(ellipse at 70% 110%, rgba(255,179,71,.45), transparent 60%), linear-gradient(#141a1f, #0b0d0f); }
.crane {
  position: absolute; left: 12%; bottom: 30%; width: 4%; height: 52%; background: #2a3237;
  box-shadow: 0 0 0 1px rgba(255,179,71,.15);
}
.crane::after { content: ''; position: absolute; left: 0; top: 0; width: 900%; height: 10%; background: #2a3237; }
.box { position: absolute; bottom: 14%; height: 18%; border-radius: 2px;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.25) 0 3px, transparent 3px 9px); }
.box--a { left: 6%; width: 34%; background-color: #d0182a; }
.box--b { left: 42%; width: 28%; background-color: #138a3e; }
.box--c { left: 20%; width: 30%; bottom: 32%; background-color: #138a3e; }
.box::before { content: ''; position: absolute; left: -2%; right: -2%; top: -14%; height: 22%; border-radius: 6px 6px 3px 3px; background: #f4f7fb; }
.box--a::after { content: '★'; position: absolute; left: 12%; top: 22%; font-size: 14px; line-height: 1; color: #ffd76a; }
.snow { position: absolute; inset: 0; pointer-events: none;
  background-image: radial-gradient(2px 2px at 10% 20%, #fff, transparent), radial-gradient(2px 2px at 30% 60%, #fff, transparent), radial-gradient(1.5px 1.5px at 55% 30%, #fff, transparent), radial-gradient(2px 2px at 75% 70%, #fff, transparent), radial-gradient(1.5px 1.5px at 90% 15%, #fff, transparent);
  background-size: 100% 100%; animation: snow 6s linear infinite; opacity: .8; }
@keyframes snow { from { transform: translateY(-30%); } to { transform: translateY(30%); } }
.drone {
  position: absolute; top: 30%; width: 10%; aspect-ratio: 2.2; border-radius: 40%;
  background: #1c2226; border: 1px solid #44515a; animation: fly 4s ease-in-out infinite;
}
.drone i { position: absolute; left: 50%; top: 50%; width: 22%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; background: #ff5a40; box-shadow: 0 0 10px #ff5a40; }
.aim { position: absolute; top: 30%; width: 14%; aspect-ratio: 1; translate: -20% -30%; animation: fly 4s ease-in-out infinite; animation-delay: -.25s; }
.aim i { position: absolute; background: #ffc977; }
.aim i:nth-child(1), .aim i:nth-child(2) { left: 48%; width: 4%; height: 30%; }
.aim i:nth-child(1) { top: 0; } .aim i:nth-child(2) { bottom: 0; }
.aim i:nth-child(3), .aim i:nth-child(4) { top: 48%; height: 4%; width: 30%; }
.aim i:nth-child(3) { left: 0; } .aim i:nth-child(4) { right: 0; }
.flash {
  position: absolute; right: 18%; bottom: 8%; width: 18%; aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle, #fff 0, #ffc977 25%, rgba(255,179,71,0) 70%);
  opacity: 0; animation: flash 1s steps(1) infinite;
}
@keyframes fly { 0%, 100% { left: 55%; } 50% { left: 74%; } }
@keyframes flash { 0%, 70% { opacity: 0; } 80% { opacity: 1; } 90% { opacity: .4; } }
@media (prefers-reduced-motion: reduce) { .drone, .aim, .flash, .snow { animation: none; } .drone, .aim { left: 62%; } }
</style>
