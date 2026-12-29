import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'

// Vue Router 默认保存 window 的位置，缩放布局实际滚动的是 #app。
const history = createWebHistory(import.meta.env.BASE_URL)
const positions = new Map<number, number>()
let currentEntry = window.history.state.position

const router = createRouter({
  history,
  routes,
  scrollBehavior(to, from, savedPosition) {
    const container = document.getElementById('app')
    if (!container) return false

    const previousTop = positions.get(currentEntry)
    if (savedPosition && previousTop !== undefined) {
      container.scrollTop = previousTop
    } else if (to.hash) {
      const section = document.getElementById(to.hash.slice(1))
      if (section) {
        section.scrollIntoView()
      } else {
        container.scrollTop = 0
      }
    } else {
      const searchingJobs = to.name === 'careers' && from.name === 'careers' && to.fullPath !== from.fullPath
      if (!searchingJobs) container.scrollTop = 0
    }
    return false
  },
})

router.beforeEach(to => {
  document.documentElement.dataset.navigating = to.fullPath
})

function finishNavigation(path: string) {
  if (document.documentElement.dataset.navigating === path) {
    delete document.documentElement.dataset.navigating
  }
}

router.afterEach((to, _from, failure) => {
  finishNavigation(to.fullPath)
  if (failure) return
  const container = document.getElementById('app')
  if (container) positions.set(currentEntry, container.scrollTop)
  currentEntry = window.history.state.position
})

router.onError((error, to) => {
  finishNavigation(to.fullPath)
  console.error('路由错误:', error)
})

export default router
