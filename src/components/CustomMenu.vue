<template>
  <ul :class="menuClass" role="menu" :aria-orientation="mode === 'vertical' ? 'vertical' : 'horizontal'">
    <slot></slot>
  </ul>
</template>

<script lang="ts">
import type { InjectionKey } from 'vue'

interface MenuContext {
  mode: 'horizontal' | 'vertical'
  activeIndex: string
  openedIndex: string
  textColor: string
  activeTextColor: string
  backgroundColor: string
  onSelect: (index: string) => void
}

export const menuKey: InjectionKey<MenuContext> = Symbol('customMenuContext')
</script>

<script setup lang="ts">
import { computed, provide, reactive, watch } from 'vue'

interface Props {
  mode: 'horizontal' | 'vertical'
  defaultActive?: string
  backgroundColor?: string
  textColor?: string
  activeTextColor?: string
  collapse?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'vertical',
  defaultActive: '',
  backgroundColor: 'transparent',
  textColor: '#606266',
  activeTextColor: '#409eff',
  collapse: false
})

const emit = defineEmits<{
  select: [index: string]
}>()

const menuClass = computed(() => [
  'custom-menu',
  `custom-menu--${props.mode}`,
  {
    'custom-menu--collapse': props.collapse
  }
])

const menu = reactive<MenuContext>({
  mode: props.mode,
  get activeIndex() {
    return props.defaultActive
  },
  openedIndex: '',
  textColor: props.textColor,
  activeTextColor: props.activeTextColor,
  backgroundColor: props.backgroundColor,
  onSelect(index) {
    menu.openedIndex = ''
    emit('select', index)
  }
})
provide(menuKey, menu)

watch(() => props.defaultActive, () => {
  menu.openedIndex = ''
})
</script>

<style scoped>
.custom-menu {
  list-style: none;
  margin: 0;
  padding: 0;
  background-color: v-bind('props.backgroundColor');
  color: v-bind('props.textColor');
  border: none;
  position: relative;
}

.custom-menu--horizontal {
  display: flex;
  flex-direction: row;
  align-items: center;
  overflow: visible;
  white-space: nowrap;
}

.custom-menu--vertical {
  display: flex;
  flex-direction: column;
}

.custom-menu--collapse {
  width: 64px;
}
</style>
