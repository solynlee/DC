<template>
  <li ref="submenu" :class="subMenuClass" role="none" @pointerenter="handlePointerEnter"
    @pointerleave="handlePointerLeave">
    <div ref="titleElement" class="custom-sub-menu__title" role="menuitem" aria-haspopup="menu"
      :tabindex="disabled ? -1 : 0" :aria-expanded="isOpen" @click="handleTitleClick"
      @keydown.enter.prevent="toggleSubMenu" @keydown.space.prevent="toggleSubMenu"
      @keydown.down.prevent="focusFirstItem">
      <slot name="title"></slot>
    </div>

    <transition name="custom-submenu">
      <ul v-if="isOpen" ref="content" class="custom-sub-menu__content" role="menu" :aria-label="title">
        <slot></slot>
      </ul>
    </transition>
  </li>
</template>

<script setup lang="ts">
import { computed, inject, nextTick, ref, watch } from 'vue'
import { menuKey } from './CustomMenu.vue'

interface Props {
  index: string
  disabled?: boolean
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  title: ''
})

const context = inject(menuKey)
const submenu = ref<HTMLElement>()
const titleElement = ref<HTMLElement>()
const content = ref<HTMLElement>()
const isOpen = computed(() => context?.openedIndex === props.index)
const isActive = computed(() => {
  const path = context?.activeIndex
  return path === props.index || path?.startsWith(props.index + '/')
})

const subMenuClass = computed(() => [
  'custom-sub-menu',
  {
    'is-active': isActive.value,
    'is-opened': isOpen.value,
    'is-disabled': props.disabled
  }
])

function closeSubMenu() {
  if (context && isOpen.value) context.openedIndex = ''
}

function openSubMenu() {
  if (context && !props.disabled) context.openedIndex = props.index
}

function toggleSubMenu() {
  if (isOpen.value) closeSubMenu()
  else openSubMenu()
}

async function focusFirstItem() {
  openSubMenu()
  await nextTick()
  content.value?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
}

function handleTitleClick(event: MouseEvent) {
  if (props.disabled) return
  if (context?.mode === 'horizontal' && event instanceof PointerEvent && event.pointerType === 'mouse') {
    context.onSelect(props.index)
    return
  }
  toggleSubMenu()
}

function handlePointerEnter(event: PointerEvent) {
  if (event.pointerType === 'mouse' && context?.mode === 'horizontal') openSubMenu()
}

function handlePointerLeave(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || context?.mode !== 'horizontal') return
  if (submenu.value?.querySelector(':focus-visible')) return
  closeSubMenu()
}

function closeIfOutside(event: Event) {
  if (event.target instanceof Node && !submenu.value?.contains(event.target)) closeSubMenu()
}

function handleEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (submenu.value?.contains(document.activeElement)) titleElement.value?.focus()
  closeSubMenu()
}

watch(isOpen, (opened, _previous, onCleanup) => {
  if (!opened) return
  document.addEventListener('pointerdown', closeIfOutside, true)
  document.addEventListener('focusin', closeIfOutside)
  document.addEventListener('keydown', handleEscape)
  onCleanup(() => {
    document.removeEventListener('pointerdown', closeIfOutside, true)
    document.removeEventListener('focusin', closeIfOutside)
    document.removeEventListener('keydown', handleEscape)
  })
})
</script>

<style scoped>
.custom-sub-menu {
  position: relative;
}

.custom-sub-menu__title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  /* padding: 0 20px; */
  font-size: 14px;
  color: v-bind('context?.textColor || "#606266"');
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  border-bottom: 2px solid transparent;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  position: relative;
}

.custom-sub-menu__title:hover:not(.is-disabled) {
  background-color: rgba(0, 0, 0, 0.1);
  color: v-bind('context?.activeTextColor || "#409eff"');
}

/* .custom-sub-menu__title:focus {
  outline: 2px solid v-bind('context?.activeTextColor || "#409eff"');
  outline-offset: -2px;
} */



.custom-sub-menu.is-active .custom-sub-menu__title {
  color: v-bind('context?.activeTextColor || "#409eff"');
  border-bottom-color: v-bind('context?.activeTextColor || "#409eff"');
  font-weight: 500;
}

.custom-sub-menu.is-opened .custom-sub-menu__title {
  background-color: rgba(0, 0, 0, 0.05);
}

.custom-sub-menu__content {
  list-style: none;
  margin: 0;
  padding: 0;
  background-color: v-bind('context?.backgroundColor || "#ffffff"');
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  overflow: hidden;
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 100%;
  z-index: 1000;
  /* 确保在缩放环境中正确显示 */
  zoom: 1;
  transform-origin: top left;
}

@media (prefers-reduced-motion: no-preference) {
  .custom-submenu-enter-active {
    transition: opacity 140ms ease-out;
  }

  .custom-submenu-enter-from {
    opacity: 0;
  }
}

/* 确保子菜单内容正确显示 */
.custom-sub-menu__content ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

/* 水平菜单特殊样式 */
:deep(.custom-menu--horizontal .custom-sub-menu) {
  position: relative;
}

:deep(.custom-menu--horizontal .custom-sub-menu__title) {
  height: 60px;
  border-bottom: 2px solid transparent;
  justify-content: center;
  margin-right: 20px;
  position: relative;
}

:deep(.custom-menu--horizontal .custom-sub-menu__content) {
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 200px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 垂直菜单特殊样式 */
:deep(.custom-menu--vertical .custom-sub-menu__title) {
  border-left: 3px solid transparent;
  justify-content: space-between;
}

:deep(.custom-menu--vertical .custom-sub-menu__content) {
  position: static;
  box-shadow: none;
  border: none;
  background-color: transparent;
  margin-left: 20px;
}

:deep(.custom-menu--vertical .custom-sub-menu.is-active .custom-sub-menu__title) {
  border-left-color: v-bind('context?.activeTextColor || "#409eff"');
  border-bottom-color: transparent;
}

.custom-sub-menu.is-disabled .custom-sub-menu__title {
  color: #c0c4cc;
  cursor: not-allowed;
}

.custom-sub-menu.is-disabled .custom-sub-menu__arrow {
  border-top-color: #c0c4cc;
}
</style>
