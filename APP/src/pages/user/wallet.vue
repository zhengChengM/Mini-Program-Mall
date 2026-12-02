<template>
  <view class="page-body wallet" :class="theme.className">
    <view class="hero">
      <view class="orb orb--one" />
      <view class="orb orb--two" />
      <text class="hero-label">账户余额（元）</text>
      <view class="balance">
        <text class="unit">¥</text>
        <text class="num">{{ formatPrice(wallet.balance) }}</text>
      </view>
      <view class="hero-actions">
        <view class="hero-btn" @tap="recharge">充值</view>
        <view class="hero-btn hero-btn--ghost" @tap="withdraw">提现</view>
      </view>
    </view>

    <view class="stats">
      <view class="stat" @tap="goPoints">
        <text class="stat-num serif">{{ wallet.points }}</text>
        <text class="stat-label">积分 ›</text>
      </view>
      <view class="stat-line" />
      <view class="stat" @tap="goCoupons">
        <text class="stat-num serif">{{ wallet.couponCount }}</text>
        <text class="stat-label">优惠券 ›</text>
      </view>
      <view class="stat-line" />
      <view class="stat">
        <text class="stat-num serif">{{ formatPrice(promotion.stats.pending) }}</text>
        <text class="stat-label">待结算佣金</text>
      </view>
    </view>

    <view class="section-head">
      <text class="title serif">收支明细</text>
      <text class="sub">RECENT</text>
    </view>

    <view class="card">
      <view v-for="item in wallet.transactions" :key="item.id" class="row">
        <view class="row-left">
          <view class="dot" :class="item.type" />
          <view class="row-info">
            <text class="row-title">{{ item.title }}</text>
            <text v-if="item.note" class="row-note">{{ item.note }}</text>
            <text class="row-time">{{ item.time }}</text>
          </view>
        </view>
        <text class="amount" :class="item.type">
          {{ item.amount > 0 ? '+' : '' }}{{ formatPrice(item.amount) }}
        </text>
      </view>
    </view>

    <text class="foot-note">演示环境：充值 / 提现不会产生真实交易</text>
    <AppFeedback />
  </view>
</template>

<script setup>
import { reactive } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { formatPrice, toast, confirmDialog, promptDialog, actionSheet } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const wallet = reactive({ balance: 0, points: 0, couponCount: 0, transactions: [] })
const promotion = reactive({ stats: { pending: 0 } })

const loadWallet = async () => {
  const [walletData, promotionData] = await Promise.all([api.getWallet(), api.getPromotion()])
  Object.assign(wallet, walletData)
  Object.assign(promotion, promotionData)
}

const goPoints = () => {
  uni.navigateTo({ url: '/pages/user/points' })
}

const goCoupons = () => {
  uni.navigateTo({ url: '/pages/user/coupons' })
}

const recharge = async () => {
  const index = await actionSheet({
    title: '选择充值金额',
    items: ['¥100', '¥300', '¥500', '¥1000']
  })
  if (index < 0) return
  const amount = [100, 300, 500, 1000][index]
  const ok = await confirmDialog({
    title: '模拟充值',
    message: `确认充值 ¥${amount}？`
  })
  if (!ok) return
  try {
    await api.rechargeWallet(amount)
    await loadWallet()
    toast('充值成功（演示）')
  } catch (e) {
    /* 错误提示已统一处理 */
  }
}

const withdraw = async () => {
  if (wallet.balance <= 0) {
    toast('暂无可提现余额')
    return
  }
  const content = await promptDialog({
    title: '提现到微信零钱',
    message: `可提现 ¥${formatPrice(wallet.balance)}`,
    placeholder: '请输入提现金额',
    inputType: 'digit',
    confirmText: '提现'
  })
  if (!content) return
  const amount = Number(content)
  if (!(amount > 0)) {
    toast('请输入正确的提现金额')
    return
  }
  if (amount > wallet.balance) {
    toast('超出可提现余额')
    return
  }
  try {
    const data = await api.withdrawWallet(amount)
    wallet.balance = data.balance
    toast(`已提现 ¥${formatPrice(data.withdrawn)}`)
    await loadWallet()
  } catch (e) {
    /* 错误提示已统一处理 */
  }
}

onLoad(async () => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  await loadWallet()
})

onShow(() => {
  if (user.isLogin) loadWallet()
})
</script>

<style lang="scss" scoped>
.wallet {
  padding: 20rpx 32rpx 60rpx;
}
.hero {
  position: relative;
  padding: 36rpx 32rpx 30rpx;
  border-radius: 32rpx;
  background: linear-gradient(135deg, #24443a 0%, #1b3129 64%, #16271f 100%);
  color: #f2ecdd;
  overflow: hidden;
}
.orb {
  position: absolute;
  border-radius: 50%;
  border: 1rpx solid rgba(231, 216, 187, 0.16);

  &--one {
    width: 320rpx;
    height: 320rpx;
    right: -120rpx;
    top: -140rpx;
  }

  &--two {
    width: 190rpx;
    height: 190rpx;
    right: -20rpx;
    top: -40rpx;
    background: rgba(199, 164, 105, 0.08);
  }
}
.hero-label {
  font-size: 21rpx;
  letter-spacing: 2rpx;
  color: rgba(242, 236, 221, 0.65);
}
.balance {
  display: flex;
  align-items: baseline;
  gap: 6rpx;
  margin-top: 16rpx;
}
.balance .unit {
  font-size: 26rpx;
  color: rgba(242, 236, 221, 0.7);
}
.balance .num {
  font-family: var(--serif);
  font-size: 76rpx;
  line-height: 1;
}
.hero-actions {
  display: flex;
  gap: 18rpx;
  margin-top: 30rpx;
}
.hero-btn {
  height: 64rpx;
  padding: 0 38rpx;
  border-radius: 32rpx;
  background: #f3ecdc;
  color: #1f332a;
  font-size: 23rpx;
  display: flex;
  align-items: center;

  &--ghost {
    background: transparent;
    border: 1rpx solid rgba(243, 236, 220, 0.4);
    color: #f3ecdc;
  }
}
.stats {
  display: flex;
  align-items: center;
  margin-top: 22rpx;
  padding: 28rpx 10rpx;
  border-radius: 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
}
.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}
.stat-num {
  font-size: 34rpx;
}
.stat-label {
  font-size: 19rpx;
  color: var(--muted);
}
.stat-line {
  width: 1rpx;
  height: 40rpx;
  background: var(--line);
}
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 44rpx 4rpx 20rpx;

  .title {
    font-size: 32rpx;
  }

  .sub {
    font-size: 16rpx;
    letter-spacing: 3rpx;
    color: var(--muted);
  }
}
.card {
  padding: 6rpx 24rpx;
  border-radius: 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 0;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: none;
  }
}
.row-left {
  display: flex;
  align-items: center;
  gap: 18rpx;
}
.dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: var(--green);

  &.expense {
    background: var(--clay);
  }
}
.row-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.row-title {
  font-size: 24rpx;
}
.row-note {
  display: block;
  margin-top: 2rpx;
  font-size: 19rpx;
  color: var(--clay);
}
.row-time {
  font-size: 18rpx;
  color: var(--muted);
}
.amount {
  font-family: var(--serif);
  font-size: 28rpx;

  &.income {
    color: var(--green);
  }

  &.expense {
    color: var(--ink-2);
  }
}
.foot-note {
  display: block;
  text-align: center;
  padding: 40rpx 0 0;
  font-size: 18rpx;
  color: var(--muted);
}
</style>
