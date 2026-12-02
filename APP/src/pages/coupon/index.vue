<template>
  <view class="page-body coupon-center" :class="theme.className">
    <view class="hero">
      <text class="hero-label">COUPON · 领券中心</text>
      <text class="hero-title serif">把山野的优惠，收进口袋</text>
      <text class="hero-tip">领取后可在「我的优惠券」中查看，下单时自动可用</text>
      <view class="hero-actions">
        <text class="hero-link" @tap="goMine">我的优惠券 ›</text>
      </view>
    </view>

    <view v-for="item in list" :key="item.id" class="coupon" :class="{ 'is-done': !item.canClaim }">
      <view class="stub">
        <view class="amount">
          <text class="unit">¥</text>
          <text class="num">{{ formatPrice(item.amount) }}</text>
        </view>
        <text class="cond">{{ Number(item.min) ? `满 ¥${formatPrice(item.min)} 可用` : '无门槛' }}</text>
        <text class="stub-tag">{{ item.tag || '优惠券' }}</text>
      </view>
      <view class="main">
        <view class="head">
          <text class="title">{{ item.title }}</text>
          <text class="scope">{{ item.scope }}</text>
        </view>
        <text class="date">有效期至 {{ item.endAt || '长期有效' }}</text>
        <text class="limit">每人限领 {{ item.limitPerUser }} 张 · 已领 {{ item.claimed }} 张</text>
        <view
          class="btn claim-btn"
          :class="claimClass(item)"
          @tap="claim(item)"
        >
          {{ claimText(item) }}
        </view>
      </view>
    </view>

    <view v-if="!list.length && !loading" class="empty">
      <text class="empty-glyph serif">券</text>
      <text class="empty-title">暂时没有可领取的优惠券</text>
      <text class="empty-desc">关注店铺，新券上线会第一时间通知你</text>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { formatPrice, toast } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const list = ref([])
const loading = ref(false)
const claiming = ref('')

const load = async () => {
  loading.value = true
  try {
    const data = await api.getCoupons()
    list.value = (data || []).map((item) => ({
      ...item,
      claimed: Number(item.claimed || 0),
      canClaim: Boolean(item.canClaim) && Boolean(item.started)
    }))
  } finally {
    loading.value = false
  }
}

const claimText = (item) => {
  if (!item.started) return '未开始'
  if (claiming.value === item.id) return '领取中…'
  if (!item.canClaim) return '已领取'
  return '立即领取'
}

const claimClass = (item) =>
  !item.canClaim || !item.started ? 'btn--ghost btn--disabled' : 'btn--primary'

const claim = async (item) => {
  if (!item.canClaim || !item.started || claiming.value) return
  if (!user.isLogin) {
    uni.navigateTo({ url: '/pages/login/index' })
    return
  }
  claiming.value = item.id
  try {
    await api.claimCoupon(item.id)
    toast('领取成功，已放入我的优惠券')
    await load()
  } catch (e) {
    /* 错误提示已统一处理 */
  } finally {
    claiming.value = ''
  }
}

const goMine = () => {
  if (!user.isLogin) {
    uni.navigateTo({ url: '/pages/login/index' })
    return
  }
  uni.navigateTo({ url: '/pages/user/coupons' })
}

onLoad(() => {
  applyThemeChrome()
})

onShow(() => {
  load()
})
</script>

<style lang="scss" scoped>
.coupon-center {
  min-height: 100vh;
  padding: 20rpx 32rpx 60rpx;
  box-sizing: border-box;
}

.hero {
  padding: 40rpx 32rpx;
  margin-bottom: 26rpx;
  border-radius: 32rpx;
  background: linear-gradient(135deg, #24443a 0%, #1b3129 64%, #16271f 100%);
  color: #f2ecdd;
}
.hero-label {
  font-size: 19rpx;
  letter-spacing: 3rpx;
  color: rgba(242, 236, 221, 0.6);
}
.hero-title {
  display: block;
  margin-top: 14rpx;
  font-size: 38rpx;
  line-height: 1.4;
}
.hero-tip {
  display: block;
  margin-top: 12rpx;
  font-size: 21rpx;
  color: rgba(242, 236, 221, 0.6);
}
.hero-actions {
  margin-top: 22rpx;
}
.hero-link {
  font-size: 22rpx;
  color: #e3d3b4;
}

.coupon {
  display: flex;
  margin-bottom: 20rpx;
  background: var(--card);
  overflow: hidden;

  &.is-done {
    opacity: 0.72;
  }
}

.stub {
  width: 200rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  padding: 28rpx 0;
  background: linear-gradient(160deg, rgba(199, 164, 105, 0.22), rgba(199, 164, 105, 0.08));
}
.amount {
  display: flex;
  align-items: baseline;
  color: var(--clay);

  .unit {
    font-size: 24rpx;
  }
  .num {
    font-family: var(--serif);
    font-size: 52rpx;
    line-height: 1.1;
  }
}
.cond {
  font-size: 19rpx;
  color: var(--ink-2);
}
.stub-tag {
  margin-top: 4rpx;
  padding: 2rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(182, 92, 63, 0.12);
  font-size: 18rpx;
  color: var(--clay);
}

.main {
  flex: 1;
  min-width: 0;
  padding: 24rpx 24rpx 22rpx;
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
.scope {
  flex-shrink: 0;
  font-size: 19rpx;
  color: var(--muted);
}
.date,
.limit {
  font-size: 20rpx;
  color: var(--muted);
}
.claim-btn {
  align-self: flex-end;
  min-width: 160rpx;
  height: 62rpx;
  margin-top: 10rpx;
  padding: 0 24rpx;
  font-size: 23rpx;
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
  font-size: 28rpx;
  color: var(--ink);
}
.empty-desc {
  margin-top: 10rpx;
  font-size: 22rpx;
  color: var(--muted);
}
</style>
