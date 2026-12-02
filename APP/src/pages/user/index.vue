<template>
  <view class="page-body user" :class="theme.className">
    <view class="head" :style="{ paddingTop: statusBar + 'px', paddingRight: gap ? gap + 'px' : '32rpx' }">
      <view class="head-row">
        <view class="brand">
          <text class="brand-cn serif">{{ theme.brand.name }}</text>
          <text class="brand-en">{{ theme.brand.en }}</text>
        </view>
        <view class="settings" @tap="goSettings">
          <view class="gear">
            <view class="gear-dot" />
          </view>
          <text>设置</text>
        </view>
      </view>

      <view class="profile" @tap="handleProfileTap">
        <view class="avatar-wrap">
          <image v-if="user.isLogin && user.profile?.avatar" class="avatar" :src="user.profile.avatar" mode="aspectFill" />
          <view v-else class="avatar avatar--empty serif">{{ theme.brand.name.slice(-1) }}</view>
          <view v-if="user.isLogin" class="level">{{ user.profile?.level }}</view>
        </view>
        <view class="profile-info">
          <template v-if="user.isLogin">
            <text class="nickname serif">{{ user.profile.nickname }}</text>
            <text class="account">{{ accountText }}</text>
            <text class="bio">{{ user.profile.bio || theme.user.bio }}</text>
          </template>
          <template v-else>
            <text class="nickname serif">你好，{{ theme.user.guest }}</text>
            <text class="account">登录后查看订单、收藏与钱包</text>
            <view class="login-btn">
              <text>登录 / 注册</text>
              <text class="arrow">→</text>
            </view>
          </template>
        </view>
        <view v-if="user.isLogin" class="ic ic--chevron profile-arrow" />
      </view>
    </view>

    <view class="wallet" @tap="goWallet">
      <view class="wallet-orb wallet-orb--one" />
      <view class="wallet-orb wallet-orb--two" />
      <view class="wallet-head">
        <text class="wallet-label">我的钱包</text>
        <text class="wallet-more">明细 →</text>
      </view>
      <view class="balance">
        <text class="balance-unit">¥</text>
        <text class="balance-num">{{ user.isLogin ? formatPrice(wallet.balance) : '0.00' }}</text>
      </view>
      <view class="wallet-stats">
        <view class="stat" @tap="goPoints">
          <text class="stat-num">{{ user.isLogin ? wallet.points : 0 }}</text>
          <text class="stat-label">积分 ›</text>
        </view>
        <view class="stat-line" />
        <view class="stat">
          <text class="stat-num">{{ user.isLogin ? wallet.couponCount : 0 }}</text>
          <text class="stat-label">优惠券</text>
        </view>
        <view class="stat-line" />
        <view class="stat">
          <text class="stat-num">{{ user.isLogin ? formatPrice(promotion.stats.monthCommission) : '0.00' }}</text>
          <text class="stat-label">本月佣金</text>
        </view>
      </view>
    </view>

    <view class="card orders" @tap="goOrders('all')">
      <view class="card-head">
        <text class="card-title serif">我的订单</text>
        <view class="card-more">
          <text>全部订单</text>
          <view class="ic ic--chevron" />
        </view>
      </view>
      <view class="order-grid">
        <view
          v-for="item in orderEntries"
          :key="item.status"
          class="order-cell"
          @tap.stop="goOrders(item.status)"
        >
          <view class="order-icon">
            <text class="order-glyph serif">{{ item.glyph }}</text>
            <text v-if="user.isLogin && orderCounts[item.status]" class="order-badge">{{ orderCounts[item.status] }}</text>
          </view>
          <text class="order-label">{{ item.label }}</text>
        </view>
      </view>
    </view>

    <view class="promo" @tap="goPromotion">
      <view class="promo-sun" />
      <view class="promo-copy">
        <text class="promo-eyebrow">{{ theme.brand.partner }}</text>
        <text class="promo-title serif">邀请好友，一起逛{{ theme.brand.name }}</text>
        <text class="promo-desc">好友首单成交，你可获得 8% 佣金</text>
      </view>
      <view class="promo-cta">去看看 →</view>
    </view>

    <view class="card menu">
      <view v-for="item in menu" :key="item.label" class="menu-row" @tap="handleMenu(item)">
        <view class="menu-left">
          <text class="menu-glyph serif">{{ item.glyph }}</text>
          <text class="menu-label">{{ item.label }}</text>
        </view>
        <view class="menu-right">
          <text v-if="item.value" class="menu-value">{{ item.value }}</text>
          <view class="ic ic--chevron" />
        </view>
      </view>
    </view>

    <view class="user-footer">
      <text class="footer-line serif">{{ theme.brand.slogan }}</text>
      <text class="footer-version">{{ theme.brand.footerEn }} · v1.0.0</text>
    </view>

    <AppTabBar active="user" />
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { formatPrice, maskPhone, statusBarHeight, capsuleGap } from '@/utils'
import theme from '@/theme'

const statusBar = statusBarHeight()
const gap = capsuleGap()
const user = useUserStore()

const wallet = reactive({ balance: 328.5, points: 1260, couponCount: 4 })
const promotion = reactive({ stats: { monthCommission: 286.4 } })
const orderCounts = ref({})
const unread = ref(0)

const orderEntries = [
  { status: 'unpaid', label: '待付款', glyph: '付' },
  { status: 'unshipped', label: '待发货', glyph: '发' },
  { status: 'shipped', label: '待收货', glyph: '收' },
  { status: 'unrated', label: '待评价', glyph: '评' },
  { status: 'refund', label: '退款/售后', glyph: '退' }
]

const menu = computed(() => [
  { key: 'favorites', label: '我的收藏', glyph: '藏', value: user.isLogin ? `${user.favoriteCount} 件` : '' },
  { key: 'addresses', label: '收货地址', glyph: '址', value: '' },
  { key: 'coupons', label: '我的优惠券', glyph: '券', value: '' },
  { key: 'notifications', label: '消息通知', glyph: '信', value: unread.value ? `${unread.value} 条未读` : '' },
  { key: 'promotion', label: '推广中心', glyph: '推', value: user.isLogin ? promotion.level || '' : '' },
  { key: 'profile', label: '个人资料', glyph: '我', value: '' },
  { key: 'settings', label: '账号设置', glyph: '设', value: '' }
])

const accountText = computed(() => {
  if (!user.profile) return ''
  if (user.profile.phone) return maskPhone(user.profile.phone)
  if (user.profile.email) return user.profile.email
  return '已通过第三方账号登录'
})

const ensureLogin = () => {
  if (user.isLogin) return true
  uni.navigateTo({ url: '/pages/login/index' })
  return false
}

const handleProfileTap = () => {
  if (!user.isLogin) {
    uni.navigateTo({ url: '/pages/login/index' })
    return
  }
  uni.navigateTo({ url: '/pages/user/profile' })
}

const goWallet = () => {
  if (!ensureLogin()) return
  uni.navigateTo({ url: '/pages/user/wallet' })
}

const goPoints = () => {
  if (!ensureLogin()) return
  uni.navigateTo({ url: '/pages/user/points' })
}

const goOrders = (status = 'all') => {
  if (!ensureLogin()) return
  uni.navigateTo({ url: `/pages/user/orders?status=${status}` })
}

const goPromotion = () => {
  if (!ensureLogin()) return
  uni.navigateTo({ url: '/pages/user/promotion' })
}

const goSettings = () => {
  if (!ensureLogin()) return
  uni.navigateTo({ url: '/pages/user/settings' })
}

const handleMenu = (item) => {
  if (!ensureLogin()) return
  if (item.key === 'favorites') uni.navigateTo({ url: '/pages/user/favorites' })
  if (item.key === 'addresses') uni.navigateTo({ url: '/pages/user/addresses' })
  if (item.key === 'coupons') uni.navigateTo({ url: '/pages/user/coupons' })
  if (item.key === 'notifications') uni.navigateTo({ url: '/pages/user/notifications' })
  if (item.key === 'promotion') uni.navigateTo({ url: '/pages/user/promotion' })
  if (item.key === 'profile') uni.navigateTo({ url: '/pages/user/profile' })
  if (item.key === 'settings') uni.navigateTo({ url: '/pages/user/settings' })
}

onShow(async () => {
  if (!user.isLogin) {
    orderCounts.value = {}
    return
  }
  const [walletData, promotionData, orders, notices] = await Promise.all([
    api.getWallet(),
    api.getPromotion(),
    api.getOrders('all'),
    api.getNotifications()
  ])
  unread.value = notices.unread || 0
  Object.assign(wallet, {
    balance: walletData.balance,
    points: walletData.points,
    couponCount: walletData.couponCount
  })
  Object.assign(promotion, promotionData)
  const counts = {}
  orders.forEach((order) => {
    counts[order.status] = (counts[order.status] || 0) + 1
  })
  orderCounts.value = counts
})
</script>

<style lang="scss" scoped>
.user {
  padding-bottom: calc(190rpx + env(safe-area-inset-bottom));
}
.head {
  padding: 10rpx 32rpx 0;
}
.head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 0 26rpx;
}
.brand {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
}
.brand-cn {
  font-size: 40rpx;
  letter-spacing: 5rpx;
}
.brand-en {
  font-size: 15rpx;
  letter-spacing: 3rpx;
  color: var(--muted);
}
.settings {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 21rpx;
  color: var(--muted);
  padding: 10rpx 0;
}
.gear {
  position: relative;
  width: 28rpx;
  height: 28rpx;
  border: 1.5px solid currentColor;
  border-radius: 50%;

  .gear-dot {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 8rpx;
    height: 8rpx;
    margin: -4rpx 0 0 -4rpx;
    border: 1.5px solid currentColor;
    border-radius: 50%;
  }
}
.profile {
  display: flex;
  align-items: center;
  gap: 26rpx;
  padding-bottom: 30rpx;
}
.avatar-wrap {
  position: relative;
  flex-shrink: 0;
}
.avatar {
  width: 132rpx;
  height: 132rpx;
  border-radius: 50%;
  background: #e3dacb;
  border: 3rpx solid rgba(253, 251, 246, 0.9);
}
.avatar--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  color: #8a7d63;
  background: #e8dfcf;
}
.level {
  position: absolute;
  left: 50%;
  bottom: -10rpx;
  transform: translateX(-50%);
  white-space: nowrap;
  padding: 4rpx 14rpx;
  border-radius: 20rpx;
  background: var(--green);
  color: #f1ead8;
  font-size: 16rpx;
  letter-spacing: 1rpx;
}
.profile-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.nickname {
  font-size: 44rpx;
  letter-spacing: 1rpx;
  line-height: 1.2;
}
.account {
  font-size: 21rpx;
  color: var(--muted);
}
.bio {
  font-size: 20rpx;
  color: rgba(140, 138, 127, 0.85);
}
.login-btn {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  align-self: flex-start;
  margin-top: 8rpx;
  padding: 12rpx 28rpx;
  border-radius: 32rpx;
  background: var(--green);
  color: #f7f2e8;
  font-size: 22rpx;
  letter-spacing: 1rpx;

  .arrow {
    font-family: var(--serif);
  }
}
.profile-arrow {
  color: var(--muted);
}

/* 钱包 */
.wallet {
  position: relative;
  margin: 6rpx 32rpx 0;
  padding: 30rpx 32rpx 26rpx;
  border-radius: 30rpx;
  background: linear-gradient(135deg, #24443a 0%, #1b3129 62%, #16271f 100%);
  overflow: hidden;
  color: #f2ecdd;
}
.wallet-orb {
  position: absolute;
  border-radius: 50%;
  border: 1rpx solid rgba(231, 216, 187, 0.16);

  &--one {
    width: 300rpx;
    height: 300rpx;
    right: -110rpx;
    top: -120rpx;
  }

  &--two {
    width: 180rpx;
    height: 180rpx;
    right: -30rpx;
    top: -40rpx;
    background: rgba(199, 164, 105, 0.08);
  }
}
.wallet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.wallet-label {
  font-size: 22rpx;
  letter-spacing: 2rpx;
  color: rgba(242, 236, 221, 0.7);
}
.wallet-more {
  font-size: 19rpx;
  color: rgba(242, 236, 221, 0.55);
}
.balance {
  display: flex;
  align-items: baseline;
  gap: 6rpx;
  margin-top: 18rpx;
}
.balance-unit {
  font-size: 26rpx;
  color: rgba(242, 236, 221, 0.7);
}
.balance-num {
  font-family: var(--serif);
  font-size: 70rpx;
  line-height: 1;
  letter-spacing: 1rpx;
}
.wallet-stats {
  display: flex;
  align-items: center;
  margin-top: 28rpx;
  padding-top: 22rpx;
  border-top: 1rpx solid rgba(242, 236, 221, 0.12);
}
.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.stat-num {
  font-family: var(--serif);
  font-size: 32rpx;
}
.stat-label {
  font-size: 18rpx;
  letter-spacing: 1rpx;
  color: rgba(242, 236, 221, 0.5);
}
.stat-line {
  width: 1rpx;
  height: 40rpx;
  background: rgba(242, 236, 221, 0.12);
  margin: 0 18rpx;
}

/* 订单 */
.card {
  margin: 24rpx 32rpx 0;
  padding: 28rpx 26rpx 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
  border-radius: 30rpx;
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-title {
  font-size: 32rpx;
  letter-spacing: 1rpx;
}
.card-more {
  display: flex;
  align-items: center;
  gap: 2rpx;
  font-size: 21rpx;
  color: var(--muted);
}
.order-grid {
  display: flex;
  margin-top: 34rpx;
}
.order-cell {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
}
.order-icon {
  position: relative;
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background: #f2ece0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.order-glyph {
  font-size: 30rpx;
  color: #6f6a5c;
}
.order-badge {
  position: absolute;
  top: -6rpx;
  right: -6rpx;
  min-width: 30rpx;
  height: 30rpx;
  padding: 0 7rpx;
  border-radius: 15rpx;
  background: var(--clay);
  color: #fff;
  font-size: 18rpx;
  line-height: 30rpx;
  text-align: center;
}
.order-label {
  font-size: 20rpx;
  color: var(--ink-2);
}

/* 推广 */
.promo {
  position: relative;
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin: 24rpx 32rpx 0;
  padding: 28rpx 26rpx;
  border-radius: 30rpx;
  background: #f0e9da;
  border: 1rpx solid rgba(199, 164, 105, 0.25);
  overflow: hidden;
}
.promo-sun {
  position: absolute;
  right: 90rpx;
  top: -60rpx;
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  background: rgba(199, 164, 105, 0.16);
}
.promo-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.promo-eyebrow {
  font-size: 15rpx;
  letter-spacing: 3rpx;
  color: #9c8a63;
}
.promo-title {
  font-size: 32rpx;
  letter-spacing: 1rpx;
}
.promo-desc {
  font-size: 19rpx;
  color: var(--muted);
}
.promo-cta {
  font-size: 20rpx;
  letter-spacing: 1rpx;
  color: #8a6f3c;
  padding: 10rpx 18rpx;
  border: 1rpx solid rgba(138, 111, 60, 0.35);
  border-radius: 26rpx;
  flex-shrink: 0;
}

/* 菜单 */
.menu {
  padding: 6rpx 26rpx;
}
.menu-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 0;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: none;
  }
}
.menu-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}
.menu-glyph {
  width: 48rpx;
  height: 48rpx;
  border-radius: 12rpx;
  background: #f2ece0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  color: #6f6a5c;
}
.menu-label {
  font-size: 25rpx;
}
.menu-right {
  display: flex;
  align-items: center;
  gap: 6rpx;
  color: var(--muted);
}
.menu-value {
  font-size: 20rpx;
}
.user-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: 60rpx 0 20rpx;
}
.footer-line {
  font-size: 24rpx;
  letter-spacing: 5rpx;
  color: rgba(29, 34, 28, 0.32);
}
.footer-version {
  font-size: 16rpx;
  letter-spacing: 2rpx;
  color: rgba(29, 34, 28, 0.28);
}
</style>
