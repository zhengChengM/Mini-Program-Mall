<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: { type: String, default: 'order' },
  value: { type: String, default: '' },
  label: { type: String, default: '' }
})

const orderMap = {
  unpaid: { text: '待付款', tone: 'clay' },
  unshipped: { text: '待发货', tone: 'gold' },
  shipped: { text: '已发货', tone: 'green' },
  unrated: { text: '待评价', tone: 'gold' },
  completed: { text: '已完成', tone: 'muted' },
  refund: { text: '退款中', tone: 'clay' },
  refunded: { text: '已退款', tone: 'muted' },
  cancelled: { text: '已取消', tone: 'muted' }
}

const goodsMap = {
  on: { text: '在售', tone: 'green' },
  off: { text: '已下架', tone: 'muted' }
}

const reviewMap = {
  pending: { text: '待审核', tone: 'gold' },
  published: { text: '已发布', tone: 'green' },
  hidden: { text: '已隐藏', tone: 'muted' }
}

const couponMap = {
  active: { text: '进行中', tone: 'green' },
  paused: { text: '已暂停', tone: 'gold' },
  expired: { text: '已过期', tone: 'muted' }
}

const couponClaimMap = {
  unused: { text: '未使用', tone: 'gold' },
  used: { text: '已使用', tone: 'green' }
}

const maps = {
  order: orderMap,
  goods: goodsMap,
  review: reviewMap,
  coupon: couponMap,
  couponClaim: couponClaimMap
}

const config = computed(() => {
  const map = maps[props.type] || orderMap
  return map[props.value] || { text: props.value || '—', tone: 'muted' }
})

const classList = computed(() => ({
  'tag--clay': config.value.tone === 'clay',
  'tag--gold': config.value.tone === 'gold',
  'tag--muted': config.value.tone === 'muted'
}))
</script>

<template>
  <span class="tag" :class="classList">
    <span class="dot" />
    {{ label || config.text }}
  </span>
</template>
