<template>
  <AppPopup :model-value="modelValue" title="分享好物" body-max-height="40vh" @update:model-value="close">
    <view class="share">
      <view class="grid">
        <view v-for="item in options" :key="item.key" class="item" @tap="handle(item.key)">
          <view class="circle" :style="{ background: item.bg, color: item.color }">
            <text class="glyph">{{ item.glyph }}</text>
          </view>
          <text class="label">{{ item.label }}</text>
        </view>
      </view>
      <text class="hint">分享给朋友，一起逛逛好物</text>
    </view>
  </AppPopup>
</template>

<script setup>
import { copyText, toast } from '@/utils'
import theme from '@/theme'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  goods: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue'])

const options = [
  { key: 'wechat', label: '微信好友', glyph: '微', bg: '#E7F0E8', color: '#3F7D4F' },
  { key: 'moments', label: '朋友圈', glyph: '圈', bg: '#F0EBDD', color: '#8A6E3C' },
  { key: 'link', label: '复制链接', glyph: '链', bg: '#EDE7DA', color: '#5A5446' },
  { key: 'poster', label: '生成海报', glyph: '报', bg: '#F1E5DE', color: '#B65C3F' }
]

const close = () => emit('update:modelValue', false)

const handle = (type) => {
  const link = `https://shiye.example.com/goods/${props.goods?.id || ''}`
  if (type === 'link') {
    copyText(link, '商品链接已复制')
    close()
    return
  }
  if (type === 'poster') {
    toast('海报生成中…')
    setTimeout(() => toast('海报已保存到相册（演示）'), 800)
    close()
    return
  }
  // #ifdef APP-PLUS
  uni.share({
    provider: 'weixin',
    scene: type === 'moments' ? 'WXSceneTimeline' : 'WXSceneSession',
    type: 0,
    href: link,
    title: props.goods?.name || `${theme.brand.name}好物`,
    summary: props.goods?.subtitle || '',
    imageUrl: props.goods?.cover || '',
    success: () => toast('分享成功'),
    fail: () => toast('分享已取消')
  })
  // #endif
  // #ifndef APP-PLUS
  toast('请点击右上角「···」分享给好友')
  // #endif
  close()
}
</script>

<style lang="scss" scoped>
.share {
  padding: 10rpx 0 30rpx;
}
.grid {
  display: flex;
  justify-content: space-between;
  padding: 10rpx 10rpx 30rpx;
}
.item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}
.circle {
  width: 108rpx;
  height: 108rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.glyph {
  font-family: var(--serif);
  font-size: 38rpx;
}
.label {
  font-size: 21rpx;
  color: var(--ink-2);
}
.hint {
  display: block;
  text-align: center;
  font-size: 20rpx;
  color: var(--muted);
  letter-spacing: 1rpx;
}
</style>
