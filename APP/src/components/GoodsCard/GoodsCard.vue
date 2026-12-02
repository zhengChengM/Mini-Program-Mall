<template>
  <view class="goods-card" :class="`goods-card--${variant}`" @tap="go">
    <view class="thumb">
      <image class="img" :src="goods.cover" mode="aspectFill" lazy-load />
      <view v-if="goods.tags && goods.tags.length" class="badge">{{ goods.tags[0] }}</view>
    </view>
    <view class="info">
      <text class="name ellipsis">{{ goods.name }}</text>
      <text class="sub ellipsis">{{ goods.subtitle }}</text>
      <view class="foot">
        <view class="price">
          <text class="unit">¥</text>{{ formatPrice(goods.price) }}
        </view>
        <text class="sold">已售 {{ soldText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { formatPrice } from '@/utils'

const props = defineProps({
  goods: { type: Object, required: true },
  variant: { type: String, default: 'grid' }
})

const soldText = computed(() => {
  const sold = props.goods.sold || 0
  return sold >= 10000 ? `${(sold / 10000).toFixed(1)}万` : sold
})

const go = () => {
  uni.navigateTo({ url: `/pages/goods/detail?id=${props.goods.id}` })
}
</script>

<style lang="scss" scoped>
.goods-card {
  width: 100%;
}
.thumb {
  position: relative;
  border-radius: 24rpx;
  overflow: hidden;
  background: #ece5d8;
}
.img {
  width: 100%;
  height: 100%;
}
.badge {
  position: absolute;
  left: 16rpx;
  top: 16rpx;
  padding: 6rpx 14rpx;
  border-radius: 8rpx;
  font-size: 18rpx;
  letter-spacing: 1rpx;
  color: var(--ink);
  background: rgba(253, 251, 246, 0.9);
  backdrop-filter: blur(6px);
}
.info {
  padding: 18rpx 4rpx 0;
}
.name {
  display: block;
  font-family: var(--serif);
  font-size: 30rpx;
  letter-spacing: 0.5rpx;
  line-height: 1.35;
}
.sub {
  display: block;
  margin-top: 6rpx;
  font-size: 21rpx;
  color: var(--muted);
}
.foot {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 14rpx;
}
.price {
  font-family: var(--serif);
  font-size: 32rpx;
  font-weight: 600;
  color: var(--ink);

  .unit {
    font-size: 20rpx;
    margin-right: 2rpx;
    font-weight: 400;
  }
}
.sold {
  font-size: 19rpx;
  color: var(--muted);
}

/* 网格 */
.goods-card--grid .thumb {
  height: 334rpx;
}

/* 横向精选卡 */
.goods-card--wide {
  width: 372rpx;

  .thumb {
    height: 440rpx;
  }

  .name {
    font-size: 32rpx;
  }
}
</style>
