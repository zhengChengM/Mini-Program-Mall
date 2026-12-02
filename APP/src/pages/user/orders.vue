<template>
  <view class="page-body orders" :class="theme.className">
    <scroll-view scroll-x class="tabs" :show-scrollbar="false">
      <view class="tabs-inner">
        <view
          v-for="tab in tabs"
          :key="tab.value"
          class="tab"
          :class="{ on: status === tab.value }"
          @tap="switchTab(tab.value)"
        >
          {{ tab.label }}
        </view>
      </view>
    </scroll-view>

    <view v-if="list.length" class="list">
      <view v-for="order in list" :key="order.id" class="order" @tap="goDetail(order.id)">
        <view class="order-head">
          <view class="order-no">
            <text class="no">订单号 {{ order.no }}</text>
            <text class="time">{{ order.createTime }}</text>
          </view>
          <text class="status" :class="`status--${order.status}`">
            {{ statusMap[order.status]?.label }}
          </text>
        </view>

        <view class="goods-list">
          <view
            v-for="item in order.items"
            :key="item.goodsId + item.spec"
            class="goods"
            @tap.stop="goGoods(item.goodsId)"
          >
            <image class="goods-img" :src="item.cover" mode="aspectFill" />
            <view class="goods-info">
              <text class="goods-name ellipsis">{{ item.name }}</text>
              <text class="goods-spec ellipsis">{{ item.spec }}</text>
              <view class="goods-price">
                <text class="price">¥{{ formatPrice(item.price) }}</text>
                <text class="qty">×{{ item.qty }}</text>
              </view>
            </view>
          </view>
        </view>

        <view v-if="order.express" class="express" @tap.stop="toast('物流信息（演示）')">
          <text class="express-label">物流</text>
          <text class="express-text">{{ order.express.company }} {{ order.express.no }}</text>
          <view class="ic ic--chevron" />
        </view>

        <view class="order-foot">
          <view class="total">
            <text class="total-label">共 {{ totalCount(order) }} 件 · {{ order.pointsDiscount > 0 ? '实付' : '合计' }}</text>
            <view class="total-price">
              <text class="unit">¥</text>{{ formatPrice(paidAmount(order)) }}
            </view>
          </view>
          <view class="actions">
            <view
              v-for="action in actionsOf(order)"
              :key="action.key"
              class="action"
              :class="{ primary: action.primary }"
              @tap.stop="handleAction(action.key, order)"
            >
              {{ action.label }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <EmptyState
      v-else
      title="暂无相关订单"
      desc="去挑一件能让日子变慢的好物吧"
      action="去逛逛"
      @action="goDiscover"
    />
    <AppFeedback />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { formatPrice, toast, confirmDialog } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()

const tabs = [
  { label: '全部', value: 'all' },
  { label: '待付款', value: 'unpaid' },
  { label: '待发货', value: 'unshipped' },
  { label: '待收货', value: 'shipped' },
  { label: '待评价', value: 'unrated' },
  { label: '退款/售后', value: 'refund' }
]

const status = ref('all')
const list = ref([])
const statusMap = api.getOrderStatusMap()

const totalCount = (order) => order.items.reduce((sum, item) => sum + item.qty, 0)

const paidAmount = (order) =>
  Math.max(Number(order.total || 0) - Number(order.pointsDiscount || 0), 0)

const fetchList = async () => {
  list.value = await api.getOrders(status.value)
}

const switchTab = (value) => {
  status.value = value
  fetchList()
}

const goGoods = (id) => {
  uni.navigateTo({ url: `/pages/goods/detail?id=${id}` })
}

const goDetail = (id) => {
  uni.navigateTo({ url: `/pages/user/order-detail?id=${id}` })
}

const goDiscover = () => {
  uni.reLaunch({ url: '/pages/discover/index' })
}

const actionsOf = (order) => {
  if (order.status === 'unpaid') return [
    { key: 'cancel', label: '取消订单' },
    { key: 'pay', label: '去付款', primary: true }
  ]
  if (order.status === 'unshipped') return [{ key: 'remind', label: '提醒发货', primary: true }]
  if (order.status === 'shipped') return [
    { key: 'logistics', label: '查看物流' },
    { key: 'refund', label: '申请退款' },
    { key: 'confirm', label: '确认收货', primary: true }
  ]
  if (order.status === 'unrated') return [
    { key: 'refund', label: '申请退款' },
    { key: 'review', label: '去评价', primary: true }
  ]
  if (order.status === 'completed') return [{ key: 'rebuy', label: '再次购买' }]
  return [{ key: 'service', label: '联系客服', primary: true }]
}

const handleAction = async (key, order) => {
  if (key === 'pay') {
    uni.navigateTo({ url: `/pages/order/pay?orderId=${order.id}` })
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
      await api.confirmOrder(order.id)
      toast('已确认收货')
      fetchList()
    } catch (e) {
      /* 错误提示已统一处理 */
    }
    return
  }
  if (key === 'rebuy') {
    goGoods(order.items[0].goodsId)
    return
  }
  if (key === 'review') {
    uni.navigateTo({ url: `/pages/user/review?id=${order.id}` })
    return
  }
  if (key === 'refund') {
    uni.navigateTo({ url: `/pages/user/refund?id=${order.id}` })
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
      await api.cancelOrder(order.id)
      toast('订单已取消')
      fetchList()
    } catch (e) {
      /* 错误提示已统一处理 */
    }
    return
  }
  if (key === 'logistics') {
    toast(order.express ? `${order.express.company} ${order.express.no}` : '商家暂未发货')
    return
  }
  toast('已提醒商家发货')
}

onLoad((options) => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  status.value = options?.status || 'all'
})

onShow(() => {
  if (user.isLogin) fetchList()
})
</script>

<style lang="scss" scoped>
.orders {
  padding-bottom: 60rpx;
}
.tabs {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--paper);
  white-space: nowrap;
  border-bottom: 1rpx solid var(--line);
}
.tabs-inner {
  display: inline-flex;
  gap: 40rpx;
  padding: 24rpx 32rpx 0;
}
.tab {
  position: relative;
  font-size: 25rpx;
  color: var(--muted);
  padding-bottom: 20rpx;

  &.on {
    color: var(--ink);
    font-weight: 600;

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: 8rpx;
      width: 24rpx;
      height: 4rpx;
      margin-left: -12rpx;
      border-radius: 2rpx;
      background: var(--green);
    }
  }
}
.list {
  padding: 24rpx 32rpx 0;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.order {
  border-radius: 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
  padding: 24rpx;
}
.order-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid var(--line);
}
.order-no {
  display: flex;
  flex-direction: column;
  gap: 4rpx;

  .no {
    font-size: 20rpx;
    color: var(--ink-2);
    letter-spacing: 0.5rpx;
  }

  .time {
    font-size: 18rpx;
    color: var(--muted);
  }
}
.status {
  font-size: 22rpx;
  color: var(--green);

  &--unpaid {
    color: var(--clay);
  }

  &--refund {
    color: var(--muted);
  }
}
.goods-list {
  padding: 8rpx 0;
}
.goods {
  display: flex;
  gap: 20rpx;
  padding: 18rpx 0;
}
.goods-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 16rpx;
  background: #ece5d8;
  flex-shrink: 0;
}
.goods-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8rpx;
}
.goods-name {
  font-family: var(--serif);
  font-size: 27rpx;
}
.goods-spec {
  font-size: 20rpx;
  color: var(--muted);
}
.goods-price {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 4rpx;

  .price {
    font-size: 23rpx;
  }

  .qty {
    font-size: 19rpx;
    color: var(--muted);
  }
}
.express {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 16rpx 20rpx;
  margin-top: 10rpx;
  border-radius: 12rpx;
  background: #f3eee3;
  font-size: 20rpx;
  color: var(--ink-2);

  .express-label {
    color: var(--muted);
  }

  .express-text {
    flex: 1;
  }
}
.order-foot {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid var(--line);
  margin-top: 12rpx;
}
.total {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 10rpx;
}
.total-label {
  font-size: 20rpx;
  color: var(--muted);
}
.total-price {
  font-family: var(--serif);
  font-size: 34rpx;
  font-weight: 600;

  .unit {
    font-size: 20rpx;
    font-weight: 400;
  }
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
}
.action {
  padding: 14rpx 30rpx;
  border-radius: 30rpx;
  border: 1rpx solid rgba(29, 34, 28, 0.2);
  font-size: 21rpx;
  color: var(--ink-2);

  &.primary {
    background: var(--green);
    border-color: var(--green);
    color: #f7f2e8;
  }
}
</style>
