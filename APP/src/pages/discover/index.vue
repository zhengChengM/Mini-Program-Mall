<template>
  <view class="page-body discover" :class="theme.className">
    <view class="head" :style="{ paddingTop: statusBar + 'px', paddingRight: gap ? gap + 'px' : '32rpx' }">
      <view class="title-row">
        <view>
          <text class="title serif">{{ theme.brand.discoverTitle }}</text>
          <text class="en">{{ theme.brand.discoverEn }}</text>
        </view>
        <view class="filter-entry" @tap="drawerVisible = true">
          <view class="ic ic--filter" />
          <view v-if="hasFilter" class="filter-dot" />
        </view>
      </view>

      <view class="search-box">
        <view class="ic ic--search" />
        <input
          v-model="keyword"
          class="search-input"
          type="text"
          confirm-type="search"
          :placeholder="theme.brand.searchPlaceholder"
          placeholder-class="ph"
          @input="onInput"
          @confirm="doSearch"
        />
        <view v-if="keyword" class="clear" @tap="clearKeyword">
          <view class="ic ic--close" />
        </view>
      </view>

      <scroll-view v-if="!keyword" scroll-x class="hot" :show-scrollbar="false">
        <view class="hot-inner">
          <text class="hot-label">热门</text>
          <text
            v-for="word in hotWords"
            :key="word"
            class="hot-word"
            @tap="pickHot(word)"
          >
            {{ word }}
          </text>
        </view>
      </scroll-view>
    </view>

    <view class="sort-bar">
      <view class="tabs">
        <view
          v-for="tab in tabs"
          :key="tab.value"
          class="tab"
          :class="{ on: isActive(tab) }"
          @tap="switchSort(tab)"
        >
          <text>{{ tab.label }}</text>
          <view v-if="tab.value === 'price'" class="sort-caret" :class="priceCaret" />
        </view>
      </view>
      <view class="type-entry" @tap="drawerVisible = true">
        <text class="type-text">{{ activeCategoryName }}</text>
        <view class="ic ic--down" />
      </view>
    </view>

    <view v-if="hasFilter" class="filter-strip">
      <scroll-view scroll-x class="strip-scroll" :show-scrollbar="false">
        <view class="strip-inner">
          <view v-if="filters.category !== 'all'" class="strip-chip">
            <text>{{ activeCategoryName }}</text>
            <view class="strip-close" @tap="clearCategory">
              <view class="ic ic--close" />
            </view>
          </view>
          <view v-if="filters.minPrice || filters.maxPrice" class="strip-chip">
            <text>¥{{ filters.minPrice || 0 }} - {{ filters.maxPrice || '不限' }}</text>
            <view class="strip-close" @tap="clearPrice">
              <view class="ic ic--close" />
            </view>
          </view>
          <view v-for="service in filters.services" :key="service" class="strip-chip">
            <text>{{ serviceLabel(service) }}</text>
            <view class="strip-close" @tap="removeService(service)">
              <view class="ic ic--close" />
            </view>
          </view>
          <text class="strip-clear" @tap="resetAll">清除</text>
        </view>
      </scroll-view>
    </view>

    <view class="result-bar">
      <text class="result-count">共 {{ list.length }} 件好物</text>
      <text class="result-tip">{{ theme.brand.discoverTip }}</text>
    </view>

    <view v-if="loading" class="grid">
      <view v-for="n in 4" :key="n" class="skeleton">
        <view class="sk-img" />
        <view class="sk-line" />
        <view class="sk-line sk-line--short" />
      </view>
    </view>

    <view v-else-if="list.length" class="grid">
      <view v-for="goods in list" :key="goods.id" class="grid-item rise">
        <GoodsCard :goods="goods" />
      </view>
    </view>

    <EmptyState
      v-else
      title="没有找到相关好物"
      desc="换个关键词，或者放宽筛选条件看看"
      action="重置筛选"
      @action="resetAll"
    />

    <AppTabBar active="discover" />

    <FilterDrawer
      v-model="drawerVisible"
      :category-list="categories"
      :category="filters.category"
      :min-price="filters.minPrice"
      :max-price="filters.maxPrice"
      :services="filters.services"
      @confirm="applyFilters"
    />
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '@/api'
import { statusBarHeight, capsuleGap } from '@/utils'
import theme from '@/theme'

const statusBar = statusBarHeight()
const gap = capsuleGap()

const hotWords = ['茶器', '香薰', '羊绒', '手冲', '礼盒']
const tabs = [
  { label: '推荐', value: 'default' },
  { label: '销量', value: 'sales' },
  { label: '价格', value: 'price' },
  { label: '新品', value: 'new' }
]

const categories = ref([{ id: 'all', name: '全部类型' }])
const keyword = ref('')
const sort = ref('default')
const list = ref([])
const loading = ref(true)
const drawerVisible = ref(false)
const filters = reactive({ category: 'all', minPrice: 0, maxPrice: 0, services: [] })

let keywordTimer = null

const activeCategoryName = computed(
  () => categories.value.find((item) => item.id === filters.category)?.name || '全部类型'
)
const hasFilter = computed(
  () =>
    filters.category !== 'all' ||
    filters.minPrice > 0 ||
    filters.maxPrice > 0 ||
    filters.services.length > 0
)
const priceCaret = computed(() => {
  if (sort.value === 'priceAsc') return 'up'
  if (sort.value === 'priceDesc') return 'down'
  return ''
})

const isActive = (tab) => {
  if (tab.value === 'price') return sort.value === 'priceAsc' || sort.value === 'priceDesc'
  return sort.value === tab.value
}

const serviceLabel = (value) =>
  ({ freeShipping: '包邮', new: '新品', stock: '现货' }[value] || value)

const fetchList = async () => {
  loading.value = true
  const data = await api.getGoodsList({
    keyword: keyword.value,
    category: filters.category,
    sort: sort.value,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    services: filters.services
  })
  list.value = data
  loading.value = false
}

const doSearch = () => {
  clearTimeout(keywordTimer)
  fetchList()
}

const onInput = () => {
  clearTimeout(keywordTimer)
  keywordTimer = setTimeout(fetchList, 280)
}

const clearKeyword = () => {
  keyword.value = ''
  fetchList()
}

const pickHot = (word) => {
  keyword.value = word
  fetchList()
}

const switchSort = (tab) => {
  if (tab.value === 'price') {
    sort.value = sort.value === 'priceAsc' ? 'priceDesc' : 'priceAsc'
  } else {
    sort.value = tab.value
  }
  fetchList()
}

const applyFilters = (payload) => {
  filters.category = payload.category
  filters.minPrice = payload.minPrice
  filters.maxPrice = payload.maxPrice
  filters.services = payload.services
  fetchList()
}

const clearCategory = () => {
  filters.category = 'all'
  fetchList()
}
const clearPrice = () => {
  filters.minPrice = 0
  filters.maxPrice = 0
  fetchList()
}
const removeService = (service) => {
  filters.services = filters.services.filter((item) => item !== service)
  fetchList()
}
const resetAll = () => {
  keyword.value = ''
  sort.value = 'default'
  filters.category = 'all'
  filters.minPrice = 0
  filters.maxPrice = 0
  filters.services = []
  fetchList()
}

onLoad(async (options) => {
  const data = await api.getCategories()
  categories.value = [{ id: 'all', name: '全部类型' }, ...data.filter((item) => item.id !== 'all')]
  if (options?.category) filters.category = options.category
  fetchList()
})
</script>

<style lang="scss" scoped>
.discover {
  padding-bottom: calc(180rpx + env(safe-area-inset-bottom));
}
.head {
  padding: 10rpx 32rpx 0;
}
.title-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 14rpx 0 24rpx;
}
.title {
  display: block;
  font-size: 54rpx;
  letter-spacing: 3rpx;
  line-height: 1.1;
}
.en {
  display: block;
  margin-top: 10rpx;
  font-size: 17rpx;
  letter-spacing: 3rpx;
  color: var(--muted);
}
.filter-entry {
  position: relative;
  width: 76rpx;
  height: 76rpx;
  border-radius: 24rpx;
  border: 1rpx solid rgba(29, 34, 28, 0.12);
  background: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ink);
}
.filter-dot {
  position: absolute;
  top: 16rpx;
  right: 16rpx;
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: var(--clay);
}
.search-box {
  display: flex;
  align-items: center;
  gap: 16rpx;
  height: 84rpx;
  padding: 0 26rpx;
  border-radius: 42rpx;
  background: #fffdf8;
  border: 1rpx solid rgba(29, 34, 28, 0.08);
  color: var(--muted);
}
.search-input {
  flex: 1;
  font-size: 25rpx;
  color: var(--ink);
}
.ph {
  color: #a9a599;
}
.clear {
  width: 44rpx;
  height: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
}
.hot {
  margin-top: 20rpx;
  white-space: nowrap;
}
.hot-inner {
  display: inline-flex;
  align-items: center;
  gap: 14rpx;
  padding: 4rpx 2rpx;
}
.hot-label {
  font-size: 19rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
}
.hot-word {
  padding: 8rpx 20rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.55);
  font-size: 21rpx;
  color: var(--ink-2);
}
.sort-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx 16rpx;
}
.tabs {
  display: flex;
  align-items: center;
  gap: 38rpx;
}
.tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 25rpx;
  color: var(--muted);
  padding-bottom: 10rpx;
  transition: color 0.2s;

  &.on {
    color: var(--ink);
    font-weight: 600;

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: 0;
      width: 22rpx;
      height: 4rpx;
      margin-left: -11rpx;
      border-radius: 2rpx;
      background: var(--green);
    }
  }
}
.sort-caret {
  width: 0;
  height: 0;
  border-left: 5rpx solid transparent;
  border-right: 5rpx solid transparent;

  &.up {
    border-bottom: 7rpx solid var(--ink);
  }

  &.down {
    border-top: 7rpx solid var(--ink);
  }
}
.type-entry {
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 22rpx;
  color: var(--ink-2);
  padding: 10rpx 18rpx;
  border-radius: 24rpx;
  background: rgba(31, 58, 46, 0.06);
}
.filter-strip {
  padding: 4rpx 0 4rpx;
}
.strip-scroll {
  white-space: nowrap;
}
.strip-inner {
  display: inline-flex;
  align-items: center;
  gap: 14rpx;
  padding: 8rpx 32rpx;
}
.strip-chip {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  height: 52rpx;
  padding: 0 14rpx 0 20rpx;
  border-radius: 26rpx;
  background: #eef0e7;
  color: var(--green);
  font-size: 21rpx;
}
.strip-close {
  width: 34rpx;
  height: 34rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: scale(0.7);
}
.strip-clear {
  font-size: 21rpx;
  color: var(--muted);
  text-decoration: underline;
  text-underline-offset: 6rpx;
  padding-left: 6rpx;
}
.result-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 32rpx 18rpx;
}
.result-count {
  font-size: 21rpx;
  letter-spacing: 1rpx;
  color: var(--muted);
}
.result-tip {
  font-size: 19rpx;
  color: rgba(140, 138, 127, 0.8);
  letter-spacing: 1rpx;
}
.grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 0 32rpx;
  row-gap: 44rpx;
}
.grid-item {
  width: 48.4%;
}
.skeleton {
  width: 48.4%;
}
.sk-img {
  height: 334rpx;
  border-radius: 24rpx;
  background: linear-gradient(100deg, #ece5d8 20%, #f4eee3 40%, #ece5d8 60%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite linear;
}
.sk-line {
  height: 22rpx;
  margin-top: 20rpx;
  border-radius: 4rpx;
  background: #ece5d8;

  &--short {
    width: 50%;
    margin-top: 12rpx;
  }
}
@keyframes shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}
</style>
