<template>
  <view class="page-body order-detail" :class="theme.className">
    <scroll-view v-if="order" scroll-y class="body">
      <view class="status-hero">
        <text class="status-title">{{ statusInfo.label }}</text>
        <text class="status-desc">{{ statusInfo.desc }}</text>
      </view>

      <view v-if="order.express" class="card">
        <text class="card-title">物流信息</text>
        <view class="express-row">
          <text class="express-company">{{ order.express.company }}</text>
          <text class="express-no">{{ order.express.no }}</text>
        </view>
        <text v-if="order.express.note" class="express-note">{{ order.express.note }}</text>
        <view v-if="expressNodes.length" class="express-nodes">
          <view
            v-for="(node, index) in expressNodes"
            :key="index"
            class="express-node"
            :class="{ latest: index === 0 }"
          >
            <view class="express-dot" />
            <view class="express-node-info">
              <text class="express-node-text">{{ node.text }}</text>
              <text class="express-node-time">{{ node.time }}</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="order.refund" class="card">
        <text class="card-title">退款进度</text>
        <view class="refund-head">
          <text class="refund-badge" :class="`refund-badge--${order.refund.status}`">
            {{ refundLabel }}
          </text>
          <text class="refund-time">申请于 {{ order.refund.createTime }}</text>
        </view>
        <view class="refund-row">
          <text class="refund-label">退款原因</text>
          <text class="refund-value">{{ order.refund.reason || '—' }}</text>
        </view>
        <view v-if="order.refund.description" class="refund-row">
          <text class="refund-label">补充说明</text>
          <text class="refund-value">{{ order.refund.description }}</text>
        </view>
        <view v-if="order.refund.handleTime" class="refund-row">
          <text class="refund-label">处理时间</text>
          <text class="refund-value">{{ order.refund.handleTime }}</text>
        </view>
        <view v-if="order.refund.handleNote" class="refund-row">
          <text class="refund-label">处理结果</text>
          <text class="refund-value">{{ order.refund.handleNote }}</text>
        </view>
      </view>

      <view v-if="address" class="card">
        <text class="card-title">收货信息</text>
        <view class="addr">
          <view class="addr-head">
            <text class="addr-name">{{ address.receiver }}</text>
            <text class="addr-phone">{{ address.phone }}</text>
          </view>
          <text class="addr-detail">{{ address.region }} {{ address.detail }}</text>
        </view>
      </view>

      <view class="card">
        <text class="card-title">商品清单</text>
        <view
          v-for="item in order.items"
          :key="item.goodsId + item.spec"
          class="goods"
          @tap="goGoods(item.goodsId)"
        >
          <image class="cover" :src="item.cover" mode="aspectFill" />
          <view class="info">
            <text class="name ellipsis">{{ item.name }}</text>
            <text class="spec ellipsis">{{ item.spec }}</text>
          </view>
          <view class="right">
            <text class="price">¥{{ formatPrice(item.price) }}</text>
            <text class="qty">×{{ item.qty }}</text>
          </view>
        </view>
      </view>

      <view v-if="reviews.length" class="card">
        <text class="card-title">我的评价</text>
        <view v-for="review in reviews" :key="review.pk" class="review-block">
          <view class="review-head">
            <text class="review-goods ellipsis">{{ review.goodsName }}</text>
            <text class="review-stars">{{ '★'.repeat(review.rating) }}</text>
          </view>
          <text class="review-content">{{ review.content }}</text>
          <view v-if="review.images && review.images.length" class="review-shots">
            <image
              v-for="(img, index) in review.images"
              :key="index"
              class="review-shot"
              :src="img"
              mode="aspectFill"
              @tap="previewImages(review.images, index)"
            />
          </view>

          <view v-if="review.followUp" class="follow">
            <text class="follow-label">追评 · {{ review.followUp.date }}</text>
            <text v-if="review.followUp.content" class="follow-content">{{ review.followUp.content }}</text>
            <view v-if="review.followUp.images && review.followUp.images.length" class="review-shots">
              <image
                v-for="(img, index) in review.followUp.images"
                :key="index"
                class="review-shot"
                :src="img"
                mode="aspectFill"
                @tap="previewImages(review.followUp.images, index)"
              />
            </view>
          </view>
          <view v-else-if="review.status === 'published'" class="follow-btn" @tap="goFollow(review.pk)">
            追加评价
          </view>
        </view>
      </view>

      <view class="card">
        <text class="card-title">金额明细</text>
        <view class="amount-row">
          <text class="amount-label">商品合计</text>
          <text class="amount-value">¥{{ formatPrice(order.goodsAmount) }}</text>
        </view>
        <view v-if="order.discount > 0" class="amount-row">
          <text class="amount-label">优惠券</text>
          <text class="amount-value minus">-¥{{ formatPrice(order.discount) }}</text>
        </view>
        <view class="amount-row">
          <text class="amount-label">运费</text>
          <text class="amount-value">{{ order.freight > 0 ? `¥${formatPrice(order.freight)}` : '包邮' }}</text>
        </view>
        <view v-if="order.pointsDiscount > 0" class="amount-row">
          <text class="amount-label">积分抵扣</text>
          <text class="amount-value minus">-¥{{ formatPrice(order.pointsDiscount) }}</text>
        </view>
        <view class="amount-row total">
          <text class="amount-label">{{ order.status === 'unpaid' ? '应付金额' : '实付金额' }}</text>
          <text class="amount-total">¥{{ formatPrice(payTotal) }}</text>
        </view>
      </view>

      <view v-if="steps.length" class="card">
        <text class="card-title">订单进度</text>
        <view v-for="(step, index) in steps" :key="index" class="step">
          <view class="step-rail">
            <view class="dot" :class="{ on: step.done }" />
            <view v-if="index < steps.length - 1" class="line" :class="{ on: step.done }" />
          </view>
          <view class="step-info">
            <text class="step-label" :class="{ on: step.done }">{{ step.label }}</text>
            <text class="step-time">{{ step.time }}</text>
          </view>
        </view>
      </view>

      <view class="card">
        <text class="card-title">订单信息</text>
        <view class="meta-row">
          <text class="meta-label">订单号</text>
          <text class="meta-value">{{ order.no }}</text>
        </view>
        <view class="meta-row">
          <text class="meta-label">下单时间</text>
          <text class="meta-value">{{ order.createTime }}</text>
        </view>
        <view class="meta-row">
          <text class="meta-label">支付方式</text>
          <text class="meta-value">{{ order.payMethod || '—' }}</text>
        </view>
        <view v-if="order.remark" class="meta-row">
          <text class="meta-label">订单备注</text>
          <text class="meta-value">{{ order.remark }}</text>
        </view>
      </view>

      <view class="bottom-space" />
    </scroll-view>

    <view v-else class="loading">
      <text>正在加载订单…</text>
    </view>

    <view v-if="order && actions.length" class="footer">
      <view
        v-for="action in actions"
        :key="action.key"
        class="btn footer-btn"
        :class="action.primary ? 'btn--primary' : 'btn--ghost'"
        @tap="handleAction(action.key)"
      >
        {{ action.label }}
      </view>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { formatPrice, toast, confirmDialog } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const orderId = ref('')
const order = ref(null)
const reviews = ref([])
const firstLoad = ref(true)
const statusMap = api.getOrderStatusMap()

const statusInfo = computed(() => {
  const current = statusMap[order.value?.status]
  return current || { label: '订单详情', desc: '' }
})

const address = computed(() => {
  const value = order.value?.address
  return value && value.receiver ? value : null
})

const steps = computed(() => (order.value?.timeline || []).filter(Boolean))

const expressNodes = computed(() => {
  const express = order.value?.express
  if (!express) return []
  const nodes = Array.isArray(express.nodes) ? express.nodes.filter(Boolean) : []
  if (nodes.length) return nodes
  return [{ time: express.time, text: '商家已发货，包裹运输中' }]
})

const refundLabel = computed(
  () =>
    ({ pending: '审核中', approved: '已退款', rejected: '已驳回' })[order.value?.refund?.status] ||
    '处理中'
)

const payTotal = computed(() =>
  Math.max(Number(order.value?.total || 0) - Number(order.value?.pointsDiscount || 0), 0)
)

const actions = computed(() => {
  const status = order.value?.status
  if (status === 'unpaid') {
    return [
      { key: 'cancel', label: '取消订单' },
      { key: 'pay', label: '去支付', primary: true }
    ]
  }
  if (status === 'shipped') {
    return [
      { key: 'refund', label: '申请退款' },
      { key: 'confirm', label: '确认收货', primary: true }
    ]
  }
  if (status === 'unrated') {
    return [
      { key: 'refund', label: '申请退款' },
      { key: 'review', label: '去评价', primary: true }
    ]
  }
  if (status === 'unshipped') return [{ key: 'remind', label: '提醒发货', primary: true }]
  if (status === 'completed') return [{ key: 'rebuy', label: '再次购买' }]
  return []
})

const load = async () => {
  order.value = await api.getOrder(orderId.value)
  if (order.value?.status === 'completed') {
    try {
      reviews.value = await api.getOrderReviews(orderId.value)
    } catch (e) {
      reviews.value = []
    }
  } else {
    reviews.value = []
  }
}

const previewImages = (urls, current) => {
  uni.previewImage({ urls, current: urls[current] })
}

const goFollow = (pk) => {
  uni.navigateTo({ url: `/pages/user/review-follow?pk=${pk}` })
}

const goGoods = (id) => {
  uni.navigateTo({ url: `/pages/goods/detail?id=${id}` })
}

const handleAction = async (key) => {
  const current = order.value
  if (!current) return
  if (key === 'pay') {
    uni.navigateTo({ url: `/pages/order/pay?orderId=${current.id}` })
    return
  }
  if (key === 'rebuy') {
    goGoods(current.items[0]?.goodsId)
    return
  }
  if (key === 'remind') {
    toast('已提醒商家发货')
    return
  }
  if (key === 'confirm') {
    const ok = await confirmDialog({
      title: '确认收货',
      message: '确认已收到商品？',
      confirmText: '确认收货'
    })
    if (!ok) return
    try {
      await api.confirmOrder(current.id)
      toast('已确认收货')
      load()
    } catch (e) {
      /* 错误提示已统一处理 */
    }
    return
  }
  if (key === 'cancel') {
    const ok = await confirmDialog({
      title: '取消订单',
      message: '确定取消这笔订单吗？',
      confirmText: '取消订单',
      danger: true
    })
    if (!ok) return
    try {
      await api.cancelOrder(current.id)
      toast('订单已取消')
      load()
    } catch (e) {
      /* 错误提示已统一处理 */
    }
    return
  }
  if (key === 'refund') {
    uni.navigateTo({ url: `/pages/user/refund?id=${current.id}` })
    return
  }
  if (key === 'review') {
    uni.navigateTo({ url: `/pages/user/review?id=${current.id}` })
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

onShow(() => {
  if (firstLoad.value) {
    firstLoad.value = false
    return
  }
  if (orderId.value) load()
})
</script>

<style lang="scss" scoped>
.order-detail {
  padding-bottom: calc(190rpx + env(safe-area-inset-bottom));
}
.body {
  height: calc(100vh - 190rpx - env(safe-area-inset-bottom));
  padding: 20rpx 32rpx 0;
  box-sizing: border-box;
}
.status-hero {
  padding: 42rpx 36rpx;
  margin-bottom: 20rpx;
  border-radius: 28rpx;
  background: linear-gradient(135deg, #24443a 0%, #1b3129 68%, #16271f 100%);
  color: #f6f1e5;
}
.status-title {
  display: block;
  font-family: var(--serif);
  font-size: 44rpx;
  letter-spacing: 2rpx;
}
.status-desc {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: rgba(246, 241, 229, 0.65);
}

.card {
  margin-bottom: 20rpx;
  padding: 8rpx 28rpx 20rpx;
  background: var(--card);
}
.card-title {
  display: block;
  padding: 22rpx 0 10rpx;
  font-size: 22rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
}

.express-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 10rpx 0 14rpx;
}
.express-company {
  font-size: 26rpx;
  color: var(--ink);
}
.express-no {
  font-size: 24rpx;
  color: var(--muted);
}
.express-note {
  display: block;
  padding-bottom: 14rpx;
  font-size: 22rpx;
  color: var(--ink-2);
}
.express-nodes {
  padding-top: 14rpx;
  border-top: 1rpx solid var(--line);
}
.express-node {
  display: flex;
  gap: 16rpx;
  padding: 12rpx 0 14rpx 4rpx;

  &.latest .express-dot {
    background: var(--green);
  }
  &.latest .express-node-text {
    color: var(--ink);
  }
}
.express-dot {
  width: 12rpx;
  height: 12rpx;
  margin-top: 10rpx;
  border-radius: 50%;
  background: rgba(29, 34, 28, 0.18);
  flex-shrink: 0;
}
.express-node-info {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.express-node-text {
  font-size: 24rpx;
  color: var(--ink-2);
}
.express-node-time {
  font-size: 20rpx;
  color: var(--muted);
}

.refund-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 0 14rpx;
}
.refund-badge {
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  font-size: 21rpx;
  background: rgba(182, 92, 63, 0.1);
  color: var(--clay);

  &--approved {
    background: rgba(31, 58, 46, 0.1);
    color: var(--green);
  }
  &--rejected {
    background: rgba(29, 34, 28, 0.08);
    color: var(--muted);
  }
}
.refund-time {
  font-size: 20rpx;
  color: var(--muted);
}
.refund-row {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  padding: 12rpx 0;
  font-size: 23rpx;
  border-top: 1rpx solid var(--line);
}
.refund-label {
  flex-shrink: 0;
  color: var(--muted);
}
.refund-value {
  color: var(--ink-2);
  text-align: right;
  line-height: 1.6;
  word-break: break-all;
}

.addr {
  padding: 8rpx 0 16rpx;
}
.addr-head {
  display: flex;
  align-items: center;
  gap: 18rpx;
}
.addr-name {
  font-size: 28rpx;
  color: var(--ink);
}
.addr-phone {
  font-size: 24rpx;
  color: var(--muted);
}
.addr-detail {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  line-height: 1.7;
  color: var(--ink-2);
}

.goods {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 18rpx 0;

  & + .goods {
    border-top: 1rpx solid var(--line);
  }
}
.cover {
  width: 112rpx;
  height: 112rpx;
  border-radius: 16rpx;
  background: #ece5d8;
  flex-shrink: 0;
}
.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.name {
  font-size: 26rpx;
  color: var(--ink);
}
.spec {
  font-size: 21rpx;
  color: var(--muted);
}
.right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6rpx;
}
.price {
  font-family: var(--serif);
  font-size: 26rpx;
  color: var(--ink);
}
.qty {
  font-size: 21rpx;
  color: var(--muted);
}

.review-block {
  padding: 16rpx 0 20rpx;

  & + .review-block {
    border-top: 1rpx solid var(--line);
  }
}
.review-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}
.review-goods {
  flex: 1;
  min-width: 0;
  font-size: 25rpx;
  color: var(--ink);
}
.review-stars {
  font-size: 22rpx;
  letter-spacing: 2rpx;
  color: var(--clay);
}
.review-content {
  display: block;
  margin-top: 10rpx;
  font-size: 23rpx;
  line-height: 1.7;
  color: var(--ink-2);
}
.review-shots {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 14rpx;
}
.review-shot {
  width: 132rpx;
  height: 132rpx;
  border-radius: 12rpx;
  background: #ece5d8;
}
.follow {
  margin-top: 16rpx;
  padding: 14rpx 18rpx;
  border-radius: 14rpx;
  background: rgba(242, 236, 224, 0.6);
}
.follow-label {
  display: block;
  font-size: 20rpx;
  letter-spacing: 1rpx;
  color: var(--muted);
}
.follow-content {
  display: block;
  margin-top: 8rpx;
  font-size: 23rpx;
  line-height: 1.7;
  color: var(--ink-2);
}
.follow-btn {
  display: inline-block;
  margin-top: 16rpx;
  padding: 10rpx 26rpx;
  border: 1rpx solid var(--line);
  border-radius: 999rpx;
  font-size: 22rpx;
  color: var(--green);
}

.amount-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 0;
  font-size: 24rpx;

  & + .amount-row {
    border-top: 1rpx solid var(--line);
  }

  &.total {
    border-top: 1rpx solid var(--line);
  }
}
.amount-label {
  color: var(--muted);
}
.amount-value {
  color: var(--ink-2);
  font-variant-numeric: tabular-nums;

  &.minus {
    color: var(--clay);
  }
}
.amount-total {
  font-family: var(--serif);
  font-size: 34rpx;
  color: var(--clay);
}

.step {
  display: flex;
  gap: 18rpx;
  padding-bottom: 4rpx;
}
.step-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 8rpx;
}
.dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: rgba(29, 34, 28, 0.18);
  flex-shrink: 0;

  &.on {
    background: var(--green);
  }
}
.line {
  width: 2rpx;
  flex: 1;
  min-height: 42rpx;
  background: rgba(29, 34, 28, 0.12);

  &.on {
    background: rgba(31, 58, 46, 0.35);
  }
}
.step-info {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 26rpx;
}
.step-label {
  font-size: 25rpx;
  color: var(--muted);

  &.on {
    color: var(--ink);
  }
}
.step-time {
  font-size: 21rpx;
  color: var(--muted);
}

.meta-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  padding: 14rpx 0;
  font-size: 23rpx;
}
.meta-label {
  color: var(--muted);
  flex-shrink: 0;
}
.meta-value {
  color: var(--ink-2);
  text-align: right;
  word-break: break-all;
}

.bottom-space {
  height: 40rpx;
}
.loading {
  padding: 300rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: var(--muted);
}

.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 18rpx;
  padding: 18rpx 32rpx calc(18rpx + env(safe-area-inset-bottom));
  background: rgba(245, 240, 231, 0.96);
  border-top: 1rpx solid var(--line);
  backdrop-filter: blur(10px);
}
.footer-btn {
  min-width: 190rpx;
  height: 76rpx;
  padding: 0 26rpx;
  font-size: 25rpx;
}
</style>
