<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, default: () => [] },
  size: { type: Number, default: 168 },
  thickness: { type: Number, default: 17 },
  centerLabel: { type: String, default: '合计' },
  centerValue: { type: String, default: '' }
})

const radius = computed(() => (props.size - props.thickness) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
const total = computed(() => props.data.reduce((sum, item) => sum + Number(item.value || 0), 0))

const segments = computed(() => {
  if (!total.value) return []
  let offset = 0
  return props.data.map((item) => {
    const length = (Number(item.value) / total.value) * circumference.value
    const segment = {
      ...item,
      length: Math.max(length - 2.5, 0),
      offset
    }
    offset += length
    return segment
  })
})
</script>

<template>
  <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" role="img" aria-label="品类占比">
    <g :transform="`rotate(-90 ${size / 2} ${size / 2})`">
      <circle
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        stroke="var(--surface-2)"
        :stroke-width="thickness"
      />
      <circle
        v-for="segment in segments"
        :key="segment.key || segment.name"
        :cx="size / 2"
        :cy="size / 2"
        :r="radius"
        fill="none"
        :stroke="segment.color"
        :stroke-width="thickness"
        :stroke-dasharray="`${segment.length} ${circumference - segment.length}`"
        :stroke-dashoffset="-segment.offset"
        stroke-linecap="round"
        class="donut-segment"
      >
        <title>{{ segment.name }} · {{ segment.pct }}%</title>
      </circle>
    </g>
    <text
      :x="size / 2"
      :y="size / 2 - 8"
      text-anchor="middle"
      font-size="9.5"
      letter-spacing="1.6"
      fill="#8c8a7f"
    >
      {{ centerLabel }}
    </text>
    <text
      :x="size / 2"
      :y="size / 2 + 16"
      text-anchor="middle"
      font-family="var(--serif)"
      font-size="20"
      fill="#1d221c"
    >
      {{ centerValue || total }}
    </text>
  </svg>
</template>

<style scoped>
.donut-segment {
  transition: opacity 0.2s;
}
.donut-segment:hover {
  opacity: 0.75;
}
</style>
