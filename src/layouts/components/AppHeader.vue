<template>
  <header class="relative">
    <!-- 统一顶部栏 - 所有设备都使用相同的布局 -->
    <div class="flex justify-between items-center px-8 py-4">
      <RouterLink to="/" :aria-label="t('nav.home')">
        <img src="@/assets/images/header/logo.png" alt="logo" class="h-8 w-auto">
      </RouterLink>
      <div class="flex items-center text-[#072867] text-2xl py-4 language-select">
        <!-- <template v-for="(lang, index) in languages" :key="lang.code">
          <button @click="changeLanguage(lang.code)"
            class="w-8 hover:text-[#C1A894] transition-colors duration-200 cursor-pointer"
            :class="{ '!text-[#C1A894] font-bold': currentLanguage === lang.code }">
            {{ lang.label }}
          </button>
          <span v-if="index < languages.length - 1" class="mx-2 text-[#072867]">/</span>
        </template> -->
        <button @click="changeLanguage(languages[0].code)"
          class="w-8 hover:text-[#C1A894] transition-colors duration-200 cursor-pointer"
          :class="{ '!text-[#C1A894] font-bold': currentLanguage === languages[0].code }">
          {{ languages[0].label }}
        </button>
        <span class="mx-2 text-[#072867]">/</span>
        <button @click="changeLanguage(languages[1].code)"
          class="w-8 hover:text-[#C1A894] transition-colors duration-200 cursor-pointer"
          :class="{ '!text-[#C1A894] font-bold': currentLanguage === languages[1].code }">
          {{ languages[1].label }}
        </button>
        <span class="mx-2 text-[#072867]">/</span>
        <button @click="changeLanguage(languages[2].code)"
          class="w-8 language-select-en hover:text-[#C1A894] transition-colors duration-200 cursor-pointer"
          :class="{ '!text-[#C1A894] font-bold': currentLanguage === languages[2].code }">
          {{ languages[2].label }}
        </button>
      </div>
    </div>

    <!-- 移动端专用元素已移除 - 统一使用桌面端样式 -->

    <!-- 桌面端导航 -->

    <nav class="desktop-nav flex items-center px-8 bg-[#072867] relative">

      <CustomMenu :default-active="activeMenuItem"
        mode="horizontal" background-color="#072867" text-color="#506485" active-text-color="#ffffff"
        class="dc-desktop-menu w-full" @select="handleMenuSelect" :collapse="false">

        <template v-for="item in navItems" :key="item.path">
          <!-- 有子菜单的项目 -->
          <CustomSubMenu v-if="item.childrens && item.childrens.length > 0"
            :index="item.path" class="dc-submenu" :data-submenu-id="item.path" :title="item.menuName">
            <template #title>{{ item.menuName }}</template>
            <!-- 父级菜单作为第一个子菜单项 - 只有当当前页面是父菜单页面时才激活 -->
            <CustomMenuItem :index="item.path" class="dc-submenu-item dc-parent-item"
              :class="{ 'is-parent-only': activeMenuItem === item.path }" :data-submenu-parent="item.path">
              {{ item.menuName }}
            </CustomMenuItem>
            <!-- 其他子菜单项 -->
            <CustomMenuItem v-for="child in item.childrens" :key="child.path" :index="child.path"
              class="dc-submenu-item" :data-submenu-parent="child.path">
              {{ child.menuName }}
            </CustomMenuItem>
          </CustomSubMenu>

          <!-- 普通菜单项 -->
          <CustomMenuItem v-else :index="item.path" class="dc-menu-item">
            {{ item.menuName }}
          </CustomMenuItem>
        </template>
      </CustomMenu>
    </nav>

    <!-- 移动端导航菜单 -->
    <Transition name="mobile-menu">
      <nav v-if="isMobileMenuOpen"
        class="absolute top-full left-0 w-full bg-[#072867] shadow-lg z-50 border-t border-[#506485]" role="menu"
        aria-label="Mobile navigation">
        <CustomMenu :default-active="activeMenuItem"
          mode="vertical" background-color="#072867" text-color="#506485" active-text-color="#ffffff"
          class="dc-mobile-menu" @select="handleMenuSelect" :collapse="false">

          <template v-for="item in navItems" :key="item.path">
            <!-- 有子菜单的项目 -->
            <CustomSubMenu v-if="item.childrens && item.childrens.length > 0"
              :index="item.path" class="dc-mobile-submenu" :title="item.menuName">
              <template #title> {{ item.menuName }}</template>
              <!-- 父级菜单作为第一个子菜单项 - 只有当当前页面是父菜单页面时才激活 -->
              <CustomMenuItem :index="item.path" class="dc-mobile-submenu-item dc-parent-item"
                :class="{ 'is-parent-only': activeMenuItem === item.path }">
                {{ item.menuName }}
              </CustomMenuItem>
              <!-- 其他子菜单项 -->
              <CustomMenuItem v-for="child in item.childrens" :key="child.path" :index="child.path"
                class="dc-mobile-submenu-item">
                {{ item.menuName }}
              </CustomMenuItem>
            </CustomSubMenu>

            <!-- 普通菜单项 -->
            <CustomMenuItem v-else :index="item.path" class="dc-mobile-menu-item">
              {{ item.menuName }}
            </CustomMenuItem>
          </template>
        </CustomMenu>
      </nav>
    </Transition>



  </header>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { useI18n } from 'vue-i18n'
import { useGlobalScale } from '@/composables/useGlobalScale'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { type LanguageCode } from '@/utils/language'
import { useLanguageStore } from '@/stores/language'
import { useCustomApiWithAutoRefresh } from '@/utils/useAutoRefreshApi'
import api from '@/utils/http'

// 导入自定义菜单组件
import CustomMenu from '@/components/CustomMenu.vue'
import CustomMenuItem from '@/components/CustomMenuItem.vue'
import CustomSubMenu from '@/components/CustomSubMenu.vue'

const { locale, t } = useI18n()
const { scaleRatio } = useGlobalScale()
const route = useRoute()
const router = useRouter()
const languageStore = useLanguageStore()

// 注册i18n locale setter
languageStore.setI18nLocaleSetter((newLocale) => {
  locale.value = newLocale
  document.documentElement.setAttribute('data-lang', newLocale)
})

const isMobileMenuOpen = ref(false)

const languages = [
  { code: 'zh' as LanguageCode, label: '简' },
  { code: 'zh-TW' as LanguageCode, label: '繁' },
  { code: 'en' as LanguageCode, label: 'EN' }
]

// 当前语言从store获取
const currentLanguage = computed(() => languageStore.currentLanguage)

// 详情页归属对应的列表，子栏目保留完整路径。
const activeMenuItem = computed(() => route.path.replace(/\/detail$/, ''))

function handleMenuSelect(path: string) {
  isMobileMenuOpen.value = false
  router.push(path)
}

// 切换语言
const changeLanguage = (lang: LanguageCode) => {
  languageStore.changeLanguage(lang)
}

interface navItem {

  childrens: navItem[],
  path: string
  menuName: string
}


const { data: navItems } = useCustomApiWithAutoRefresh<navItem[]>(() => api.get({
  url: '/api/front/menu/list',
}))


</script>



<style scoped>
.language-select {
  font-family: 'AlibabaPuHuiTi-3' !important;
  line-break: auto;
}

.language-select-en {
  font-family: 'TimesNewRoman' !important;
}

/* 移动端菜单动画 */
.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: all 0.3s ease-in-out;
  transform-origin: top center;
}

.mobile-menu-enter-from {
  opacity: 0;
  transform: scaleY(0) translateY(-10px);
}

.mobile-menu-leave-to {
  opacity: 0;
  transform: scaleY(0) translateY(-10px);
}

.mobile-menu-enter-to,
.mobile-menu-leave-from {
  opacity: 1;
  transform: scaleY(1) translateY(0);
}

/* 自定义菜单样式 */
.dc-desktop-menu {
  border-bottom: none !important;
  overflow: visible !important;
  padding: 0 1rem;
  position: relative;
}

.dc-desktop-menu.custom-menu--horizontal {
  overflow: visible !important;
  white-space: nowrap;
  position: relative;
}

.dc-desktop-menu.custom-menu--horizontal .custom-menu-item,
.dc-desktop-menu.custom-menu--horizontal .custom-sub-menu {
  overflow: visible !important;
  position: relative;
}

/* 菜单项样式 */
:deep(.dc-menu-item.custom-menu-item) {
  padding: 10px 1rem !important;
  font-size: 24px;
  font-weight: normal;
  cursor: pointer;
  text-align: center;
  border-bottom: 4px solid transparent !important;
  transition: all 0.2s ease-in-out;
  white-space: nowrap;
  overflow: hidden;

  margin-right: 2rem !important;
  text-overflow: ellipsis;
  background-color: transparent !important;
}

:deep(.dc-menu-item.custom-menu-item:hover),
:deep(.dc-menu-item.custom-menu-item.is-active) {
  background-color: transparent !important;
  color: #ffffff !important;
  font-weight: bold !important;
  border-bottom: 4px solid #C1A894 !important;
  box-shadow: 0 4px 8px rgba(193, 168, 148, 0.3) !important;
}

/* 桌面端导航容器 */
.desktop-nav {
  min-height: 60px;
  position: relative;
  z-index: 100;
  overflow: visible;
}

/* 移动端菜单样式 */
.dc-mobile-menu.custom-menu {
  background-color: #072867 !important;
  border: none !important;
}

/* 移动端菜单项 */
:deep(.dc-mobile-menu-item.custom-menu-item) {
  background-color: transparent !important;
  color: #506485 !important;
  font-size: 1.125rem;
  min-height: 48px;
  line-height: 48px;

  padding-left: 1.5rem !important;
  border-left: 4px solid transparent;
  transition: all 0.2s ease-in-out !important;
}

:deep(.dc-mobile-menu-item.custom-menu-item:hover),
:deep(.dc-mobile-menu-item.custom-menu-item.is-active) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
  font-weight: bold !important;
  border-left: 4px solid #C1A894 !important;
  box-shadow: inset 0 0 8px rgba(193, 168, 148, 0.3) !important;
}

/* 桌面端子菜单样式 */
:deep(.dc-submenu .custom-sub-menu__title) {
  font-size: 24px !important;
  font-weight: normal !important;
  padding: 10px 1rem !important;
  text-align: center !important;

  border-bottom: 4px solid transparent !important;
  transition: all 0.2s ease-in-out !important;
  position: relative !important;
  margin-right: 2rem !important;
  display: flex;
  justify-content: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  /* 确保宽度动态调整 */
  min-width: fit-content !important;
  width: auto !important;
  background-color: transparent !important;
  color: #506485 !important;
  cursor: pointer !important;
}

/* 桌面端子菜单箭头标识 */
:deep(.dc-submenu .custom-sub-menu__title)::after {
  content: "" !important;
  display: inline-block !important;
  width: 0 !important;
  height: 0 !important;
  margin-left: 0.5rem !important;
  border-left: 4px solid transparent !important;
  border-right: 4px solid transparent !important;
  border-top: 5px solid #506485 !important;
  transition: all 0.2s ease-in-out !important;
  transform: rotate(0deg) !important;
  vertical-align: middle !important;
  flex-shrink: 0 !important;
}

:deep(.dc-submenu:hover .custom-sub-menu__title)::after {
  border-top-color: #ffffff !important;
}

:deep(.dc-submenu.is-opened .custom-sub-menu__title)::after {
  transform: rotate(180deg) !important;
}

:deep(.dc-submenu:hover .custom-sub-menu__title) {
  color: #ffffff !important;
  background-color: rgba(255, 255, 255, 0.1) !important;
}

/* 当子菜单有激活项时，父菜单标题也显示激活状态 */
:deep(.dc-submenu.is-active .custom-sub-menu__title),
:deep(.dc-submenu.is-opened .custom-sub-menu__title) {
  color: #ffffff !important;
  border-bottom: 4px solid #C1A894 !important;
  box-shadow: 0 4px 8px rgba(193, 168, 148, 0.3) !important;
  font-weight: bold !important;
}

/* 激活状态时箭头也变色 */
:deep(.dc-submenu.is-active .custom-sub-menu__title)::after {
  border-top-color: #ffffff !important;
}

:deep(.custom-sub-menu__content) {
  background-color: #072867 !important;
  border: 1px solid #506485 !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3) !important;
  /* 动态宽度：与父菜单保持一致 */
  width: 100% !important;
  min-width: fit-content !important;
  /* 让全局缩放系统接管定位和缩放 */
  /* position, zoom 等属性由全局缩放系统动态设置 */
}

:deep(.dc-submenu-item.custom-menu-item) {
  background-color: #072867 !important;
  color: #506485 !important;
  font-size: 1.1rem !important;
  min-height: 40px !important;
  line-height: 40px !important;
  padding: 0 20px !important;
  border-left: 3px solid transparent !important;
  transition: all 0.2s ease-in-out !important;
}

:deep(.dc-submenu-item.custom-menu-item:hover) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
  border-left-color: #C1A894 !important;
}

:deep(.dc-submenu-item.custom-menu-item.is-active) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
  font-weight: bold !important;
  border-left-color: #C1A894 !important;
}

/* 父级菜单项特殊样式 */
:deep(.dc-parent-item.custom-menu-item) {
  border-bottom: 1px solid #506485 !important;
  font-weight: 600 !important;
  font-size: 1.1rem !important;
}

:deep(.dc-parent-item.custom-menu-item:hover) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
}

/* 父菜单项只在当前页面是父菜单页面时才激活 */
:deep(.dc-parent-item.custom-menu-item.is-parent-only.is-active) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
  border-left: 4px solid #C1A894 !important;
  box-shadow: inset 0 0 8px rgba(193, 168, 148, 0.3) !important;
}



/* 移动端子菜单样式 */
:deep(.dc-mobile-submenu .custom-sub-menu__title) {
  height: 48px !important;
  line-height: 48px !important;
  color: #506485 !important;
  font-size: 1.125rem !important;
  padding: 0.25rem 1.5rem !important;
  border-left: 4px solid transparent !important;
  position: relative !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  background-color: transparent !important;
  cursor: pointer !important;
  transition: all 0.2s ease-in-out !important;
}

/* 移动端子菜单箭头标识 */
:deep(.dc-mobile-submenu .custom-sub-menu__title)::after {
  content: "" !important;
  display: inline-block !important;
  width: 0 !important;
  height: 0 !important;
  border-left: 4px solid transparent !important;
  border-right: 4px solid transparent !important;
  border-top: 5px solid #506485 !important;
  transition: all 0.2s ease-in-out !important;
  transform: rotate(0deg) !important;
  flex-shrink: 0 !important;
}

:deep(.dc-mobile-submenu:hover .custom-sub-menu__title)::after {
  border-top-color: #ffffff !important;
}

:deep(.dc-mobile-submenu.is-opened .custom-sub-menu__title)::after {
  transform: rotate(180deg) !important;
}

:deep(.dc-mobile-submenu:hover .custom-sub-menu__title) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
  border-left: 4px solid #C1A894 !important;
  box-shadow: inset 0 0 8px rgba(193, 168, 148, 0.3) !important;
}

:deep(.dc-mobile-submenu.is-active .custom-sub-menu__title) {
  color: #ffffff !important;
  font-weight: bold !important;
  border-left: 4px solid #C1A894 !important;
  box-shadow: inset 0 0 8px rgba(193, 168, 148, 0.3) !important;
}

:deep(.dc-mobile-submenu-item.custom-menu-item) {
  background-color: #054078 !important;
  color: #506485 !important;
  font-size: 1rem !important;
  min-height: 44px !important;
  line-height: 44px !important;
  padding: 0.125rem 2.5rem !important;
  border-left: 4px solid transparent !important;
  transition: all 0.2s ease-in-out !important;
}

/* 移动端父级菜单项特殊样式 */
:deep(.dc-mobile-submenu .dc-parent-item.custom-menu-item) {
  border-bottom: 1px solid #506485 !important;
  font-weight: 600 !important;
  background-color: #054078 !important;
}

:deep(.dc-mobile-submenu .dc-parent-item.custom-menu-item:hover) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
}

/* 移动端父菜单项只在当前页面是父菜单页面时才激活 */
:deep(.dc-mobile-submenu .dc-parent-item.custom-menu-item.is-parent-only.is-active) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
  border-left: 4px solid #C1A894 !important;
  box-shadow: inset 0 0 8px rgba(193, 168, 148, 0.3) !important;
}

:deep(.dc-mobile-submenu-item.custom-menu-item:hover),
:deep(.dc-mobile-submenu-item.custom-menu-item.is-active) {
  background-color: #0a3a7a !important;
  color: #ffffff !important;
  font-weight: bold !important;
  border-left: 4px solid #C1A894 !important;
  box-shadow: inset 0 0 8px rgba(193, 168, 148, 0.3) !important;
}




/* 汉堡菜单按钮动画 */
.hamburger-btn {
  transition: transform 0.2s ease-in-out;
}

.hamburger-btn:active {
  transform: scale(0.95);
}

/* 整页按设计稿等比缩放，触控目标按实际屏幕尺寸计算。 */
@media (max-width: 767px), (hover: none) and (pointer: coarse) {
  header {
    --tap-size: calc(32px / v-bind(scaleRatio));
  }

  .language-select button {
    min-width: var(--tap-size);
    min-height: var(--tap-size);
    font-size: max(24px, calc(12px / v-bind(scaleRatio)));
  }

  .desktop-nav,
  :deep(.dc-submenu-item.custom-menu-item) {
    min-height: var(--tap-size) !important;
  }

  .dc-desktop-menu {
    justify-content: space-between;
  }

  :deep(.dc-submenu-item.custom-menu-item) {
    font-size: max(1.1rem, calc(12px / v-bind(scaleRatio))) !important;
    line-height: 1.4 !important;
  }

  :deep(.dc-menu-item.custom-menu-item),
  :deep(.dc-submenu .custom-sub-menu__title) {
    font-size: max(24px, min(36px, calc(10px / v-bind(scaleRatio)))) !important;
    padding-inline: 0.5rem !important;
    white-space: normal;
    line-height: 1.25;
    min-height: var(--tap-size);
    min-width: var(--tap-size) !important;
    margin-right: 0 !important;
    justify-content: center;
  }

  :deep(.dc-submenu) {
    min-width: var(--tap-size);
  }

  :deep(.dc-submenu[data-submenu-id="/about"] .custom-sub-menu__content) {
    left: auto;
    right: 0;
  }
}

/* 高对比度支持 */
@media (prefers-contrast: high) {
  .mobile-menu-item:hover {
    outline: 2px solid currentColor;
    outline-offset: -2px;
  }
}

/* 桌面端优化 */
@media (min-width: 768px) {
  .nav-item {
    font-size: 1rem;
    padding-left: 0.25rem;
    padding-right: 0.25rem;
  }
}



/* 减少动画设置 */
@media (prefers-reduced-motion: reduce) {

  .mobile-menu-enter-active,
  .mobile-menu-leave-active {
    transition: none;
  }

  .hamburger-btn {
    transition: none;
  }
}
</style>
