<template>
  <section>
    <div class="relative h-163 bg-cover bg-center bg-no-repeat" :style="`background-image: url(${newsBgImage})`">

      <!-- 统一标题和搜索区域 -->
      <Container type="extra-wide">
        <div class="text-[#072867] pt-45">
          <p class="text-8xl font-bold">{{ t('pages.careers.title') }}
          </p>
          <p class="text-4xl font-bold mt-8 mb-24">
            {{ t('pages.careers.subtitle') }}<br></br> {{ t('pages.careers.subtitle2') }}</p>

          <!-- 搜索区域 -->
          <form class="flex flex-row w-full max-w-2xl" role="search" @submit.prevent="performSearch">
            <!-- 输入容器 -->
            <div class="flex items-center bg-white px-4 gap-2 flex-1 rounded-l-lg shadow-lg h-18 focus-within:ring-2 focus-within:ring-[#345CAC]">
              <img src="@/assets/images/careers/shape.png" alt="" class="w-8 h-8 flex-shrink-0">
              <input v-model="searchKeyword" :aria-label="t('pages.careers.search.placeholder')"
                class="flex-1 border-none outline-none bg-transparent text-[#072867] placeholder-gray-500 text-lg min-w-0"
                type="text" :placeholder="t('pages.careers.search.placeholder')">
            </div>

            <!-- 按钮 -->
            <button type="submit"
              class="flex items-center bg-[#345CAC] text-white justify-between px-4 w-40 rounded-r-lg shadow-lg cursor-pointer h-18 touch-manipulation hover:bg-blue-600 transition-colors disabled:opacity-70"
              :disabled="searching">
              <span class="text-lg">
                {{ searching ? t('common.searching') : t('pages.careers.search.button') }}
              </span>
              <img v-if="!searching" src="@/assets/images/careers/jiantou.png" alt=""
                class="w-5 h-3 ml-2 flex-shrink-0">
            </button>
          </form>
        </div>
      </Container>
    </div>
    <div class="bg-[#f7f7f7] py-20 text-[#072867]">
      <Container type="extra-wide">
        <p class="text-xl mb-10">{{ t('pages.careers.principles.intro') }}</p>

        <div class="space-y-10">
          <div>
            <p class="text-xl font-bold mb-4">{{ t('pages.careers.principles.items[0].name') }}</p>
            <p class="text-xl">{{ t('pages.careers.principles.items[0].desc') }}</p>
          </div>

          <div>
            <p class="text-xl font-bold mb-4">{{ t('pages.careers.principles.items[1].name') }}</p>
            <p class="text-xl">{{ t('pages.careers.principles.items[1].desc') }}</p>
          </div>

          <div>
            <p class="text-xl font-bold mb-4">{{ t('pages.careers.principles.items[2].name') }}</p>
            <p class="text-xl">{{ t('pages.careers.principles.items[2].desc') }}</p>
          </div>

          <div>
            <p class="text-xl font-bold mb-4">{{ t('pages.careers.principles.items[3].name') }}</p>
            <p class="text-xl">{{ t('pages.careers.principles.items[3].desc') }}</p>
          </div>
        </div>

        <p class="text-xl mt-16 mb-30 font-medium">
          {{ t('pages.careers.principles.closing') }}</p>
        <div ref="jobListRef" tabindex="-1" class="flex items-center gap-6 border-b border-[#1A2E56] pb-6 mb-4">
          <img src="@/assets/images/strategy/icon.png" alt="" srcset="" class="w-10">
          <p class="text-3xl font-bold">{{ t('pages.careers.jobOpenings.title') }}</p>
        </div>
        <div class="grid grid-cols-3 gap-6 py-10" :aria-busy="loading" aria-live="polite">
          <!-- 加载状态 -->
          <div v-if="loading || (!list && !error)" class="col-span-full py-8" role="status">
            <span class="sr-only">{{ t("common.loading") }}</span>
            <el-skeleton :rows="3" />
          </div>
          <!-- 错误状态 -->
          <div v-else-if="error" class="col-span-full flex justify-center items-center py-8">
            <div class="text-red-500 text-lg">{{ t('common.error') || '加载失败，请重试' }}</div>
            <button @click="refresh" class="ml-4 px-4 py-2 bg-[#345CAC] text-white rounded hover:bg-blue-600">
              {{ t('common.retry') || '重试' }}
            </button>
          </div>
          <!-- 无搜索结果提示 -->
          <div v-else-if="list?.length === 0"
            class="col-span-full flex flex-col justify-center items-center py-12">
            <div class="text-gray-500 text-lg mb-4">
              {{ submittedKeyword ? t('pages.careers.search.noResults') : t('pages.careers.search.noJobsAvailable') }}
            </div>
            <button v-if="submittedKeyword" @click="clearSearch"
              class="px-6 py-2 bg-[#345CAC] text-white rounded hover:bg-blue-600 transition-colors">
              {{ t('pages.careers.search.viewAll') || '查看所有职位' }}
            </button>
          </div>
          <!-- 职位列表 -->
          <template v-else v-for="item in list" :key="item.jobCode">
            <RouterLink class="bg-white flex flex-col justify-between p-6 rounded-lg shadow-md cursor-pointer transition-shadow hover:shadow-lg focus-visible:shadow-lg"
              :to="{ name: 'careersDetail', query: { code: item.jobCode } }">
              <p class="font-bold text-2xl mb-4">{{ item.jobTitle }}</p>
              <p class="text-base flex-1 text-gray-600 mb-6 leading-relaxed">{{ item.abstract }}</p>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-500">{{ t('pages.careers.jobOpenings.workPlace') }}:{{
                  item.workPlace }}</span>
                <div
                  class="h-12 w-12 bg-[#345CAC] rounded-full flex items-center justify-center min-h-[40px] min-w-[40px] touch-manipulation">
                  <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </RouterLink>
          </template>
        </div>
      </Container>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, ref, watch } from 'vue'
import newsBgImage from '@/assets/images/careers/banner.png'
import { useCustomApiWithAutoRefresh } from '@/utils/useAutoRefreshApi'
import api from '@/utils/http'
import { useRoute, useRouter } from 'vue-router'
import Container from '@/components/Container.vue'

defineOptions({ name: 'CareersList' })
const { t } = useI18n()
const router = useRouter()
const route = useRoute()
interface Job {
  id: string,
  jobTitle: string
  abstract: string
  workPlace: string
  jobCode: string
}

const readKeyword = () => typeof route.query.keyword === 'string' ? route.query.keyword.trim() : ''
const submittedKeyword = ref(readKeyword())
const searchKeyword = ref(submittedKeyword.value)
const jobListRef = ref<HTMLElement>()

const { data: list, loading, error, refresh } = useCustomApiWithAutoRefresh<Job[]>(() => api.get<Job[]>({
  url: '/api/front/jobs/list',
  params: { keyword: submittedKeyword.value || undefined }
}))

const searching = computed(() => loading.value && list.value !== null)

// 详情页不带搜索条件。仅在职位列表激活时同步地址中的关键词。
watch(() => route.fullPath, () => {
  if (route.name !== 'careers') return
  const keyword = readKeyword()
  searchKeyword.value = keyword
  if (keyword !== submittedKeyword.value) {
    submittedKeyword.value = keyword
    refresh()
  }
})

const performSearch = async () => {
  const keyword = searchKeyword.value.trim()
  if (keyword !== submittedKeyword.value) {
    await router.push({ name: 'careers', query: { ...route.query, keyword: keyword || undefined } })
  }
  if (route.name !== 'careers') return
  jobListRef.value?.focus({ preventScroll: true })
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  jobListRef.value?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' })
}

const clearSearch = () => {
  searchKeyword.value = ''
  performSearch()
}
</script>


<style scoped>
/* 搜索框样式优化 */
input[type="text"] {
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  background: transparent;
}

input[type="text"]:focus {
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
}

/* 文字阴影增强 */
.text-white {
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

/* 确保搜索框在所有设备上无边框 */
input[type="text"]:active,
input[type="text"]:focus-visible {
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
}
</style>
