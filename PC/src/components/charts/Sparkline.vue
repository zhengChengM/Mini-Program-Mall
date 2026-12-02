<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, default: () => [] },
  width: { type: Number, default: 96 },
  height: { type: Number, default: 30 },
  color: { type: String, default: '#1f3a2e' },
  fill: { type: Boolean, default: true }
})

const uid = `spark-${Math.random().toString(36).slice(2, 8)}`

const points = computed(() => {
  const values = props.data.length ? props.data.map((v) => Number(v) || 0) : [0, 0]
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const stepX = props.width / Math.max(values.length - 1, 1)
  return values.map((value, index) => ({
    x: Number((index * stepX).toFixed(2)),
    y: Number((props.height - 3 - ((value - min) / span) * (props.height - 7)).toFixed(2))
  }))
})

const linePath = computed(() => {
  const pts = points.value
  if (!pts.length) return ''
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${p2.x} ${p2.y}`
  }
  return d
})

const areaPath = computed(() => {
  const pts = points.value
  if (!pts.length) return ''
  return `${linePath.value} L ${pts[pts.length - 1].x} ${props.height} L ${pts[0].x} ${props.height} Z`
})
</script>

<template>
  <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
    <defs>
      <linearGradient :id="uid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="color" stop-opacity="0.22" />
        <stop offset="100%" :stop-color="color" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path v-if="fill" :d="areaPath" :fill="`url(#${uid})`" />
    <path :d="linePath" fill="none" :stroke="color" stroke-width="1.6" stroke-linecap="round" />
  </svg>
</template>
