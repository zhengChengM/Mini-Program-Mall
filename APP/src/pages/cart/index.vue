<template>
  <view class="page-body cart" :class="theme.className">
    <view class="head" :style="{ paddingTop: statusBar + 'px', paddingRight: gap ? gap + 'px' : '32rpx' }">
      <view class="head-row">
        <view class="head-left">
          <text class="title serif">购物车</text>
          <text class="count">共 {{ cart.count }} 件 · {{ theme.brand.bagEn }}</text>
        </view>
        <text v-if="cart.items.length" class="manage" @tap="managing = !managing">
          {{ managing ? '完成' : '管理' }}
        </text>
      </view>
    </view>

    <template v-if="cart.items.length">
      <view class="list">
        <view v-for="(item, index) in cart.items" :key="`${item.goodsId}-${item.spec}`" class="item">
          <view class="check" :class="{ on: item.selected }" @tap="cart.toggle(index)">
            <view v-if="item.selected" class="ic ic--check" />
          </view>

          <image class="thumb" :src="item.cover" mode="aspectFill" @tap="goDetail(item.goodsId)" />

          <view class="info">
            <view class="info-top">
              <text class="name ellipsis">{{ item.name }}</text>
              <view v-if="managing" class="remove" @tap="removeItem(index)">
                <view class="ic ic--close" />
              </view>
            </view>
            <text class="spec ellipsis">{{ item.spec }}</text>
            <view class="info-bottom">
              <view class="price">
                <text class="unit">¥</text>{{ formatPrice(item.price) }}
              </view>
              <Stepper
                :model-value="item.qty"
                :max="item.stock"
                size="sm"
                @change="(value) => onQtyChange(index, value)"
              />
            </view>
          </view>
        </view>
      </view>

      <view class="panel">
        <view class="coupon-row" @tap="couponVisible = true">
          <view class="coupon-left">
            <text class="panel-label">优惠券</text>
            <scroll-view scroll-x class="coupon-tags" :show-scrollbar="false">
              <view class="coupon-tags-inner">
                <text v-if="cart.discount" class="coupon-tag">
                  {{ cart.currentCoupon.title }} · 减 ¥{{ cart.discount }}
                </text>
                <text v-else class="coupon-tag coupon-tag--empty">
                  {{ cart.availableCoupons.length }} 张可用优惠券
                </text>
              </view>
            </scroll-view>
          </view>
          <view class="coupon-right">
            <text class="coupon-action">{{ cart.discount ? '更换' : '去选择' }}</text>
            <view class="ic ic--chevron" />
          </view>
        </view>

        <view class="divider" />

        <view class="summary-row">
          <text class="panel-label">商品金额</text>
          <text class="summary-value">¥{{ formatPrice(cart.subtotal) }}</text>
        </view>
        <view v-if="cart.discount" class="summary-row">
          <text class="panel-label">优惠券</text>
          <text class="summary-value minus">-¥{{ formatPrice(cart.discount) }}</text>
        </view>
        <view class="summary-row">
          <text class="panel-label">运费</text>
          <text class="summary-value">包邮</text>
        </view>

        <view class="total-row">
          <text class="total-label">应付合计</text>
          <view class="total-price">
            <text class="unit">¥</text>{{ formatPrice(cart.totalPrice) }}
          </view>
        </view>
      </view>

      <text class="hint">已选 {{ cart.selectedCount }} 件 · 顺丰包邮 · 7 天无忧退换</text>
    </template>

    <EmptyState
      v-else
      title="购物车还是空的"
      desc="去发现一些能让日子变慢的好物"
      action="去逛逛"
      @action="goDiscover"
    />

    <view v-if="cart.items.length" class="checkout">
      <view class="check-all" @tap="toggleAll">
        <view class="check" :class="{ on: cart.isAllSelected }">
          <view v-if="cart.isAllSelected" class="ic ic--check" />
        </view>
        <text class="check-text">全选</text>
      </view>

      <template v-if="managing">
        <view class="btn btn--ghost manage-delete" @tap="removeSelected">删除所选</view>
      </template>
      <template v-else>
        <view class="checkout-total">
          <view class="checkout-price">
            <text class="unit">¥</text>{{ formatPrice(cart.totalPrice) }}
          </view>
          <text v-if="cart.discount" class="saved">已省 ¥{{ formatPrice(cart.discount) }}</text>
        </view>
        <view
          class="btn btn--primary checkout-btn"
          :class="{ 'btn--disabled': !cart.selectedCount }"
          @tap="checkout"
        >
          去结算{{ cart.selectedCount ? `(${cart.selectedCount})` : '' }}
        </view>
      </template>
    </view>

    <AppTabBar active="cart" />
    <CouponPicker
      v-model="couponVisible"
      :coupons="coupons"
      :subtotal="cart.subtotal"
      :selected-id="cart.couponId"
      @select="cart.selectCoupon"
    />
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useCartStore } from '@/store/cart'
import { useUserStore } from '@/store/user'
import { api } from '@/api'
import { formatPrice, statusBarHeight, capsuleGap, toast, confirmDialog } from '@/utils'
import theme from '@/theme'

const statusBar = statusBarHeight()
const gap = capsuleGap()
const cart = useCartStore()
const user = useUserStore()
const managing = ref(false)
const couponVisible = ref(false)
const coupons = computed(() => cart.coupons)

const goDetail = (id) => {
  uni.navigateTo({ url: `/pages/goods/detail?id=${id}` })
}

const goDiscover = () => {
  uni.reLaunch({ url: '/pages/discover/index' })
}

const onQtyChange = (index, value) => {
  cart.setQty(index, value)
}

const toggleAll = () => {
  cart.toggleAll(!cart.isAllSelected)
}

const removeItem = async (index) => {
  const ok = await confirmDialog({
    title: '移除商品',
    message: '确定要把这件好物移出购物车吗？',
    confirmText: '移除',
    danger: true
  })
  if (ok) cart.remove(index)
}

const removeSelected = async () => {
  if (!cart.selectedCount) {
    toast('请先选择商品')
    return
  }
  const ok = await confirmDialog({
    title: '删除所选',
    message: '删除后不可恢复，确定继续吗？',
    confirmText: '删除',
    danger: true
  })
  if (ok) cart.clearSelected()
}

const checkout = () => {
  if (!cart.selectedCount) {
    toast('请先选择商品')
    return
  }
  if (!user.isLogin) {
    uni.navigateTo({ url: '/pages/login/index' })
    return
  }
  uni.navigateTo({ url: '/pages/order/pay' })
}

onShow(() => {
  if (user.isLogin) cart.refreshCoupons()
})
</script>

<style lang="scss" scoped>
.cart {
  padding-bottom: calc(330rpx + env(safe-area-inset-bottom));
}
.head {
  padding: 10rpx 32rpx 20rpx;
}
.head-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding-top: 16rpx;
}
.title {
  display: block;
  font-size: 54rpx;
  letter-spacing: 3rpx;
  line-height: 1.1;
}
.count {
  display: block;
  margin-top: 10rpx;
  font-size: 17rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
}
.manage {
  font-size: 24rpx;
  color: var(--ink-2);
  padding: 10rpx 0 6rpx;
}
.list {
  padding: 8rpx 32rpx 0;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 24rpx;
  border-radius: 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
}
.check {
  width: 38rpx;
  height: 38rpx;
  border-radius: 50%;
  border: 1.5px solid rgba(29, 34, 28, 0.22);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  transition: all 0.2s;

  &.on {
    background: var(--green);
    border-color: var(--green);
  }
}
.thumb {
  width: 168rpx;
  height: 168rpx;
  border-radius: 18rpx;
  background: #ece5d8;
  flex-shrink: 0;
}
.info {
  flex: 1;
  min-width: 0;
  height: 168rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.info-top {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
}
.name {
  flex: 1;
  font-family: var(--serif);
  font-size: 29rpx;
  letter-spacing: 0.5rpx;
}
.remove {
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  transform: scale(0.8);
}
.spec {
  font-size: 20rpx;
  color: var(--muted);
  padding: 4rpx 0;
}
.info-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.price {
  font-family: var(--serif);
  font-size: 32rpx;
  font-weight: 600;

  .unit {
    font-size: 20rpx;
    font-weight: 400;
  }
}
.panel {
  margin: 28rpx 32rpx 0;
  padding: 8rpx 26rpx 20rpx;
  border-radius: 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
}
.coupon-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  padding: 24rpx 0;
}
.coupon-left {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 20rpx;
}
.panel-label {
  font-size: 23rpx;
  color: var(--ink-2);
  flex-shrink: 0;
}
.coupon-tags {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
}
.coupon-tags-inner {
  display: inline-flex;
}
.coupon-tag {
  font-size: 21rpx;
  color: var(--clay);
  background: rgba(182, 92, 63, 0.08);
  padding: 6rpx 14rpx;
  border-radius: 8rpx;

  &--empty {
    color: var(--muted);
    background: #f2ece0;
  }
}
.coupon-right {
  display: flex;
  align-items: center;
  gap: 4rpx;
  flex-shrink: 0;
  color: var(--muted);
}
.coupon-action {
  font-size: 21rpx;
}
.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 0;
}
.summary-value {
  font-size: 23rpx;
  color: var(--ink-2);
  font-variant-numeric: tabular-nums;

  &.minus {
    color: var(--clay);
  }
}
.total-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 24rpx 0 8rpx;
  border-top: 1rpx solid var(--line);
  margin-top: 10rpx;
}
.total-label {
  font-size: 23rpx;
  letter-spacing: 1rpx;
}
.total-price {
  font-family: var(--serif);
  font-size: 42rpx;
  font-weight: 600;

  .unit {
    font-size: 22rpx;
    font-weight: 400;
  }
}
.hint {
  display: block;
  text-align: center;
  padding: 28rpx;
  font-size: 19rpx;
  letter-spacing: 1rpx;
  color: var(--muted);
}
.checkout {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(104rpx + env(safe-area-inset-bottom));
  z-index: 700;
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 16rpx 28rpx;
  background: rgba(253, 251, 246, 0.97);
  border-top: 1rpx solid var(--line);
  backdrop-filter: blur(16px);
}
.check-all {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.check-text {
  font-size: 22rpx;
  color: var(--ink-2);
}
.checkout-total {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.checkout-price {
  font-family: var(--serif);
  font-size: 40rpx;
  font-weight: 600;

  .unit {
    font-size: 22rpx;
    font-weight: 400;
  }
}
.saved {
  font-size: 18rpx;
  color: var(--clay);
}
.checkout-btn {
  width: 240rpx;
  height: 80rpx;
  border-radius: 40rpx;
  font-size: 26rpx;
}
.manage-delete {
  margin-left: auto;
  width: 240rpx;
  height: 78rpx;
  border-radius: 39rpx;
  font-size: 25rpx;
  color: var(--clay);
  border-color: var(--clay);
}
</style>
