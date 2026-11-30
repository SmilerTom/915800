<!-- 首页卡片动图：红队球员带球左右晃过蓝衣后卫，起脚射门，球钻进球网 -->
<template>
  <svg class="cover" viewBox="0 0 160 100" aria-hidden="true">
    <rect width="160" height="100" fill="#2a7d38" />
    <rect y="0" width="160" height="14" fill="#2f8a3e" /><rect y="28" width="160" height="14" fill="#2f8a3e" /><rect y="56" width="160" height="14" fill="#2f8a3e" /><rect y="84" width="160" height="14" fill="#2f8a3e" />
    <g stroke="#f3f7f2" stroke-width="1.4" fill="none" opacity=".85">
      <path d="M30 22 H130" /><path d="M52 22 V40 H108 V22" /><path d="M66 40 A14 10 0 0 0 94 40" />
    </g>
    <g stroke="#fff" stroke-width="2" fill="none"><path d="M62 22 V8 H98 V22" /></g>
    <path class="net" d="M63 9 H97 V21 H63 Z" fill="rgba(255,255,255,.18)" />
    <g class="def"><circle cx="0" cy="0" r="4.5" fill="#3a7be8" /><circle cx="0" cy="-5" r="2.4" fill="#e9b48c" /></g>
    <g class="gk"><circle cx="80" cy="18" r="3.6" fill="#ff9a2e" /><circle cx="80" cy="14" r="2" fill="#e9b48c" /></g>
    <g class="me"><circle cx="0" cy="0" r="5" fill="#e8443a" /><circle cx="0" cy="-5.5" r="2.6" fill="#d6a37a" /><ellipse cx="0" cy="4" rx="7" ry="2.4" fill="none" stroke="#ffd34d" stroke-width="1.2" /></g>
    <circle class="ball" cx="0" cy="0" r="2.4" fill="#fff" stroke="#222" stroke-width=".6" />
  </svg>
</template>

<style scoped>
.cover { width: 100%; height: 100%; display: block; }
.me { animation: me 3s ease-in-out infinite; }
.def { animation: def 3s ease-in-out infinite; }
.ball { animation: ball 3s ease-in-out infinite; }
.gk { animation: gk 3s ease-in-out infinite; }
.net { animation: net 3s ease-out infinite; }
@keyframes me { 0% { transform: translate(70px, 92px) } 30% { transform: translate(58px, 70px) } 55% { transform: translate(86px, 52px) } 100% { transform: translate(86px, 52px) } }
@keyframes ball { 0% { transform: translate(70px, 86px) } 30% { transform: translate(60px, 64px) } 55% { transform: translate(86px, 46px) } 75% { transform: translate(93px, 13px) } 100% { transform: translate(93px, 13px) } }
@keyframes def { 0% { transform: translate(76px, 58px) } 30% { transform: translate(62px, 56px) } 55%, 100% { transform: translate(60px, 56px) } }
@keyframes gk { 0%, 60% { transform: translate(0, 0) } 75%, 100% { transform: translate(-6px, 0) } }
@keyframes net { 0%, 72% { fill: rgba(255,255,255,.18) } 78% { fill: rgba(255,211,77,.7) } 100% { fill: rgba(255,255,255,.18) } }
@media (prefers-reduced-motion: reduce) { .me, .def, .ball, .gk, .net { animation: none } .me { transform: translate(86px, 52px) } .ball { transform: translate(86px, 46px) } .def { transform: translate(60px, 56px) } }
</style>
