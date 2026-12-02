<template>
  <view class="page-body favorites" :class="theme.className">
    <view v-if="list.length" class="head">
      <text class="count">共 {{ list.length }} 件收藏</text>
      <text class="hint">喜欢的东西，会等你回来</text>
    </view>

    <view v-if="list.length" class="list">
      <view v-for="goods in list" :key="goods.id" class="item" @tap="goGoods(goods.id)">
        <image class="thumb" :src="goods.cover" mode="aspectFill" />
        <view class="info">
          <text class="name ellipsis">{{ goods.name }}</text>
          <text class="sub ellipsis">{{ goods.subtitle }}</text>
          <view class="foot">
            <view class="price">
              <text class="unit">¥</text>{{ formatPrice(goods.price) }}
            </view>
            <text class="sold">已售 {{ goods.sold }}</text>
          </view>
        </view>
        <view class="fav" @tap.stop="remove(goods.id)">
          <text class="heart">♥</text>
        </view>
      </view>
    </view>

    <EmptyState
      v-else
      title="还没有收藏"
      desc="遇见喜欢的好物，点一下爱心留在这里"
      action="去发现"
      @action="goDiscover"
    />
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { formatPrice, toast } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()

const list = computed(() => user.favoriteGoods)

const goGoods = (id) => {
  uni.navigateTo({ url: `/pages/goods/detail?id=${id}` })
}

const goDiscover = () => {
  uni.reLaunch({ url: '/pages/discover/index' })
}

const remove = (id) => {
  user.removeFavorite(id)
  toast('已取消收藏')
}

onShow(() => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  user.loadFavorites()
})
</script>

<style lang="scss" scoped>
.favorites {
  padding: 10rpx 32rpx 60rpx;
}
.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 16rpx 0 26rpx;
}
.count {
  font-size: 22rpx;
  color: var(--ink-2);
}
.hint {
  font-size: 19rpx;
  color: var(--muted);
  letter-spacing: 1rpx;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}
.item {
  position: relative;
  display: flex;
  gap: 22rpx;
  padding: 22rpx;
  border-radius: 24rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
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
  padding-right: 50rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8rpx;
}
.name {
  font-family: var(--serif);
  font-size: 30rpx;
}
.sub {
  font-size: 20rpx;
  color: var(--muted);
}
.foot {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
  margin-top: 4rpx;
}
.price {
  font-family: var(--serif);
  font-size: 30rpx;
  font-weight: 600;

  .unit {
    font-size: 19rpx;
    font-weight: 400;
  }
}
.sold {
  font-size: 19rpx;
  color: var(--muted);
}
.fav {
  position: absolute;
  right: 22rpx;
  top: 22rpx;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--clay);
}
.heart {
  font-size: 34rpx;
}
</style>
