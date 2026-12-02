<template>
  <view class="page-body notifications" :class="theme.className">
    <view class="head">
      <view class="head-left">
        <text class="head-title serif">消息通知</text>
        <text class="head-sub">{{ unread ? `${unread} 条未读` : '全部已读' }}</text>
      </view>
      <text v-if="unread" class="head-action" @tap="readAll">全部已读</text>
    </view>

    <view v-for="item in items" :key="item.id" class="notice" :class="{ unread: !item.read }" @tap="open(item)">
      <view class="glyph serif" :class="`glyph--${item.type}`">{{ glyphOf(item.type) }}</view>
      <view class="info">
        <view class="info-head">
          <text class="title">{{ item.title }}</text>
          <text v-if="!item.read" class="dot" />
        </view>
        <text class="content">{{ item.content }}</text>
        <text class="time">{{ item.time }}</text>
      </view>
    </view>

    <view v-if="!items.length && !loading" class="empty">
      <text class="empty-glyph serif">信</text>
      <text class="empty-title">暂时没有新消息</text>
      <text class="empty-desc">订单、物流与退款进展会在这里通知你</text>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { toast } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const items = ref([])
const unread = ref(0)
const loading = ref(false)

const glyphOf = (type) =>
  ({ order: '订', logistics: '物', refund: '退', coupon: '券', promotion: '佣' })[type] || '信'

const load = async () => {
  loading.value = true
  try {
    const data = await api.getNotifications()
    items.value = data.items || []
    unread.value = data.unread || 0
  } finally {
    loading.value = false
  }
}

const readAll = async () => {
  await api.readAllNotifications()
  items.value = items.value.map((item) => ({ ...item, read: true }))
  unread.value = 0
  toast('已全部标记为已读')
}

const open = async (item) => {
  if (!item.read) {
    try {
      await api.readNotification(item.id)
      item.read = true
      unread.value = Math.max(unread.value - 1, 0)
    } catch (e) {
      /* 错误提示已统一处理 */
    }
  }
  if (item.link) uni.navigateTo({ url: item.link })
}

onLoad(() => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
  }
})

onShow(() => {
  if (user.isLogin) load()
})
</script>

<style lang="scss" scoped>
.notifications {
  min-height: 100vh;
  padding: 20rpx 32rpx 60rpx;
  box-sizing: border-box;
}

.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 16rpx 4rpx 26rpx;
}
.head-title {
  display: block;
  font-size: 36rpx;
  color: var(--ink);
}
.head-sub {
  display: block;
  margin-top: 8rpx;
  font-size: 21rpx;
  color: var(--muted);
}
.head-action {
  font-size: 22rpx;
  color: var(--clay);
}

.notice {
  display: flex;
  gap: 20rpx;
  margin-bottom: 16rpx;
  padding: 24rpx 26rpx;
  background: var(--card);
  opacity: 0.72;

  &.unread {
    opacity: 1;
  }
}

.glyph {
  width: 72rpx;
  height: 72rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 30rpx;
  color: var(--green);
  background: rgba(31, 58, 46, 0.08);

  &--logistics {
    color: #2a6ba8;
    background: rgba(42, 107, 168, 0.1);
  }
  &--refund {
    color: var(--clay);
    background: rgba(182, 92, 63, 0.1);
  }
  &--coupon {
    color: #a98545;
    background: rgba(199, 164, 105, 0.16);
  }
  &--promotion {
    color: #7a5aa8;
    background: rgba(122, 90, 168, 0.1);
  }
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.info-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.title {
  font-size: 26rpx;
  color: var(--ink);
}
.dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: var(--clay);
}
.content {
  font-size: 23rpx;
  line-height: 1.6;
  color: var(--ink-2);
}
.time {
  font-size: 20rpx;
  color: var(--muted);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 160rpx 0;
}
.empty-glyph {
  font-size: 90rpx;
  color: rgba(31, 58, 46, 0.16);
}
.empty-title {
  margin-top: 20rpx;
  font-size: 28rpx;
  color: var(--ink);
}
.empty-desc {
  margin-top: 10rpx;
  font-size: 22rpx;
  color: var(--muted);
}
</style>
