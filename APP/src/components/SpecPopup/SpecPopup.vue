<template>
  <AppPopup :model-value="modelValue" title="选择规格" body-max-height="58vh" @update:model-value="close">
    <view v-if="goods" class="spec">
      <view class="head">
        <image class="thumb" :src="goods.cover" mode="aspectFill" />
        <view class="meta">
          <view class="price">
            <text class="unit">¥</text>{{ formatPrice(goods.price) }}
          </view>
          <text class="stock">库存 {{ goods.stock }} 件</text>
          <text class="chosen">已选：{{ spec || '请选择规格' }}</text>
        </view>
      </view>

      <view class="block">
        <text class="label">规格</text>
        <view class="chips">
          <view
            v-for="item in goods.specs"
            :key="item.name"
            class="chip"
            :class="{ on: spec === item.name }"
            @tap="spec = item.name"
          >
            {{ item.name }}
          </view>
        </view>
      </view>

      <view class="block qty">
        <text class="label">数量</text>
        <Stepper v-model="qty" :max="goods.stock" />
      </view>
    </view>

    <template #footer>
      <view class="btn btn--primary" :class="{ 'btn--disabled': !spec }" @tap="confirm">
        {{ action === 'buy' ? '立即购买' : '加入购物车' }}
      </view>
    </template>
  </AppPopup>
</template>

<script setup>
import { ref, watch } from 'vue'
import { formatPrice, toast } from '@/utils'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  goods: { type: Object, default: null },
  action: { type: String, default: 'cart' }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const spec = ref('')
const qty = ref(1)

watch(
  () => props.modelValue,
  (value) => {
    if (value && props.goods) {
      spec.value = props.goods.specs?.[0]?.name || ''
      qty.value = 1
    }
  }
)

const close = () => emit('update:modelValue', false)

const confirm = () => {
  if (!spec.value) {
    toast('请选择规格')
    return
  }
  emit('confirm', { spec: spec.value, qty: qty.value, action: props.action })
  close()
}
</script>

<style lang="scss" scoped>
.spec {
  padding-bottom: 16rpx;
}
.head {
  display: flex;
  gap: 24rpx;
  padding-bottom: 28rpx;
  border-bottom: 1rpx solid var(--line);
}
.thumb {
  width: 180rpx;
  height: 180rpx;
  border-radius: 20rpx;
  background: #ece5d8;
}
.meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 8rpx;
}
.price {
  font-family: var(--serif);
  font-size: 44rpx;
  font-weight: 600;
  color: var(--clay);

  .unit {
    font-size: 24rpx;
    margin-right: 2rpx;
  }
}
.stock,
.chosen {
  font-size: 21rpx;
  color: var(--muted);
}
.block {
  padding: 28rpx 0;

  &.qty {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8rpx;
  }
}
.label {
  font-family: var(--serif);
  font-size: 27rpx;
  display: block;
  margin-bottom: 18rpx;
}
.qty .label {
  margin-bottom: 0;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.chip {
  padding: 16rpx 26rpx;
  border-radius: 999rpx;
  background: #f2ece0;
  font-size: 23rpx;
  color: var(--ink-2);
  border: 1rpx solid transparent;

  &.on {
    background: #eff2e9;
    border-color: var(--green);
    color: var(--green);
  }
}
</style>
