<template>
  <view class="stepper" :class="{ 'stepper--sm': size === 'sm' }">
    <view class="btn minus" :class="{ disabled: modelValue <= 1 }" @tap.stop="change(-1)">
      <view class="line" />
    </view>
    <text class="value">{{ modelValue }}</text>
    <view class="btn plus" :class="{ disabled: modelValue >= max }" @tap.stop="change(1)">
      <view class="line" />
      <view class="line line--v" />
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Number, default: 1 },
  max: { type: Number, default: 99 },
  size: { type: String, default: 'md' }
})
const emit = defineEmits(['update:modelValue', 'change'])

const change = (delta) => {
  const next = props.modelValue + delta
  if (next < 1 || next > props.max) return
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<style lang="scss" scoped>
.stepper {
  display: inline-flex;
  align-items: center;
  height: 52rpx;
  border: 1rpx solid var(--line);
  border-radius: 26rpx;
  overflow: hidden;
  background: var(--card);

  &--sm {
    height: 44rpx;
    border-radius: 22rpx;

    .btn {
      width: 44rpx;
    }

    .value {
      min-width: 52rpx;
      font-size: 24rpx;
    }
  }
}
.btn {
  width: 52rpx;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  color: var(--ink);

  &.disabled {
    opacity: 0.3;
  }
}
.line {
  width: 18rpx;
  height: 1.5px;
  background: currentColor;
  border-radius: 2px;

  &--v {
    position: absolute;
    transform: rotate(90deg);
  }
}
.value {
  min-width: 64rpx;
  text-align: center;
  font-size: 26rpx;
  font-variant-numeric: tabular-nums;
}
</style>
