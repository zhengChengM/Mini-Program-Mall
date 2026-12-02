<template>
  <view class="page-body refund" :class="theme.className">
    <view v-if="order" class="card">
      <view class="summary">
        <view class="summary-left">
          <text class="summary-no">{{ order.no }}</text>
          <text class="summary-goods ellipsis">{{ summaryText }}</text>
        </view>
        <view class="summary-right">
          <text class="summary-label">退款金额</text>
          <text class="summary-amount">¥{{ formatPrice(refundAmount) }}</text>
        </view>
      </view>
    </view>

    <view class="card">
      <text class="card-title">退款原因</text>
      <view
        v-for="item in reasons"
        :key="item"
        class="reason-row"
        @tap="reason = item"
      >
        <text class="reason-text">{{ item }}</text>
        <view class="radio" :class="{ on: reason === item }" />
      </view>
    </view>

    <view class="card">
      <text class="card-title">补充说明</text>
      <textarea
        v-model="description"
        class="textarea"
        maxlength="200"
        placeholder="可补充说明具体情况，便于商家核对（选填）"
        placeholder-class="ph"
      />
      <text class="counter">{{ description.length }}/200</text>
    </view>

    <text class="foot-note">提交后商家会尽快审核，退款将原路退回账户余额</text>

    <view class="footer">
      <view class="btn btn--primary" :class="{ 'btn--disabled': submitting }" @tap="submit">
        提交申请
      </view>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { formatPrice, toast } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const orderId = ref('')
const order = ref(null)
const reason = ref('不想要了')
const description = ref('')
const submitting = ref(false)

const reasons = ['不想要了', '商品与描述不符', '商品破损 / 少件', '尺码 / 规格不合适', '其他原因']

const refundAmount = computed(() =>
  Math.max(Number(order.value?.total || 0) - Number(order.value?.pointsDiscount || 0), 0)
)

const summaryText = computed(() => {
  const items = order.value?.items || []
  if (!items.length) return ''
  return `${items[0].name}${items.length > 1 ? ` 等 ${items.length} 件` : ` ×${items[0].qty}`}`
})

const load = async () => {
  order.value = await api.getOrder(orderId.value)
  if (order.value?.refund) {
    reason.value = order.value.refund.reason || reason.value
    description.value = order.value.refund.description || ''
  }
}

const submit = async () => {
  if (submitting.value) return
  submitting.value = true
  try {
    await api.refundOrder(orderId.value, {
      reason: reason.value,
      description: description.value.trim()
    })
    toast('退款申请已提交')
    setTimeout(() => uni.navigateBack(), 500)
  } catch (e) {
    /* 错误提示已统一处理 */
  } finally {
    submitting.value = false
  }
}

onLoad((options) => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  orderId.value = options?.id || ''
  if (!orderId.value) {
    toast('订单不存在')
    setTimeout(() => uni.navigateBack(), 500)
    return
  }
  load()
})
</script>

<style lang="scss" scoped>
.refund {
  min-height: 100vh;
  padding: 20rpx 32rpx 220rpx;
  box-sizing: border-box;
}

.card {
  margin-bottom: 20rpx;
  padding: 8rpx 28rpx 24rpx;
  background: var(--card);
}
.card-title {
  display: block;
  padding: 22rpx 0 8rpx;
  font-size: 22rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
}

.summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 24rpx 0 8rpx;
}
.summary-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.summary-no {
  font-size: 23rpx;
  color: var(--muted);
}
.summary-goods {
  font-size: 26rpx;
  color: var(--ink);
}
.summary-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4rpx;
}
.summary-label {
  font-size: 20rpx;
  color: var(--muted);
}
.summary-amount {
  font-family: var(--serif);
  font-size: 38rpx;
  color: var(--clay);
}

.reason-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 92rpx;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: 0;
  }
}
.reason-text {
  font-size: 26rpx;
  color: var(--ink-2);
}
.radio {
  width: 30rpx;
  height: 30rpx;
  border-radius: 50%;
  border: 1rpx solid rgba(29, 34, 28, 0.28);
  box-sizing: border-box;

  &.on {
    border-color: var(--green);
    background: radial-gradient(circle, var(--green) 0 45%, transparent 46%);
  }
}

.textarea {
  width: 100%;
  height: 190rpx;
  margin-top: 12rpx;
  padding: 20rpx;
  box-sizing: border-box;
  border-radius: 16rpx;
  background: rgba(242, 236, 224, 0.6);
  font-size: 25rpx;
  line-height: 1.6;
  color: var(--ink);
}
.ph {
  color: var(--muted);
}
.counter {
  display: block;
  margin-top: 10rpx;
  text-align: right;
  font-size: 20rpx;
  color: var(--muted);
}

.foot-note {
  display: block;
  margin-top: 20rpx;
  text-align: center;
  font-size: 20rpx;
  color: var(--muted);
}

.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(245, 240, 231, 0.96);
  border-top: 1rpx solid var(--line);
  backdrop-filter: blur(10px);
}
</style>
