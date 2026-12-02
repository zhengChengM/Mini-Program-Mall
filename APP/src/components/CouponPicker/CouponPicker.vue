<template>
  <AppPopup :model-value="modelValue" title="选择优惠券" body-max-height="56vh" @update:model-value="close">
    <view class="coupon-list">
      <view
        v-for="coupon in coupons"
        :key="coupon.id"
        class="coupon"
        :class="{ disabled: subtotal < coupon.min, on: selectedId === coupon.id }"
        @tap="pick(coupon)"
      >
        <view class="amount">
          <text class="unit">¥</text>
          <text class="num">{{ coupon.amount }}</text>
          <text class="cond">{{ coupon.min ? `满${coupon.min}可用` : '无门槛' }}</text>
        </view>
        <view class="detail">
          <view class="flex">
            <text class="title">{{ coupon.title }}</text>
            <text v-if="coupon.tag" class="tag">{{ coupon.tag }}</text>
          </view>
          <text class="scope">{{ coupon.scope }} · 有效期至 {{ coupon.expire }}</text>
          <text v-if="subtotal < coupon.min" class="tip">还差 ¥{{ (coupon.min - subtotal).toFixed(0) }} 可用</text>
        </view>
        <view class="radio" :class="{ checked: selectedId === coupon.id }">
          <view v-if="selectedId === coupon.id" class="ic ic--check" />
        </view>
      </view>

      <view v-if="!coupons.length" class="empty">暂无可用优惠券</view>
    </view>

    <template #footer>
      <view class="footer">
        <view class="none" @tap="pick(null)">不使用优惠券</view>
      </view>
    </template>
  </AppPopup>
</template>

<script setup>
import { toast } from '@/utils'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  coupons: { type: Array, default: () => [] },
  subtotal: { type: Number, default: 0 },
  selectedId: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'select'])

const close = () => emit('update:modelValue', false)

const pick = (coupon) => {
  if (coupon && props.subtotal < coupon.min) {
    toast(`满 ${coupon.min} 元可用`)
    return
  }
  emit('select', coupon ? coupon.id : '')
  close()
}
</script>

<style lang="scss" scoped>
.coupon-list {
  padding-bottom: 16rpx;
}
.coupon {
  display: flex;
  align-items: stretch;
  padding: 24rpx;
  margin-bottom: 20rpx;
  border-radius: 20rpx;
  background: #f4eee2;
  border: 1rpx solid transparent;
  transition: all 0.2s;

  &.on {
    border-color: var(--green);
    background: #f1f3ea;
  }

  &.disabled {
    opacity: 0.55;
  }
}
.amount {
  width: 190rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-right: 1rpx dashed rgba(29, 34, 28, 0.18);

  .unit {
    font-size: 20rpx;
    color: var(--clay);
  }

  .num {
    font-family: var(--serif);
    font-size: 52rpx;
    line-height: 1.1;
    color: var(--clay);
    font-weight: 600;
  }

  .cond {
    font-size: 18rpx;
    color: var(--muted);
    margin-top: 4rpx;
  }
}
.detail {
  flex: 1;
  min-width: 0;
  padding-left: 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8rpx;

  .title {
    font-size: 26rpx;
    margin-right: 12rpx;
  }

  .scope {
    font-size: 20rpx;
    color: var(--muted);
  }

  .tip {
    font-size: 20rpx;
    color: var(--clay);
  }
}
.tag {
  height: 30rpx;
  padding: 0 10rpx;
  font-size: 17rpx;
  border-radius: 6rpx;
  background: rgba(182, 92, 63, 0.1);
  color: var(--clay);
  display: inline-flex;
  align-items: center;
}
.radio {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 1.5px solid rgba(29, 34, 28, 0.25);
  align-self: center;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;

  &.checked {
    background: var(--green);
    border-color: var(--green);
  }
}
.empty {
  padding: 80rpx 0;
  text-align: center;
  color: var(--muted);
  font-size: 24rpx;
}
.footer {
  padding: 4rpx 0 8rpx;
  text-align: center;
}
.none {
  display: inline-block;
  padding: 20rpx 40rpx;
  font-size: 24rpx;
  color: var(--muted);
  text-decoration: underline;
  text-underline-offset: 6rpx;
}
</style>
