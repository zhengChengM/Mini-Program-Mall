<template>
  <view class="tabbar">
    <view
      v-for="item in navs"
      :key="item.key"
      class="tab"
      :class="{ active: active === item.key }"
      @tap="switchTo(item)"
    >
      <view class="tab-icon">
        <view class="ic-tab" :class="item.icon" />
        <text v-if="item.key === 'cart' && cartCount" class="badge">{{ cartCount > 99 ? '99+' : cartCount }}</text>
      </view>
      <text class="tab-label">{{ item.label }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useCartStore } from '@/store/cart'

const props = defineProps({
  active: { type: String, default: 'home' }
})

const cart = useCartStore()
const cartCount = computed(() => cart.count)

const navs = [
  { key: 'home', label: '首页', icon: 'ic-home', url: '/pages/index/index' },
  { key: 'discover', label: '发现', icon: 'ic-discover', url: '/pages/discover/index' },
  { key: 'cart', label: '购物车', icon: 'ic-bag', url: '/pages/cart/index' },
  { key: 'user', label: '我的', icon: 'ic-user', url: '/pages/user/index' }
]

const switchTo = (item) => {
  if (item.key === props.active) return
  uni.reLaunch({ url: item.url })
}
</script>

<style lang="scss" scoped>
.tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 800;
  display: flex;
  align-items: flex-start;
  padding: 14rpx 0 calc(10rpx + env(safe-area-inset-bottom));
  background: rgba(250, 246, 238, 0.94);
  backdrop-filter: blur(20px);
  border-top: 1rpx solid rgba(29, 34, 28, 0.07);
}
.tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  color: #9a978c;
  transition: color 0.2s;

  &.active {
    color: var(--green);
  }
}
.tab-icon {
  position: relative;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tab-label {
  font-size: 19rpx;
  letter-spacing: 1rpx;
}
.badge {
  position: absolute;
  top: -4rpx;
  right: -14rpx;
  min-width: 28rpx;
  height: 28rpx;
  padding: 0 7rpx;
  border-radius: 14rpx;
  background: var(--clay);
  color: #fff;
  font-size: 18rpx;
  line-height: 28rpx;
  text-align: center;
}

/* ---------- 纯 CSS 图标 ---------- */
.ic-tab {
  position: relative;
  width: 24px;
  height: 24px;
}
.ic-home::before {
  content: '';
  position: absolute;
  left: 4px;
  top: 3px;
  width: 16px;
  height: 16px;
  border-left: 1.7px solid currentColor;
  border-top: 1.7px solid currentColor;
  border-radius: 3px 0 0 0;
  transform: rotate(45deg);
}
.ic-home::after {
  content: '';
  position: absolute;
  left: 6px;
  bottom: 2px;
  width: 12px;
  height: 9px;
  border: 1.7px solid currentColor;
  border-top: none;
  border-radius: 0 0 3px 3px;
}
.ic-discover::before {
  content: '';
  position: absolute;
  left: 3px;
  top: 3px;
  width: 13px;
  height: 13px;
  border: 1.7px solid currentColor;
  border-radius: 50%;
}
.ic-discover::after {
  content: '';
  position: absolute;
  right: 3px;
  bottom: 4px;
  width: 7px;
  height: 1.7px;
  border-radius: 2px;
  background: currentColor;
  transform: rotate(45deg);
  transform-origin: right center;
}
.ic-bag::before {
  content: '';
  position: absolute;
  left: 4px;
  bottom: 2px;
  width: 16px;
  height: 13px;
  border: 1.7px solid currentColor;
  border-radius: 3px 3px 6px 6px;
}
.ic-bag::after {
  content: '';
  position: absolute;
  left: 8px;
  top: 2px;
  width: 8px;
  height: 7px;
  border: 1.7px solid currentColor;
  border-bottom: none;
  border-radius: 8px 8px 0 0;
}
.ic-user::before {
  content: '';
  position: absolute;
  left: 8.5px;
  top: 2px;
  width: 7px;
  height: 7px;
  border: 1.7px solid currentColor;
  border-radius: 50%;
}
.ic-user::after {
  content: '';
  position: absolute;
  left: 3px;
  bottom: 2px;
  width: 18px;
  height: 9px;
  border: 1.7px solid currentColor;
  border-bottom: none;
  border-radius: 11px 11px 0 0;
}
</style>
