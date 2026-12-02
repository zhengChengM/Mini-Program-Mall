<template>
  <view class="page-body promotion" :class="theme.className">
    <view class="hero">
      <view class="ring ring--one" />
      <view class="ring ring--two" />
      <text class="eyebrow">{{ data.eyebrow || 'SHIYE PARTNER · 山野合伙人' }}</text>
      <view class="title">
        <text v-for="(line, index) in lines" :key="index" class="line">{{ line }}</text>
      </view>
      <text class="desc">好友首单成交，你可获得实付金额 8% 的佣金</text>

      <view class="code-box">
        <view class="code-info">
          <text class="code-label">我的邀请码</text>
          <text class="code-value">{{ data.inviteCode }}</text>
        </view>
        <view class="code-btn" @tap="copyCode">复制</view>
      </view>

      <view class="hero-actions">
        <view class="hero-btn" @tap="invite">邀请好友</view>
        <view class="hero-btn hero-btn--ghost" @tap="poster">生成海报</view>
      </view>
    </view>

    <view class="stats">
      <view class="stat">
        <text class="stat-num serif">{{ data.stats.team }}</text>
        <text class="stat-label">团队人数</text>
      </view>
      <view class="stat-line" />
      <view class="stat">
        <text class="stat-num serif">{{ formatPrice(data.stats.monthCommission) }}</text>
        <text class="stat-label">本月佣金</text>
      </view>
      <view class="stat-line" />
      <view class="stat">
        <text class="stat-num serif">{{ formatPrice(data.stats.totalCommission) }}</text>
        <text class="stat-label">累计佣金</text>
      </view>
    </view>

    <view class="section-head">
      <text class="title serif">如何获得佣金</text>
      <text class="sub">HOW IT WORKS</text>
    </view>
    <view class="card steps">
      <view v-for="(step, index) in data.steps" :key="step" class="step">
        <view class="step-num serif">0{{ index + 1 }}</view>
        <text class="step-text">{{ step }}</text>
      </view>
    </view>

    <view class="section-head">
      <text class="title serif">佣金记录</text>
      <text class="sub">RECENT</text>
    </view>
    <view class="card records">
      <view v-for="record in data.records" :key="record.id" class="record">
        <view class="record-left">
          <text class="record-name">{{ record.name }}</text>
          <text class="record-action">{{ record.action }} · {{ record.time }}</text>
        </view>
        <text class="record-amount">+{{ formatPrice(record.amount) }}</text>
      </view>
    </view>

    <text class="foot-note">佣金将在订单确认收货 7 天后自动结算至钱包</text>
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { copyText, formatPrice, toast } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const data = reactive({
  inviteCode: '',
  level: '',
  eyebrow: '',
  titleLines: null,
  stats: { team: 0, monthCommission: 0, totalCommission: 0, pending: 0 },
  records: [],
  steps: []
})
const lines = computed(() => data.titleLines || ['邀请好友', '一起拾野'])

const link = () => `https://shiye.example.com/invite?code=${data.inviteCode || user.profile?.inviteCode || ''}`

const copyCode = () => copyText(data.inviteCode || user.profile?.inviteCode || '', '邀请码已复制')

const invite = () => copyText(link(), '邀请链接已复制，去分享给好友吧')

const poster = () => {
  toast('海报生成中…')
  setTimeout(() => toast('海报已保存到相册（演示）'), 800)
}

onLoad(async () => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  Object.assign(data, await api.getPromotion())
})
</script>

<style lang="scss" scoped>
.promotion {
  padding: 20rpx 32rpx 60rpx;
}
.hero {
  position: relative;
  padding: 40rpx 32rpx 34rpx;
  border-radius: 32rpx;
  background: linear-gradient(140deg, #24443a 0%, #1a2f27 70%, #172a22 100%);
  color: #f2ecdd;
  overflow: hidden;
}
.ring {
  position: absolute;
  border-radius: 50%;
  border: 1rpx solid rgba(231, 216, 187, 0.14);

  &--one {
    width: 360rpx;
    height: 360rpx;
    right: -140rpx;
    top: -160rpx;
  }

  &--two {
    width: 220rpx;
    height: 220rpx;
    right: -40rpx;
    top: -60rpx;
  }
}
.eyebrow {
  font-size: 15rpx;
  letter-spacing: 3rpx;
  color: rgba(242, 236, 221, 0.5);
}
.title {
  margin-top: 18rpx;
  font-family: var(--serif);
  font-size: 54rpx;
  line-height: 1.4;
  letter-spacing: 2rpx;

  .line {
    display: block;
  }
}
.desc {
  display: block;
  margin-top: 16rpx;
  font-size: 21rpx;
  line-height: 1.7;
  color: rgba(242, 236, 221, 0.6);
}
.code-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 32rpx;
  padding: 20rpx 24rpx;
  border-radius: 18rpx;
  background: rgba(242, 236, 221, 0.1);
  border: 1rpx solid rgba(242, 236, 221, 0.16);
}
.code-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.code-label {
  font-size: 18rpx;
  color: rgba(242, 236, 221, 0.5);
}
.code-value {
  font-family: var(--serif);
  font-size: 38rpx;
  letter-spacing: 6rpx;
}
.code-btn {
  height: 56rpx;
  padding: 0 28rpx;
  border-radius: 28rpx;
  background: #efe6d3;
  color: #1f332a;
  font-size: 21rpx;
  display: flex;
  align-items: center;
}
.hero-actions {
  display: flex;
  gap: 18rpx;
  margin-top: 24rpx;
}
.hero-btn {
  flex: 1;
  height: 78rpx;
  border-radius: 39rpx;
  background: #efe6d3;
  color: #1f332a;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 1rpx;

  &--ghost {
    background: transparent;
    border: 1rpx solid rgba(242, 236, 221, 0.35);
    color: #f2ecdd;
  }
}
.stats {
  display: flex;
  align-items: center;
  margin-top: 22rpx;
  padding: 28rpx 6rpx;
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
  padding: 8rpx 26rpx;
  border-radius: 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
}
.step {
  display: flex;
  align-items: center;
  gap: 22rpx;
  padding: 22rpx 0;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: none;
  }
}
.step-num {
  font-size: 28rpx;
  color: var(--gold);
  letter-spacing: 1rpx;
}
.step-text {
  font-size: 23rpx;
  color: var(--ink-2);
}
.record {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: none;
  }
}
.record-left {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.record-name {
  font-size: 24rpx;
}
.record-action {
  font-size: 18rpx;
  color: var(--muted);
}
.record-amount {
  font-family: var(--serif);
  font-size: 30rpx;
  color: var(--clay);
}
.foot-note {
  display: block;
  text-align: center;
  padding: 36rpx 0 0;
  font-size: 18rpx;
  color: var(--muted);
}
</style>
