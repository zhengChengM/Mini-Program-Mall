<template>
  <view class="page-body my-coupons" :class="theme.className">
    <view class="tabs">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="tab"
        :class="{ on: status === tab.key }"
        @tap="switchTab(tab.key)"
      >
        <text class="tab-label">{{ tab.label }}</text>
        <text v-if="counts[tab.key]" class="tab-count">{{ counts[tab.key] }}</text>
      </view>
    </view>

    <view v-for="item in list" :key="item.userCouponId" class="coupon" :class="{ 'is-dead': item.useStatus !== 'unused' }">
      <view class="stub">
        <view class="amount">
          <text class="unit">¥</text>
          <text class="num">{{ formatPrice(item.amount) }}</text>
        </view>
        <text class="cond">{{ Number(item.min) ? `满 ¥${formatPrice(item.min)} 可用` : '无门槛' }}</text>
      </view>
      <view class="main">
        <view class="head">
          <text class="title">{{ item.title }}</text>
          <text class="state" :class="`state--${item.useStatus}`">{{ stateText(item.useStatus) }}</text>
        </view>
        <text class="scope">{{ item.scope }} · {{ item.tag || '优惠券' }}</text>
        <text class="date">{{ item.useStatus === 'used' ? `使用于 ${item.usedAt}` : `有效期至 ${item.endAt || '长期有效'}` }}</text>
        <view v-if="item.useStatus === 'unused'" class="btn btn--primary use-btn" @tap="useCoupon">去使用</view>
      </view>
    </view>

    <view v-if="!list.length && !loading" class="empty">
      <text class="empty-glyph serif">券</text>
      <text class="empty-title">{{ emptyText }}</text>
      <view class="btn btn--ghost empty-btn" @tap="goCenter">去领券</view>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { formatPrice } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const status = ref('unused')
const list = ref([])
const all = ref([])
const loading = ref(false)

const tabs = [
  { key: 'unused', label: '未使用' },
  { key: 'used', label: '已使用' },
  { key: 'expired', label: '已失效' }
]

const counts = computed(() => ({
  unused: all.value.filter((item) => item.useStatus === 'unused').length,
  used: all.value.filter((item) => item.useStatus === 'used').length,
  expired: all.value.filter((item) => item.useStatus === 'expired').length
}))

const emptyText = computed(() => {
  if (status.value === 'used') return '还没有使用过优惠券'
  if (status.value === 'expired') return '没有已失效的优惠券'
  return '还没有优惠券，去领一张吧'
})

const stateText = (value) =>
  ({ unused: '未使用', used: '已使用', expired: '已失效' })[value] || ''

const load = async () => {
  loading.value = true
  try {
    all.value = (await api.getMyCoupons('all')) || []
    list.value = all.value.filter((item) => item.useStatus === status.value)
  } finally {
    loading.value = false
  }
}

const switchTab = (key) => {
  status.value = key
  list.value = all.value.filter((item) => item.useStatus === key)
}

const useCoupon = () => {
  uni.navigateTo({ url: '/pages/discover/index' })
}

const goCenter = () => {
  uni.navigateTo({ url: '/pages/coupon/index' })
}

onLoad(() => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
  }
})

onShow(() => {
  if (user.isLogin) load()
})
</script>

<style lang="scss" scoped>
.my-coupons {
  min-height: 100vh;
  padding: 20rpx 32rpx 60rpx;
  box-sizing: border-box;
}

.tabs {
  display: flex;
  gap: 12rpx;
  margin-bottom: 24rpx;
  padding: 8rpx;
  border-radius: 999rpx;
  background: rgba(242, 236, 224, 0.7);
}
.tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 64rpx;
  border-radius: 999rpx;

  &.on {
    background: var(--card);
  }
}
.tab-label {
  font-size: 24rpx;
  color: var(--ink-2);
}
.tab-count {
  font-size: 19rpx;
  color: var(--clay);
}

.coupon {
  display: flex;
  margin-bottom: 20rpx;
  background: var(--card);
  overflow: hidden;

  &.is-dead {
    opacity: 0.66;
  }
}

.stub {
  width: 190rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  padding: 28rpx 0;
  background: linear-gradient(160deg, rgba(199, 164, 105, 0.2), rgba(199, 164, 105, 0.06));
}
.amount {
  display: flex;
  align-items: baseline;
  color: var(--clay);

  .unit {
    font-size: 22rpx;
  }
  .num {
    font-family: var(--serif);
    font-size: 48rpx;
    line-height: 1.1;
  }
}
.cond {
  font-size: 19rpx;
  color: var(--ink-2);
}

.main {
  flex: 1;
  min-width: 0;
  padding: 24rpx 24rpx 20rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}
.title {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: var(--ink);
}
.state {
  flex-shrink: 0;
  font-size: 20rpx;
  color: var(--clay);

  &--used {
    color: var(--muted);
  }
  &--expired {
    color: var(--muted);
  }
}
.scope,
.date {
  font-size: 20rpx;
  color: var(--muted);
}
.use-btn {
  align-self: flex-end;
  min-width: 150rpx;
  height: 60rpx;
  margin-top: 8rpx;
  padding: 0 22rpx;
  font-size: 22rpx;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 140rpx 0;
}
.empty-glyph {
  font-size: 90rpx;
  color: rgba(31, 58, 46, 0.16);
}
.empty-title {
  margin-top: 20rpx;
  font-size: 27rpx;
  color: var(--ink);
}
.empty-btn {
  min-width: 220rpx;
  height: 68rpx;
  margin-top: 26rpx;
  font-size: 23rpx;
}
</style>
