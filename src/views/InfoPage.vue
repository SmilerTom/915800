<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import SplitText from '../components/vb/SplitText.vue'
import FadeContent from '../components/vb/FadeContent.vue'
import GuideText from '../components/GuideText.vue'
import { computed } from 'vue'

const props = defineProps<{ page: 'about' | 'privacy' | 'terms' }>()
import { t, lang } from '../i18n'
import { pathOf, onLink } from '../router'
import { content } from '../content'
import { blocksHtml } from '../content/types'
const title = (p: 'about' | 'privacy' | 'terms') => t(`${p}.title`)
/** 关于、协议的补充说明（简中、繁中、英文有） */
const extra = computed(() => (content.value && props.page !== 'privacy' ? blocksHtml(content.value[props.page]) : ''))
</script>

<template>
  <main class="info wrap">
    <a :href="pathOf({ name: 'home' })" class="back" @click="onLink($event, { name: 'home' })"><ArrowLeft :size="18" /> {{ t('info.back') }}</a>
    <SplitText :key="page + lang" :text="title(page)" tag="h1" class-name="info__h1" split-type="chars" :delay="30" trigger="load" text-align="left" />
    <FadeContent :key="page + lang" :blur="true" trigger="mount" :duration="800">
      <article class="info__card glass">
        <template v-if="page === 'about'">
          <h2>{{ t('about.h1') }}</h2>
          <p>{{ t('about.p1') }}</p>
          <p>{{ t('about.p2') }}</p>
          <h2>{{ t('about.h2') }}</h2>
          <p>915800.xyz</p>
          <h2>{{ t('about.h3') }}</h2>
          <p v-html="t('about.p3')" />
        </template>
        <template v-else-if="page === 'privacy'">
          <h2>{{ t('privacy.h1') }}</h2>
          <p>{{ t('privacy.p1') }}</p>
          <h2>{{ t('privacy.h2') }}</h2>
          <p>{{ t('privacy.p2') }}</p>
          <h2>{{ t('privacy.h3') }}</h2>
          <p>{{ t('privacy.p3') }}</p>
          <h2>{{ t('privacy.h4') }}</h2>
          <p>{{ t('privacy.p4') }}</p>
          <!-- 这两段含链接，内容来自本站自己的翻译文件 -->
          <p v-html="t('privacy.p5')" />
          <p v-html="t('privacy.p6')" />
        </template>
        <template v-else>
          <h2>{{ t('terms.h1') }}</h2>
          <p>{{ t('terms.p1') }}</p>
          <h2>{{ t('terms.h2') }}</h2>
          <p>{{ t('terms.p2') }}</p>
        </template>
        <GuideText v-if="extra" :html="extra" />
      </article>
    </FadeContent>
  </main>
</template>

<style scoped>
.info { position: relative; z-index: 1; padding: 64px 0 0; max-width: 760px; }
.back { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); text-decoration: none; font-weight: 700; }
.back:hover { color: var(--text); }
.info :deep(.info__h1) { font-size: clamp(30px, 5vw, 48px); font-weight: 900; margin: 22px 0 24px; }
.info__card { border-radius: var(--radius); padding: 8px 28px 24px; }
h2 { font-size: 18px; margin: 24px 0 8px; }
p { color: #cdc8e6; line-height: 1.85; margin: 0; }
</style>
