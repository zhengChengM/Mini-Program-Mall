<template>
  <view v-if="modelValue" class="dp-root">
    <view class="dp-mask" @tap="close" />
    <view class="dp-sheet">
      <view class="dp-head">
        <text class="dp-action" @tap="close">取消</text>
        <text class="dp-title serif">{{ title }}</text>
        <text class="dp-action dp-action--primary" @tap="confirm">完成</text>
      </view>
      <view class="dp-columns">
        <scroll-view scroll-y class="dp-col" :scroll-into-view="`y${year}`">
          <view
            v-for="item in years"
            :id="`y${item}`"
            :key="item"
            class="dp-item"
            :class="{ on: item === year }"
            @tap="pickYear(item)"
          >
            {{ item }}年
          </view>
        </scroll-view>
        <scroll-view scroll-y class="dp-col" :scroll-into-view="`m${month}`">
          <view
            v-for="item in 12"
            :id="`m${item}`"
            :key="item"
            class="dp-item"
            :class="{ on: item === month }"
            @tap="month = item"
          >
            {{ item }}月
          </view>
        </scroll-view>
        <scroll-view scroll-y class="dp-col" :scroll-into-view="`d${day}`">
          <view
            v-for="item in days"
            :id="`d${item}`"
            :key="item"
            class="dp-item"
            :class="{ on: item === day }"
            @tap="day = item"
          >
            {{ item }}日
          </view>
        </scroll-view>
      </view>
      <view class="safe-bottom" />
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  value: { type: String, default: '' },
  title: { type: String, default: '选择生日' },
  minYear: { type: Number, default: 1950 },
  maxYear: { type: Number, default: new Date().getFullYear() }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const years = Array.from({ length: props.maxYear - props.minYear + 1 }, (_, i) => props.minYear + i)
const year = ref(1995)
const month = ref(1)
const day = ref(1)

const days = computed(() => new Date(year.value, month.value, 0).getDate())

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(props.value || '')
    if (match) {
      year.value = Math.min(Math.max(Number(match[1]), props.minYear), props.maxYear)
      month.value = Math.min(Math.max(Number(match[2]), 1), 12)
      day.value = Math.min(Math.max(Number(match[3]), 1), days.value)
    } else {
      year.value = Math.min(1995, props.maxYear)
      month.value = 1
      day.value = 1
    }
  },
  { immediate: true }
)

watch(days, (total) => {
  if (day.value > total) day.value = total
})

const pickYear = (item) => {
  year.value = item
  if (day.value > days.value) day.value = days.value
}

const close = () => emit('update:modelValue', false)

const confirm = () => {
  const mm = String(month.value).padStart(2, '0')
  const dd = String(day.value).padStart(2, '0')
  emit('confirm', `${year.value}-${mm}-${dd}`)
  close()
}
</script>

<style lang="scss" scoped>
.dp-root {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 1100;
}
.dp-mask {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(20, 24, 19, 0.42);
  animation: dp-fade 0.2s ease both;
}
.dp-sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--card);
  animation: dp-up 0.26s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.dp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx 36rpx 16rpx;
}
.dp-title {
  font-size: 30rpx;
  letter-spacing: 2rpx;
  color: var(--ink);
}
.dp-action {
  font-size: 25rpx;
  color: var(--muted);
}
.dp-action--primary {
  color: var(--green);
}
.dp-columns {
  display: flex;
  height: 400rpx;
  border-top: 1rpx solid var(--line);
}
.dp-col {
  flex: 1;
  height: 400rpx;
}
.dp-item {
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 25rpx;
  color: var(--muted);

  &.on {
    color: var(--green);
    font-family: var(--serif);
    font-size: 29rpx;
  }
}

@keyframes dp-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes dp-up {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
</style>
