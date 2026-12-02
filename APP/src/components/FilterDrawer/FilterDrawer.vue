<template>
  <AppPopup
    :model-value="modelValue"
    side="right"
    title="筛选"
    body-max-height="none"
    @update:model-value="close"
  >
    <view class="filter">
      <view class="block">
        <text class="label">类型选择</text>
        <view class="chips">
          <view
            v-for="item in categoryList"
            :key="item.id"
            class="chip"
            :class="{ on: draft.category === item.id }"
            @tap="draft.category = item.id"
          >
            {{ item.name }}
          </view>
        </view>
      </view>

      <view class="block">
        <text class="label">价格区间</text>
        <view class="chips">
          <view
            v-for="preset in presets"
            :key="preset.label"
            class="chip"
            :class="{ on: matched(preset) }"
            @tap="applyPreset(preset)"
          >
            {{ preset.label }}
          </view>
        </view>
        <view class="price-range">
          <input v-model="minInput" type="number" placeholder="最低价" class="range-input" />
          <view class="range-line" />
          <input v-model="maxInput" type="number" placeholder="最高价" class="range-input" />
        </view>
      </view>

      <view class="block">
        <text class="label">服务</text>
        <view class="chips">
          <view
            v-for="service in serviceList"
            :key="service.value"
            class="chip"
            :class="{ on: draft.services.includes(service.value) }"
            @tap="toggleService(service.value)"
          >
            {{ service.label }}
          </view>
        </view>
      </view>
    </view>

    <template #footer>
      <view class="actions">
        <view class="btn btn--light reset" @tap="reset">重置</view>
        <view class="btn btn--primary confirm" @tap="confirm">确定</view>
      </view>
    </template>
  </AppPopup>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  categoryList: { type: Array, default: () => [] },
  category: { type: String, default: 'all' },
  minPrice: { type: Number, default: 0 },
  maxPrice: { type: Number, default: 0 },
  services: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const presets = [
  { label: '0-100', min: 0, max: 100 },
  { label: '100-200', min: 100, max: 200 },
  { label: '200-400', min: 200, max: 400 },
  { label: '400 以上', min: 400, max: 0 }
]

const serviceList = [
  { label: '仅看包邮', value: 'freeShipping' },
  { label: '新品', value: 'new' },
  { label: '现货', value: 'stock' }
]

const draft = reactive({ category: 'all', services: [] })
const minInput = ref('')
const maxInput = ref('')

watch(
  () => props.modelValue,
  (value) => {
    if (!value) return
    draft.category = props.category
    draft.services = [...props.services]
    minInput.value = props.minPrice ? String(props.minPrice) : ''
    maxInput.value = props.maxPrice ? String(props.maxPrice) : ''
  }
)

const matched = (preset) =>
  Number(minInput.value || 0) === preset.min && Number(maxInput.value || 0) === preset.max

const applyPreset = (preset) => {
  minInput.value = preset.min ? String(preset.min) : ''
  maxInput.value = preset.max ? String(preset.max) : ''
}

const toggleService = (value) => {
  const index = draft.services.indexOf(value)
  if (index > -1) draft.services.splice(index, 1)
  else draft.services.push(value)
}

const reset = () => {
  draft.category = 'all'
  draft.services = []
  minInput.value = ''
  maxInput.value = ''
}

const close = () => emit('update:modelValue', false)

const confirm = () => {
  emit('confirm', {
    category: draft.category,
    minPrice: Number(minInput.value || 0),
    maxPrice: Number(maxInput.value || 0),
    services: [...draft.services]
  })
  close()
}
</script>

<style lang="scss" scoped>
.filter {
  padding-bottom: 20rpx;
}
.block {
  padding: 12rpx 0 32rpx;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: none;
  }
}
.label {
  display: block;
  font-family: var(--serif);
  font-size: 28rpx;
  margin-bottom: 20rpx;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.chip {
  height: 60rpx;
  padding: 0 24rpx;
  border-radius: 30rpx;
  font-size: 23rpx;
  color: var(--ink-2);
  background: #f0ebdf;
  display: flex;
  align-items: center;
  transition: all 0.2s;

  &.on {
    background: var(--green);
    color: #f7f2e8;
  }
}
.price-range {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 20rpx;
}
.range-input {
  flex: 1;
  height: 64rpx;
  padding: 0 18rpx;
  border-radius: 12rpx;
  background: #f3eee3;
  font-size: 23rpx;
  text-align: center;
}
.range-line {
  width: 16rpx;
  height: 1rpx;
  background: var(--muted);
}
.actions {
  display: flex;
  gap: 20rpx;
  padding: 10rpx 0 10rpx;

  .btn {
    flex: 1;
    height: 84rpx;
    border-radius: 42rpx;
    font-size: 27rpx;
  }
}
</style>
