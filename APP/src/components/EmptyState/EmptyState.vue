<template>
  <view class="empty">
    <view class="shape">
      <view class="ring" />
      <view class="line" />
      <view class="line line--short" />
    </view>
    <text class="title">{{ title }}</text>
    <text v-if="desc" class="desc">{{ desc }}</text>
    <view v-if="action" class="btn btn--ghost action" @tap="$emit('action')">{{ action }}</view>
  </view>
</template>

<script setup>
defineProps({
  title: { type: String, default: '这里还是空的' },
  desc: { type: String, default: '' },
  action: { type: String, default: '' }
})
defineEmits(['action'])
</script>

<style lang="scss" scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 40rpx;
}
.shape {
  width: 150rpx;
  height: 150rpx;
  border-radius: 50%;
  background: #eee7d9;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  margin-bottom: 32rpx;
}
.ring {
  width: 48rpx;
  height: 48rpx;
  border: 1.5px solid #b9b2a2;
  border-radius: 50%;
}
.line {
  width: 56rpx;
  height: 1.5px;
  background: #b9b2a2;
  border-radius: 2px;

  &--short {
    width: 34rpx;
  }
}
.title {
  font-family: var(--serif);
  font-size: 30rpx;
  color: var(--ink);
}
.desc {
  margin-top: 12rpx;
  font-size: 23rpx;
  color: var(--muted);
  text-align: center;
}
.action {
  margin-top: 36rpx;
  height: 72rpx;
  padding: 0 44rpx;
  font-size: 24rpx;
  border-radius: 36rpx;
}
</style>
