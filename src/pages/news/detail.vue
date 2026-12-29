<template>
  <section class="min-h-screen w-full text-[#072867]" :aria-busy="loading">
    <div v-if="error" class="py-20 text-center" role="alert">
      {{ t('common.error') }}
      <button class="ml-4 underline" @click="refresh">{{ t('common.retry') }}</button>
    </div>
    <div v-else-if="!article" class="detail-placeholder" role="status">
      <span class="sr-only">{{ t('common.loading') }}</span>
      <el-skeleton :rows="5" />
    </div>
    <Container v-else type="extra-wide">
      <div class="py-20 pl-4">
        <div class="h-2 w-40 bg-[#A37B24]"></div>
        <p class="text-3xl font-bold my-10">{{ article.title }}</p>
        <p class="text-xl text-[#2d5ca9]">{{ dayjs.unix(Number(article.publishDate)).format('YYYY-MM-DD') }}</p>
      </div>
    </Container>
    <div v-if="article && !error" class="bg-[#ebeff4] py-12">
      <Container type="extra-wide">
        <div class="rich-text-content prose max-w-none" v-html="article.content"></div>
      </Container>
    </div>
  </section>
</template>

<script setup lang="ts">
import Container from '@/components/Container.vue'
import { useCustomApiWithAutoRefresh } from '@/utils/useAutoRefreshApi'
import api from '@/utils/http'
import dayjs from 'dayjs'

import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

interface Article {
  title: string
  publishDate: string
  content: string
}

const { t } = useI18n()
defineOptions({ name: "NewsDetail" })
const code = useRoute().query.code
const { data: article, loading, error, refresh } = useCustomApiWithAutoRefresh<Article>(() => api.get({
  url: '/article/code',
  params: { code }
}))
</script>

<style lang="scss" scoped></style>
