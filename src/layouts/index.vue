<script setup lang="ts">
import { computed, onMounted, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElBacktop } from 'element-plus'
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'

const route = useRoute()
const { t, locale } = useI18n()
const cachedPages = ['NewsList', 'InsightsList', 'CareersList', 'NewsDetail', 'InsightsDetail', 'CareersDetail']
const pageKey = computed(() => {
  if (route.name === 'newsDetail' || route.name === 'insightsDetail' || route.name === 'careersDetail') {
    return route.fullPath
  }
  return route.path
})

watchEffect(() => {
  const key = route.meta.titleKey
  document.documentElement.lang = locale.value
  const site = t('app.title')
  document.title = typeof key === 'string' ? `${t(key)} - ${site}` : site
})

// 首次打开带锚点的链接时，路由已在应用挂载之前就绪。
onMounted(() => {
  if (route.hash) document.getElementById(route.hash.slice(1))?.scrollIntoView()
})
</script>

<template>
  <div class="layout">
    <AppHeader />
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <KeepAlive :include="cachedPages" :max="cachedPages.length">
          <component :is="Component" :key="pageKey" />
        </KeepAlive>
      </router-view>
      <Teleport to="body">
        <el-backtop target="#app" :right="40" :bottom="250" class="page-backtop" />
      </Teleport>
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.layout {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
}

.main-content {
  width: 100%;
  flex: 1;
  background: #f7f9fb;
  position: relative;
}

.page-backtop {
  bottom: min(250px, 30vh) !important;
}

@media (prefers-reduced-motion: no-preference) {
  .main-content > :first-child {
    animation: page-in 160ms ease-out;
  }
}

@keyframes page-in {
  from { opacity: 0.75; }
  to { opacity: 1; }
}
</style>
