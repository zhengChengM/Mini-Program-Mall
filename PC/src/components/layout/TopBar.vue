<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { findNav, navFlat } from '@/config/nav'
import { useAuthStore } from '@/stores/auth'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import AppIcon from '@/components/ui/AppIcon.vue'
import { fmtMoney } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const mall = useMallStore()
const ui = useUiStore()

const searchRef = ref(null)
const searchInput = ref(null)
const searchOpen = ref(false)
const searchExpanded = ref(false)
const searchValue = ref('')
const bellRef = ref(null)
const bellOpen = ref(false)
const userRef = ref(null)
const userOpen = ref(false)

const nav = computed(() => findNav(route.name) || { label: route.meta.title || '中台', group: '中台' })

const pageResults = computed(() => {
  const keyword = searchValue.value.trim()
  if (!keyword) return []
  return navFlat.filter((item) => item.label.includes(keyword)).slice(0, 3)
})

const goodsResults = computed(() => {
  const keyword = searchValue.value.trim().toLowerCase()
  if (!keyword) return []
  return mall.goods
    .filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.en.toLowerCase().includes(keyword) ||
        item.tags.some((tag) => tag.includes(keyword))
    )
    .slice(0, 5)
})

const hasResults = computed(() => pageResults.value.length > 0 || goodsResults.value.length > 0)

const notifications = computed(() => {
  const notice = mall.settings.notice
  return [
    {
      icon: 'truck',
      title: `${mall.pendingShip} 笔订单待发货`,
      desc: '买家已付款，请尽快安排打包',
      to: '/orders',
      query: { status: 'unshipped' },
      show: notice.newOrder && mall.pendingShip > 0
    },
    {
      icon: 'wallet',
      title: `${mall.refunding} 笔退款待处理`,
      desc: '超时未处理将自动同意退款',
      to: '/orders',
      query: { status: 'refund' },
      show: notice.refund && mall.refunding > 0
    },
    {
      icon: 'goods',
      title: `${mall.lowStockGoods.length} 款商品库存偏低`,
      desc: '库存低于预警值，建议及时补货',
      to: '/goods',
      query: { stock: 'low' },
      show: notice.lowStock && mall.lowStockGoods.length > 0
    },
    {
      icon: 'review',
      title: `${mall.pendingReviews} 条评价待审核`,
      desc: '审核通过后将展示在商品详情',
      to: '/reviews',
      query: { status: 'pending' },
      show: notice.review && mall.pendingReviews > 0
    }
  ].filter((item) => item.show)
})

const go = (path, query) => {
  searchOpen.value = false
  bellOpen.value = false
  userOpen.value = false
  searchValue.value = ''
  router.push({ path, query })
}

const goGoods = (good) => go('/goods', { keyword: good.name })

const expandSearch = async () => {
  if (window.innerWidth > 860) return
  searchExpanded.value = true
  await nextTick()
  searchInput.value?.focus()
  searchOpen.value = true
}

const onEnter = () => {
  if (goodsResults.value.length) goGoods(goodsResults.value[0])
}

const logout = () => {
  userOpen.value = false
  auth.logout()
  router.push('/login')
}

const toggleBell = () => {
  bellOpen.value = !bellOpen.value
  userOpen.value = false
  searchOpen.value = false
}

const toggleUser = () => {
  userOpen.value = !userOpen.value
  bellOpen.value = false
  searchOpen.value = false
}

const onDocumentClick = (event) => {
  const target = event.target
  if (searchRef.value && !searchRef.value.contains(target)) {
    searchOpen.value = false
    searchExpanded.value = false
  }
  if (bellRef.value && !bellRef.value.contains(target)) bellOpen.value = false
  if (userRef.value && !userRef.value.contains(target)) userOpen.value = false
}

const onKeydown = (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchInput.value?.focus()
    searchOpen.value = true
  }
  if (event.key === 'Escape') {
    searchOpen.value = false
    searchExpanded.value = false
    bellOpen.value = false
    userOpen.value = false
    searchInput.value?.blur()
  }
}

onMounted(() => {
  document.addEventListener('mousedown', onDocumentClick)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentClick)
  window.removeEventListener('keydown', onKeydown)
})

watch(
  () => route.fullPath,
  () => {
    searchOpen.value = false
    searchExpanded.value = false
    bellOpen.value = false
    userOpen.value = false
  }
)
</script>

<template>
  <header class="topbar">
    <div class="topbar__left">
      <button class="icon-btn topbar__menu" aria-label="切换菜单" @click="ui.toggleSidebar()">
        <AppIcon name="menu" :size="17" />
      </button>
      <button class="icon-btn topbar__mobile-menu" aria-label="打开菜单" @click="ui.toggleMobile()">
        <AppIcon name="menu" :size="17" />
      </button>

      <nav class="crumbs" aria-label="面包屑">
        <span class="crumbs__root">中台</span>
        <AppIcon name="chevronRight" :size="10" />
        <span>{{ nav.group }}</span>
        <AppIcon name="chevronRight" :size="10" />
        <strong>{{ nav.label }}</strong>
      </nav>
    </div>

    <div class="topbar__right">
      <div ref="searchRef" class="topbar__search" :class="{ 'is-expanded': searchExpanded }" @click="expandSearch">
        <div class="search-box">
          <AppIcon name="search" :size="14" />
          <input
            ref="searchInput"
            v-model="searchValue"
            class="input"
            type="text"
            placeholder="搜索商品 / 页面"
            aria-label="全局搜索"
            @focus="searchOpen = true"
            @keydown.enter="onEnter"
          />
          <kbd class="search-kbd">Ctrl K</kbd>
        </div>

        <Transition name="drop">
          <div v-if="searchOpen && searchValue.trim()" class="dropdown search-drop">
            <p v-if="!hasResults" class="drop-empty">没有找到「{{ searchValue }}」相关内容</p>

            <div v-if="pageResults.length" class="drop-group">
              <p class="drop-label">功能页面</p>
              <button
                v-for="item in pageResults"
                :key="item.name"
                class="drop-row"
                @click="go(item.path)"
              >
                <AppIcon :name="item.icon" :size="14" />
                <span class="grow">{{ item.label }}</span>
                <span class="drop-hint">{{ item.group }}</span>
              </button>
            </div>

            <div v-if="goodsResults.length" class="drop-group">
              <p class="drop-label">商品</p>
              <button
                v-for="item in goodsResults"
                :key="item.id"
                class="drop-row drop-row--goods"
                @click="goGoods(item)"
              >
                <img :src="item.cover" alt="" />
                <span class="grow ellipsis">{{ item.name }}</span>
                <span class="drop-hint">{{ fmtMoney(item.price, 0) }}</span>
              </button>
            </div>
          </div>
        </Transition>
      </div>

      <div ref="bellRef" class="topbar__action">
        <button
          class="icon-btn"
          :class="{ 'is-active': bellOpen }"
          aria-label="待办提醒"
          @click="toggleBell"
        >
          <AppIcon name="bell" :size="17" />
          <span v-if="notifications.length" class="bell-dot" />
        </button>

        <Transition name="drop">
          <div v-if="bellOpen" class="dropdown bell-drop">
            <div class="drop-head">
              <strong>待办提醒</strong>
              <span>{{ notifications.length }} 项</span>
            </div>
            <p v-if="!notifications.length" class="drop-empty">今天没有待处理事项</p>
            <button
              v-for="item in notifications"
              :key="item.title"
              class="todo-row"
              @click="go(item.to, item.query)"
            >
              <span class="todo-row__icon">
                <AppIcon :name="item.icon" :size="15" />
              </span>
              <span class="todo-row__body">
                <strong>{{ item.title }}</strong>
                <span>{{ item.desc }}</span>
              </span>
              <AppIcon name="chevronRight" :size="12" />
            </button>
            <div class="drop-foot">
              <RouterLink to="/dashboard" @click="bellOpen = false">查看工作台</RouterLink>
            </div>
          </div>
        </Transition>
      </div>

      <div ref="userRef" class="topbar__action">
        <button class="user-btn" @click="toggleUser">
          <img class="avatar" :src="auth.user?.avatar || '/img/avatar-default.jpg'" alt="" />
          <span class="user-meta">
            <strong>{{ auth.displayName }}</strong>
            <span>{{ auth.user?.role || '管理员' }}</span>
          </span>
          <AppIcon name="chevronDown" :size="12" class="user-caret" />
        </button>

        <Transition name="drop">
          <div v-if="userOpen" class="dropdown user-drop">
            <div class="user-card">
              <img class="avatar" :src="auth.user?.avatar || '/img/avatar-default.jpg'" alt="" />
              <span>
                <strong>{{ auth.displayName }}</strong>
                <span>{{ auth.user?.account || 'admin' }}</span>
              </span>
            </div>
            <RouterLink to="/settings" class="drop-row" @click="userOpen = false">
              <AppIcon name="settings" :size="15" />
              <span class="grow">系统设置</span>
            </RouterLink>
            <RouterLink to="/content" class="drop-row" @click="userOpen = false">
              <AppIcon name="content" :size="15" />
              <span class="grow">首页装修</span>
            </RouterLink>
            <div class="divider" />
            <button class="drop-row drop-row--danger" @click="logout">
              <AppIcon name="logout" :size="15" />
              <span class="grow">退出登录</span>
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.topbar {
  position: sticky;
  top: 0;
  z-index: 150;
  height: var(--topbar-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 0 28px;
  background: rgba(245, 240, 231, 0.86);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line);
}

.topbar__left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.topbar__menu {
  margin-left: -6px;
}

.topbar__mobile-menu {
  display: none;
  margin-left: -6px;
}

.crumbs {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;

  .app-icon {
    color: rgba(29, 34, 28, 0.24);
  }

  strong {
    font-weight: 500;
    color: var(--ink);
  }
}

.crumbs__root {
  letter-spacing: 0.06em;
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.topbar__search {
  position: relative;
  width: 268px;
  margin-right: 6px;

  .search-box {
    position: relative;
    display: flex;
    align-items: center;

    .app-icon {
      position: absolute;
      left: 10px;
      color: var(--muted);
    }

    .input {
      height: 32px;
      font-size: 12.5px;
      padding-left: 31px;
      padding-right: 58px;
      background: rgba(253, 251, 246, 0.8);
      border-color: var(--line);
    }
  }
}

.search-kbd {
  position: absolute;
  right: 8px;
  font-family: var(--sans);
  font-size: 9.5px;
  letter-spacing: 0.04em;
  color: var(--muted);
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 1px 5px;
  background: var(--paper);
  pointer-events: none;
}

.topbar__action {
  position: relative;
}

.bell-dot {
  position: absolute;
  top: 6px;
  right: 7px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--clay);
  border: 1.5px solid var(--paper);
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 3px 8px 3px 3px;
  border-radius: 999px;
  transition: background 0.16s;

  &:hover {
    background: rgba(253, 251, 246, 0.9);
  }
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  text-align: left;

  strong {
    font-size: 12px;
    font-weight: 500;
    color: var(--ink);
  }

  span {
    font-size: 10px;
    color: var(--muted);
  }
}

.user-caret {
  color: var(--muted);
}

/* 下拉层 */
.dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 300;
  min-width: 236px;
  padding: 6px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 13px;
  box-shadow: var(--shadow-md);
}

.search-drop {
  right: 0;
  left: auto;
  width: 372px;
  max-width: calc(100vw - 40px);
  padding: 8px;
}

.drop-group + .drop-group {
  margin-top: 4px;
  border-top: 1px solid var(--line);
  padding-top: 4px;
}

.drop-label {
  padding: 8px 10px 5px;
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--muted);
  text-transform: uppercase;
}

.drop-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  height: 34px;
  padding: 0 10px;
  border-radius: 7px;
  font-size: 12.5px;
  color: var(--ink-2);
  text-align: left;
  transition: background 0.14s, color 0.14s;

  &:hover {
    background: var(--surface-2);
    color: var(--ink);
  }
}

.drop-row--goods img {
  width: 24px;
  height: 24px;
  border-radius: 5px;
  object-fit: cover;
}

.drop-row--danger {
  color: var(--clay);

  &:hover {
    background: var(--clay-soft);
    color: var(--clay);
  }
}

.drop-hint {
  font-size: 11px;
  color: var(--muted);
}

.drop-empty {
  padding: 22px 12px;
  text-align: center;
  font-size: 12px;
  color: var(--muted);
}

.drop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 10px 8px;

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 14px;
  }

  span {
    font-size: 11px;
    color: var(--muted);
  }
}

.bell-drop {
  width: 320px;
  max-width: calc(100vw - 40px);
}

.todo-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 8px;
  text-align: left;
  color: var(--ink-2);
  transition: background 0.14s;

  &:hover {
    background: var(--surface-2);
  }

  > .app-icon {
    color: var(--muted);
  }
}

.todo-row__icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--green-soft);
  color: var(--green);
  flex-shrink: 0;
}

.todo-row__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.4;

  strong {
    font-size: 12px;
    font-weight: 500;
    color: var(--ink);
  }

  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.drop-foot {
  margin-top: 4px;
  padding: 8px 10px 4px;
  border-top: 1px solid var(--line);
  font-size: 11.5px;

  a {
    color: var(--green);

    &:hover {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }
}

.user-drop {
  width: 224px;
}

.user-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  margin-bottom: 4px;
  border-bottom: 1px solid var(--line);

  .avatar {
    width: 34px;
    height: 34px;
  }

  > span {
    display: flex;
    flex-direction: column;
    line-height: 1.35;

    strong {
      font-size: 12.5px;
      font-weight: 500;
    }

    span {
      font-size: 10.5px;
      color: var(--muted);
    }
  }
}

.user-drop .divider {
  margin: 4px 6px;
}

.drop-enter-active,
.drop-leave-active {
  transition: opacity 0.16s, transform 0.16s var(--ease);
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-5px) scale(0.985);
}

@media (max-width: 1024px) {
  .topbar__menu {
    display: none;
  }

  .topbar__mobile-menu {
    display: inline-flex;
  }

  .topbar {
    padding: 0 18px;
  }
}

@media (max-width: 860px) {
  .topbar__search {
    width: 38px;

    .search-kbd,
    .input {
      display: none;
    }

    .search-box {
      width: 32px;
      height: 32px;
      border: 1px solid var(--line);
      border-radius: 9px;
      justify-content: center;

      .app-icon {
        position: static;
      }
    }
  }

  .topbar__search.is-expanded {
    width: 236px;

    .input {
      display: block;
      height: 32px;
      padding-left: 31px;
      padding-right: 12px;
    }

    .search-box {
      width: 100%;
      justify-content: flex-start;

      .app-icon {
        position: absolute;
        left: 10px;
      }
    }
  }

  .user-meta,
  .user-caret {
    display: none;
  }

  .crumbs span:not(.crumbs__root) {
    display: none;
  }
}
</style>
