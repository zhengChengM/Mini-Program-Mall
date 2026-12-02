<template>
  <view class="page-body points" :class="theme.className">
    <view class="hero">
      <view class="orb orb--one" />
      <text class="hero-label">当前积分</text>
      <view class="balance">
        <text class="num">{{ wallet.points }}</text>
        <text class="unit">分</text>
      </view>
      <text class="hero-tip">每 {{ ratio }} 积分可兑换 ¥1 余额</text>
      <view class="member">
        <text class="member-level">{{ info.level }}</text>
        <view class="growth">
          <view class="growth-bar">
            <view class="growth-fill" :style="{ width: growthPercent + '%' }" />
          </view>
          <text class="growth-text">
            {{ info.nextThreshold ? `成长值 ${info.growth} / ${info.nextThreshold}` : `成长值 ${info.growth} · 已满级` }}
          </text>
        </view>
        <text v-if="info.freeShipping" class="member-benefit">Lv.4 及以上会员享全场免运费</text>
      </view>
    </view>

    <view class="section-head">
      <text class="title serif">积分兑换</text>
      <text class="sub">EXCHANGE</text>
    </view>

    <view class="card">
      <view class="field">
        <text class="label">兑换积分</text>
        <input v-model="pointsText" class="input" type="number" placeholder="请输入积分数" />
      </view>

      <view class="preview">
        <text class="preview-label">预计到账</text>
        <text class="preview-value">¥{{ formatPrice(amount) }}</text>
      </view>

      <view class="quick">
        <view v-for="item in quickList" :key="item" class="quick-item" @tap="pick(item)">
          {{ item }}
        </view>
        <view class="quick-item" @tap="pick(wallet.points)">全部</view>
      </view>

      <view class="btn btn--primary" :class="{ 'btn--disabled': !canExchange }" @tap="submit">
        立即兑换
      </view>
    </view>

    <view class="section-head">
      <text class="title serif">积分明细</text>
      <text class="sub">HISTORY</text>
    </view>

    <view class="card history">
      <view v-for="item in history" :key="item.id" class="log">
        <view class="log-left">
          <view class="log-dot" :class="item.type" />
          <view class="log-info">
            <text class="log-title">{{ item.title }}</text>
            <text class="log-time">{{ item.time }}</text>
          </view>
        </view>
        <text class="log-amount" :class="item.type">
          {{ item.amount > 0 ? '+' : '' }}{{ item.amount }}
        </text>
      </view>
      <view v-if="!history.length" class="history-empty">暂无积分明细</view>
    </view>

    <text class="foot-note">兑换金额直接充入账户余额，可在下单支付时使用</text>
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { formatPrice, toast } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const wallet = reactive({ points: 0, balance: 0 })
const info = reactive({ level: '', growth: 0, nextThreshold: null, freeShipping: false })
const ratio = ref(10)
const pointsText = ref('')
const history = ref([])

const quickList = [100, 300, 500, 1000]

const points = computed(() => Math.max(parseInt(pointsText.value || '0', 10) || 0, 0))
const amount = computed(() => Math.round((points.value / ratio.value) * 100) / 100)
const canExchange = computed(() => points.value > 0 && points.value <= wallet.points)
const growthPercent = computed(() => {
  if (!info.nextThreshold) return 100
  return Math.min(Math.round((info.growth / info.nextThreshold) * 100), 100)
})

const load = async () => {
  const data = await api.getPointsOverview()
  wallet.points = data.points
  ratio.value = data.ratio || 10
  Object.assign(info, {
    level: data.level || '',
    growth: data.growth || 0,
    nextThreshold: data.nextThreshold,
    freeShipping: Boolean(data.freeShipping)
  })
  history.value = data.history || []
}

const pick = (value) => {
  pointsText.value = String(Math.min(value, wallet.points))
}

const submit = async () => {
  if (!canExchange.value) {
    toast(points.value > wallet.points ? '积分不足' : '请输入兑换积分数')
    return
  }
  try {
    const data = await api.exchangePoints(points.value)
    wallet.points = data.points
    wallet.balance = data.balance
    pointsText.value = ''
    toast(`已兑换 ¥${formatPrice(data.exchanged)}`)
    await load()
  } catch (e) {
    /* 错误提示已统一处理 */
  }
}

onLoad(() => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  load()
})
</script>

<style lang="scss" scoped>
.points {
  padding: 20rpx 32rpx 60rpx;
}
.hero {
  position: relative;
  padding: 36rpx 32rpx 34rpx;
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
    width: 240rpx;
    height: 240rpx;
    right: -90rpx;
    top: -110rpx;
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
  gap: 8rpx;
  margin-top: 12rpx;

  .num {
    font-family: var(--serif);
    font-size: 76rpx;
    line-height: 1.1;
  }
  .unit {
    font-size: 24rpx;
    color: rgba(242, 236, 221, 0.7);
  }
}
.hero-tip {
  display: block;
  margin-top: 10rpx;
  font-size: 21rpx;
  color: rgba(242, 236, 221, 0.6);
}
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 44rpx 4rpx 22rpx;

  .title {
    font-size: 34rpx;
  }
  .sub {
    font-size: 18rpx;
    letter-spacing: 3rpx;
    color: var(--muted);
  }
}
.card {
  padding: 8rpx 28rpx 30rpx;
  background: var(--card);
}
.field {
  display: flex;
  align-items: center;
  height: 100rpx;
  border-bottom: 1rpx solid var(--line);

  .label {
    width: 160rpx;
    font-size: 26rpx;
    color: var(--ink-2);
  }
  .input {
    flex: 1;
    font-size: 30rpx;
    color: var(--ink);
  }
}
.preview {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 26rpx 0 8rpx;

  .preview-label {
    font-size: 23rpx;
    color: var(--muted);
  }
  .preview-value {
    font-family: var(--serif);
    font-size: 40rpx;
    color: var(--clay);
  }
}
.quick {
  display: flex;
  gap: 14rpx;
  margin: 22rpx 0 32rpx;
}
.quick-item {
  flex: 1;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  border: 1rpx solid var(--line);
  font-size: 23rpx;
  color: var(--ink-2);
  background: rgba(242, 236, 224, 0.4);

  &:active {
    border-color: var(--green);
    color: var(--green);
  }
}
.foot-note {
  display: block;
  margin-top: 24rpx;
  text-align: center;
  font-size: 20rpx;
  color: var(--muted);
}

.member {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  margin-top: 22rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid rgba(231, 216, 187, 0.16);
}
.member-level {
  font-size: 22rpx;
  letter-spacing: 1rpx;
  color: #e8d9ba;
}
.growth {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.growth-bar {
  flex: 1;
  height: 8rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.growth-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #c7a469, #e3d3b4);
}
.growth-text {
  font-size: 19rpx;
  color: rgba(242, 236, 221, 0.65);
  white-space: nowrap;
}
.member-benefit {
  font-size: 19rpx;
  color: #d9c9a8;
}

.history {
  padding-bottom: 8rpx;
}
.log {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  padding: 22rpx 0;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: 0;
  }
}
.log-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
  min-width: 0;
}
.log-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: var(--green);
  flex-shrink: 0;

  &.expense {
    background: var(--clay);
  }
}
.log-info {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}
.log-title {
  font-size: 24rpx;
  color: var(--ink);
}
.log-time {
  font-size: 20rpx;
  color: var(--muted);
}
.log-amount {
  font-family: var(--serif);
  font-size: 28rpx;
  color: var(--green);

  &.expense {
    color: var(--clay);
  }
}
.history-empty {
  padding: 40rpx 0;
  text-align: center;
  font-size: 22rpx;
  color: var(--muted);
}
</style>
