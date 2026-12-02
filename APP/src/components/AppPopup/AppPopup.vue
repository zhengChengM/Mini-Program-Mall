<template>
  <view v-if="mounted" class="popup-root">
    <view class="popup-mask" :class="{ show: active }" @tap="handleMask" />
    <view
      class="popup-panel"
      :class="[`popup-panel--${side}`, { show: active }]"
      :style="panelStyle"
    >
      <view v-if="title || $slots.header" class="popup-head">
        <slot name="header">
          <text class="popup-title">{{ title }}</text>
        </slot>
        <view v-if="closeable" class="popup-close" @tap="close">
          <view class="ic ic--close" />
        </view>
      </view>
      <scroll-view scroll-y class="popup-body" :style="{ maxHeight: bodyMaxHeight }">
        <slot />
      </scroll-view>
      <view v-if="$slots.footer" class="popup-foot">
        <slot name="footer" />
      </view>
      <view v-if="safeArea" class="safe-bottom" />
    </view>
  </view>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  side: { type: String, default: 'bottom' },
  title: { type: String, default: '' },
  closeable: { type: Boolean, default: true },
  maskClosable: { type: Boolean, default: true },
  safeArea: { type: Boolean, default: true },
  bodyMaxHeight: { type: String, default: '60vh' },
  width: { type: String, default: '78%' }
})

const emit = defineEmits(['update:modelValue', 'close'])

const mounted = ref(false)
const active = ref(false)
let timer = null

const panelStyle = computed(() => (props.side === 'right' ? { width: props.width } : {}))

watch(
  () => props.modelValue,
  (value) => {
    clearTimeout(timer)
    if (value) {
      mounted.value = true
      nextTick(() => {
        setTimeout(() => {
          active.value = true
        }, 20)
      })
    } else {
      active.value = false
      timer = setTimeout(() => {
        mounted.value = false
      }, 280)
    }
  },
  { immediate: true }
)

const close = () => {
  emit('update:modelValue', false)
  emit('close')
}

const handleMask = () => {
  if (props.maskClosable) close()
}
</script>

<style lang="scss" scoped>
.popup-root {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 900;
}
.popup-mask {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(20, 24, 19, 0.42);
  opacity: 0;
  transition: opacity 0.26s ease;

  &.show {
    opacity: 1;
  }
}
.popup-panel {
  position: absolute;
  background: var(--card);
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &--bottom {
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 36rpx 36rpx 0 0;
    transform: translateY(100%);
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);

    &.show {
      transform: translateY(0);
    }
  }

  &--right {
    top: 0;
    bottom: 0;
    right: 0;
    transform: translateX(100%);
    transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);

    &.show {
      transform: translateX(0);
    }
  }
}
.popup-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36rpx 72rpx 20rpx;
  flex-shrink: 0;
}
.popup-title {
  font-family: var(--serif);
  font-size: 32rpx;
  letter-spacing: 2rpx;
  color: var(--ink);
}
.popup-close {
  position: absolute;
  right: 28rpx;
  top: 26rpx;
  width: 52rpx;
  height: 52rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
}
.popup-body {
  padding: 0 32rpx;
  flex: 1;
  min-height: 0;
}
.popup-foot {
  padding: 20rpx 32rpx 24rpx;
  flex-shrink: 0;
}
</style>
