<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { fmtMoney, fmtShortMoney } from '@/utils/format'

const props = defineProps({
  data: { type: Array, default: () => [] },
  valueKey: { type: String, default: 'revenue' },
  height: { type: Number, default: 248 },
  color: { type: String, default: '#1f3a2e' },
  formatter: { type: Function, default: (value) => fmtMoney(value, 0) }
})

const wrap = ref(null)
const width = ref(720)
const hoverIndex = ref(-1)
const uid = `area-${Math.random().toString(36).slice(2, 8)}`

let observer = null

const measure = () => {
  if (wrap.value) width.value = Math.max(wrap.value.clientWidth, 240)
}

onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  if (wrap.value) observer.observe(wrap.value)
})

onBeforeUnmount(() => observer?.disconnect())

const pad = { top: 18, right: 14, bottom: 30, left: 52 }

const values = computed(() => props.data.map((item) => Number(item[props.valueKey]) || 0))
const maxValue = computed(() => {
  const max = Math.max(...values.value, 1)
  const exponent = Math.floor(Math.log10(max))
  const fraction = max / 10 ** exponent
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * 10 ** exponent
})

const plotWidth = computed(() => Math.max(width.value - pad.left - pad.right, 20))
const plotHeight = computed(() => Math.max(props.height - pad.top - pad.bottom, 20))
const stepX = computed(() =>
  props.data.length > 1 ? plotWidth.value / (props.data.length - 1) : plotWidth.value
)

const points = computed(() =>
  values.value.map((value, index) => ({
    x: pad.left + index * stepX.value,
    y: pad.top + plotHeight.value - (value / maxValue.value) * plotHeight.value,
    value,
    label: props.data[index]?.label || ''
  }))
)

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
  const bottom = pad.top + plotHeight.value
  return `${linePath.value} L ${pts[pts.length - 1].x} ${bottom} L ${pts[0].x} ${bottom} Z`
})

const average = computed(() =>
  values.value.length ? values.value.reduce((sum, v) => sum + v, 0) / values.value.length : 0
)

const averageY = computed(
  () => pad.top + plotHeight.value - (average.value / maxValue.value) * plotHeight.value
)

const yTicks = computed(() =>
  [0, 1, 2, 3, 4].map((index) => {
    const value = (maxValue.value / 4) * index
    return {
      value,
      label: fmtShortMoney(value),
      y: pad.top + plotHeight.value - (index / 4) * plotHeight.value
    }
  })
)

const xTicks = computed(() => {
  const total = props.data.length
  if (!total) return []
  const interval = Math.max(1, Math.ceil(total / 7))
  return points.value.filter((_, index) => index % interval === 0 || index === total - 1)
})

const hovered = computed(() =>
  hoverIndex.value >= 0 && hoverIndex.value < points.value.length ? points.value[hoverIndex.value] : null
)

const onMove = (event) => {
  if (!wrap.value || !points.value.length) return
  const rect = wrap.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const index = Math.round((x - pad.left) / stepX.value)
  hoverIndex.value = Math.min(Math.max(index, 0), points.value.length - 1)
}

const tooltipStyle = computed(() => {
  if (!hovered.value) return {}
  const left = Math.min(Math.max(hovered.value.x, 64), width.value - 64)
  return {
    left: `${left}px`,
    top: `${Math.max(hovered.value.y - 12, 42)}px`
  }
})
</script>

<template>
  <div ref="wrap" class="area-chart" :style="{ height: `${height}px` }">
    <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" role="img" aria-label="销售趋势">
      <defs>
        <linearGradient :id="uid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="color" stop-opacity="0.16" />
          <stop offset="100%" :stop-color="color" stop-opacity="0" />
        </linearGradient>
      </defs>

      <g>
        <line
          v-for="tick in yTicks"
          :key="`grid-${tick.label}`"
          :x1="pad.left"
          :x2="width - pad.right"
          :y1="tick.y"
          :y2="tick.y"
          stroke="rgba(29,34,28,0.07)"
          stroke-dasharray="3 4"
        />
        <text
          v-for="tick in yTicks"
          :key="`label-${tick.label}`"
          :x="pad.left - 10"
          :y="tick.y + 3.5"
          text-anchor="end"
          font-size="10"
          fill="#8c8a7f"
        >
          {{ tick.label }}
        </text>
      </g>

      <line
        :x1="pad.left"
        :x2="width - pad.right"
        :y1="averageY"
        :y2="averageY"
        stroke="rgba(199,164,105,0.55)"
        stroke-dasharray="4 5"
      />

      <path :d="areaPath" :fill="`url(#${uid})`" />
      <path :d="linePath" fill="none" :stroke="color" stroke-width="1.8" stroke-linejoin="round" />

      <g v-if="hovered">
        <line
          :x1="hovered.x"
          :x2="hovered.x"
          :y1="pad.top - 4"
          :y2="pad.top + plotHeight"
          stroke="rgba(29,34,28,0.22)"
          stroke-dasharray="3 3"
        />
        <circle :cx="hovered.x" :cy="hovered.y" r="4.5" fill="var(--card)" :stroke="color" stroke-width="2" />
      </g>

      <g>
        <text
          v-for="point in xTicks"
          :key="`x-${point.label}-${point.x}`"
          :x="point.x"
          :y="height - 10"
          text-anchor="middle"
          font-size="10"
          fill="#8c8a7f"
        >
          {{ point.label }}
        </text>
      </g>

      <rect
        :x="pad.left"
        :y="pad.top"
        :width="plotWidth"
        :height="plotHeight"
        fill="transparent"
        @mousemove="onMove"
        @mouseleave="hoverIndex = -1"
      />
    </svg>

    <div v-if="hovered" class="chart-tip" :style="tooltipStyle">
      <span class="chart-tip__date">{{ hovered.label }}</span>
      <strong class="chart-tip__value">{{ formatter(hovered.value) }}</strong>
    </div>
  </div>
</template>

<style scoped lang="scss">
.area-chart {
  position: relative;
  width: 100%;
  min-width: 0;

  svg {
    display: block;
    overflow: visible;
  }
}

.chart-tip {
  position: absolute;
  transform: translate(-50%, -100%);
  pointer-events: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 7px 11px;
  border-radius: 8px;
  background: var(--green);
  color: var(--on-green);
  box-shadow: 0 8px 20px -8px rgba(29, 34, 28, 0.4);
  white-space: nowrap;

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: -4px;
    width: 8px;
    height: 8px;
    background: var(--green);
    transform: translateX(-50%) rotate(45deg);
  }
}

.chart-tip__date {
  font-size: 10px;
  letter-spacing: 0.08em;
  opacity: 0.66;
}

.chart-tip__value {
  font-family: var(--serif);
  font-size: 14px;
  font-weight: 400;
}
</style>
