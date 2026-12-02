<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMallStore } from '@/stores/mall'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { adminApi } from '@/api'
import AppIcon from '@/components/ui/AppIcon.vue'
import StatusTag from '@/components/ui/StatusTag.vue'
import Sparkline from '@/components/charts/Sparkline.vue'
import AreaChart from '@/components/charts/AreaChart.vue'
import DonutChart from '@/components/charts/DonutChart.vue'
import { downloadCsv, fmtMoney, fmtNumber, fmtShortMoney } from '@/utils/format'

const router = useRouter()
const mall = useMallStore()
const auth = useAuthStore()
const ui = useUiStore()

const range = ref(14)
const ranges = [
  { value: 7, label: '近 7 天' },
  { value: 14, label: '近 14 天' },
  { value: 30, label: '近 30 天' }
]

const analytics = reactive({ funnel: [], coupons: [], totalRevenue: 0 })

const loadAnalytics = async () => {
  try {
    const data = await adminApi.analytics()
    Object.assign(analytics, data)
  } catch (error) {
    /* 分析数据失败不阻塞工作台 */
  }
}

onMounted(loadAnalytics)

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const dateText = computed(() => {
  const now = new Date()
  const week = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()]
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  return `${now.getMonth() + 1} 月 ${now.getDate()} 日 · 周${week} · 数据截至 ${time}`
})

const series = computed(() => mall.salesSeries(range.value))
const rangeRevenue = computed(() => series.value.reduce((sum, item) => sum + item.revenue, 0))
const rangeOrders = computed(() => series.value.reduce((sum, item) => sum + item.orders, 0))
const rangeAverage = computed(() =>
  series.value.length ? rangeRevenue.value / series.value.length : 0
)

const sparkRevenue = computed(() => mall.salesSeries(7).map((item) => item.revenue))
const sparkOrders = computed(() => mall.salesSeries(7).map((item) => item.orders))
const sparkAvg = computed(() =>
  mall.salesSeries(7).map((item) => (item.orders ? item.revenue / item.orders : 0))
)
const sparkMembers = computed(() => {
  const counts = []
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    counts.push(mall.members.filter((member) => member.joinedAt === key).length)
  }
  return counts
})

const kpis = computed(() => [
  {
    key: 'revenue',
    label: '今日销售额',
    value: fmtMoney(mall.metrics.revenue, 0),
    delta: mall.metrics.revenuePct,
    note: '较昨日',
    spark: sparkRevenue.value,
    color: '#1f3a2e'
  },
  {
    key: 'orders',
    label: '今日订单',
    value: `${mall.metrics.orders}`,
    unit: '单',
    delta: mall.metrics.ordersPct,
    note: '较昨日',
    spark: sparkOrders.value,
    color: '#2c5344'
  },
  {
    key: 'avg',
    label: '客单价',
    value: fmtMoney(mall.metrics.avg, 0),
    delta: mall.metrics.avgPct,
    note: '较昨日',
    spark: sparkAvg.value,
    color: '#b65c3f'
  },
  {
    key: 'members',
    label: '今日新增会员',
    value: `${mall.metrics.newMembers}`,
    unit: '位',
    delta: mall.metrics.membersPct,
    note: '较昨日',
    spark: sparkMembers.value,
    color: '#c7a469'
  }
])

const categoryTotal = computed(() =>
  mall.categoryShare.reduce((sum, item) => sum + item.value, 0)
)

const donutData = computed(() => mall.categoryShare)

const todos = computed(() => [
  {
    key: 'ship',
    icon: 'truck',
    label: '待发货订单',
    count: mall.pendingShip,
    to: { path: '/orders', query: { status: 'unshipped' } }
  },
  {
    key: 'refund',
    icon: 'wallet',
    label: '退款待处理',
    count: mall.refunding,
    to: { path: '/orders', query: { status: 'refund' } }
  },
  {
    key: 'stock',
    icon: 'goods',
    label: '库存预警',
    count: mall.lowStockGoods.length,
    to: { path: '/goods', query: { stock: 'low' } }
  },
  {
    key: 'review',
    icon: 'review',
    label: '待审核评价',
    count: mall.pendingReviews,
    to: { path: '/reviews', query: { status: 'pending' } }
  }
])

const topGoods = computed(() => mall.topGoods)
const maxSold = computed(() => Math.max(...topGoods.value.map((item) => item.sold), 1))

const orders = computed(() => mall.recentOrders)

const go = (to) => router.push(to)
const openOrder = (order) => router.push({ path: '/orders', query: { keyword: order.no } })

const exportReport = () => {
  const statusText = {
    unpaid: '待付款',
    unshipped: '待发货',
    shipped: '已发货',
    unrated: '待评价',
    completed: '已完成',
    refund: '退款中',
    refunded: '已退款',
    cancelled: '已取消'
  }
  const rows = mall.orders
    .slice()
    .sort((a, b) => b.createTime.localeCompare(a.createTime))
    .map((order) => [
      order.no,
      order.customer.name,
      order.items.map((item) => `${item.name}×${item.qty}`).join(' / '),
      order.total.toFixed(2),
      statusText[order.status] || order.status,
      order.createTime
    ])
  downloadCsv('拾野-订单报表.csv', ['订单号', '客户', '商品', '金额', '状态', '下单时间'], rows)
  ui.toast('订单报表已导出')
}
</script>

<template>
  <div class="page dashboard">
    <header class="page-head">
      <div>
        <p class="eyebrow">OVERVIEW · 今日概览</p>
        <h1 class="page-title">{{ greeting }}，{{ auth.displayName }}</h1>
        <p class="page-sub">{{ dateText }}</p>
      </div>
      <div class="page-actions">
        <button class="btn btn--ghost" @click="exportReport">
          <AppIcon name="download" :size="14" />
          导出报表
        </button>
        <button class="btn btn--primary" @click="go('/goods')">
          <AppIcon name="plus" :size="14" />
          新增商品
        </button>
      </div>
    </header>

    <section class="kpi-grid">
      <article v-for="kpi in kpis" :key="kpi.key" class="kpi panel">
        <div class="kpi__top">
          <span class="kpi__label">{{ kpi.label }}</span>
          <span class="kpi__spark">
            <Sparkline :data="kpi.spark" :color="kpi.color" :width="78" :height="26" />
          </span>
        </div>
        <p class="kpi__value num">
          {{ kpi.value }}<span v-if="kpi.unit" class="kpi__unit">{{ kpi.unit }}</span>
        </p>
        <p class="kpi__foot">
          <span class="delta" :class="kpi.delta >= 0 ? 'delta--up' : 'delta--down'">
            <AppIcon :name="kpi.delta >= 0 ? 'arrowUp' : 'arrowDown'" :size="10" :stroke="2" />
            {{ Math.abs(kpi.delta) }}%
          </span>
          <span class="kpi__note">{{ kpi.note }}</span>
        </p>
      </article>
    </section>

    <section class="dash-grid">
      <div class="panel trend-panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">销售趋势</h2>
            <p class="panel-sub">按订单金额统计，不含未付款与已退款</p>
          </div>
          <div class="segmented">
            <button
              v-for="item in ranges"
              :key="item.value"
              :class="{ 'is-active': range === item.value }"
              @click="range = item.value"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <div class="panel-body trend-body">
          <div class="trend-summary">
            <div>
              <p class="trend-summary__label">区间销售额</p>
              <p class="trend-summary__value num">{{ fmtMoney(rangeRevenue, 0) }}</p>
            </div>
            <div class="trend-summary__meta">
              <span>日均 {{ fmtShortMoney(rangeAverage) }}</span>
              <span class="trend-summary__sep">·</span>
              <span>{{ rangeOrders }} 笔订单</span>
            </div>
          </div>

          <AreaChart :data="series" :height="300" />
        </div>
      </div>

      <div class="panel category-panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">品类占比</h2>
            <p class="panel-sub">近 30 天 · 按销售额</p>
          </div>
        </div>
        <div class="panel-body category-body">
          <DonutChart
            :data="donutData"
            :size="172"
            :thickness="18"
            center-label="近 30 天"
            :center-value="fmtShortMoney(categoryTotal)"
          />
          <ul class="legend">
            <li v-for="item in donutData" :key="item.key" class="legend__row">
              <span class="legend__dot" :style="{ background: item.color }" />
              <span class="legend__name">{{ item.name }}</span>
              <span class="legend__pct num">{{ item.pct }}%</span>
              <span class="legend__value num">{{ fmtShortMoney(item.value) }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="panel analytics-panel">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">经营漏斗</h2>
          <p class="panel-sub">浏览 → 加购 → 下单 → 支付，定位转化流失</p>
        </div>
        <span class="analytics-note">优惠券带来成交 {{ fmtMoney(analytics.totalRevenue, 0) }}</span>
      </div>
      <div class="panel-body analytics-body">
        <div class="funnel">
          <div v-for="step in analytics.funnel" :key="step.key" class="funnel__row">
            <div class="funnel__label">
              <span>{{ step.label }}</span>
              <strong class="num">{{ fmtNumber(step.value) }}</strong>
            </div>
            <div class="funnel__track">
              <div class="funnel__bar" :style="{ width: `${Math.max(step.pct, 2)}%` }" />
            </div>
            <span class="funnel__pct num">{{ step.pct }}%</span>
          </div>
        </div>

        <div class="coupon-roi">
          <h3 class="coupon-roi__title">优惠券效果</h3>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>优惠券</th>
                  <th>领取</th>
                  <th>核销</th>
                  <th>优惠成本</th>
                  <th>带来成交</th>
                  <th>ROI</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="coupon in analytics.coupons" :key="coupon.id">
                  <td class="cell-strong">{{ coupon.title }}</td>
                  <td class="num">{{ coupon.claimed }}</td>
                  <td class="num">{{ coupon.used }}</td>
                  <td class="num">{{ fmtMoney(coupon.discount, 0) }}</td>
                  <td class="num cell-strong">{{ fmtMoney(coupon.revenue, 0) }}</td>
                  <td class="num">{{ coupon.roi ? coupon.roi.toFixed(1) : '—' }}</td>
                </tr>
                <tr v-if="!analytics.coupons.length">
                  <td colspan="6" class="muted analytics-empty">还没有优惠券核销数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <section class="dash-grid dash-grid--lower">
      <div class="panel orders-panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">最近订单</h2>
            <p class="panel-sub">按时间倒序，点击查看订单详情</p>
          </div>
          <button class="btn btn--text" @click="go('/orders')">
            查看全部
            <AppIcon name="arrowRight" :size="12" />
          </button>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>订单 / 客户</th>
                <th>商品</th>
                <th>金额</th>
                <th>状态</th>
                <th>下单时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in orders" :key="order.id" class="is-clickable" @click="openOrder(order)">
                <td>
                  <div class="table-meta">
                    <span class="cell-strong num">{{ order.no }}</span>
                    <span class="sub">{{ order.customer.name }} · {{ order.customer.phone }}</span>
                  </div>
                </td>
                <td>
                  <span class="ellipsis order-goods">
                    {{ order.items[0].name }}<template v-if="order.items.length > 1"> 等 {{ order.items.length }} 件</template>
                  </span>
                </td>
                <td class="cell-strong num">{{ fmtMoney(order.total, 0) }}</td>
                <td><StatusTag type="order" :value="order.status" /></td>
                <td class="num muted">{{ order.createTime.slice(5) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="side-col">
        <div class="panel todo-panel">
          <div class="panel-head">
            <h2 class="panel-title">待办事项</h2>
            <span class="panel-sub">{{ todos.reduce((sum, item) => sum + item.count, 0) }} 项待处理</span>
          </div>
          <div class="todo-grid">
            <button
              v-for="todo in todos"
              :key="todo.key"
              class="todo-card"
              @click="go(todo.to)"
            >
              <span class="todo-card__icon"><AppIcon :name="todo.icon" :size="15" /></span>
              <span class="todo-card__count num">{{ todo.count }}</span>
              <span class="todo-card__label">{{ todo.label }}</span>
              <AppIcon name="chevronRight" :size="12" class="todo-card__arrow" />
            </button>
          </div>
        </div>

        <div class="panel top-panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">热销商品</h2>
              <p class="panel-sub">累计销量 Top 5</p>
            </div>
            <button class="btn btn--text" @click="go('/goods')">全部</button>
          </div>
          <ul class="top-list">
            <li v-for="(good, index) in topGoods" :key="good.id" class="top-row">
              <span class="top-row__rank num">{{ String(index + 1).padStart(2, '0') }}</span>
              <img :src="good.cover" :alt="good.name" />
              <div class="top-row__info">
                <div class="top-row__head">
                  <span class="ellipsis">{{ good.name }}</span>
                  <span class="num muted">{{ fmtNumber(good.sold) }}</span>
                </div>
                <div class="progress">
                  <div class="progress__bar" :style="{ width: `${(good.sold / maxSold) * 100}%` }" />
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.kpi {
  padding: 17px 19px 15px;
  transition: border-color 0.18s, transform 0.18s;

  &:hover {
    border-color: var(--line-strong);
    transform: translateY(-1px);
  }
}

.kpi__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.kpi__label {
  font-size: 12px;
  color: var(--muted);
  letter-spacing: 0.03em;
}

.kpi__spark {
  opacity: 0.9;
  margin-top: -4px;
}

.kpi__value {
  font-family: var(--serif);
  font-size: 29px;
  line-height: 1.3;
  margin-top: 9px;
  letter-spacing: 0.01em;
}

.kpi__unit {
  font-family: var(--sans);
  font-size: 11px;
  color: var(--muted);
  margin-left: 4px;
  letter-spacing: 0;
}

.kpi__foot {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 7px;
}

.delta {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 19px;
  padding: 0 6px;
  border-radius: 5px;
  font-size: 10.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.delta--up {
  color: var(--green);
  background: var(--green-soft);
}

.delta--down {
  color: var(--clay);
  background: var(--clay-soft);
}

.kpi__note {
  font-size: 10.5px;
  color: var(--muted);
}

.dash-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(320px, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.trend-body {
  padding: 16px 20px 12px;
}

.trend-summary {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 0 4px 4px;
  flex-wrap: wrap;
}

.trend-summary__label {
  font-size: 11px;
  color: var(--muted);
}

.trend-summary__value {
  font-family: var(--serif);
  font-size: 28px;
  line-height: 1.35;
  margin-top: 2px;
}

.trend-summary__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--muted);
  padding-bottom: 5px;
}

.trend-summary__sep {
  opacity: 0.5;
}

.category-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 18px 22px 20px;
}

.legend {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.legend__row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.legend__dot {
  width: 7px;
  height: 7px;
  border-radius: 2px;
  flex-shrink: 0;
}

.legend__name {
  flex: 1;
  color: var(--ink-2);
}

.legend__pct {
  color: var(--ink);
  font-weight: 500;
  width: 44px;
  text-align: right;
}

.legend__value {
  color: var(--muted);
  width: 52px;
  text-align: right;
  font-size: 11px;
}

.dash-grid--lower {
  grid-template-columns: minmax(0, 1.9fr) minmax(320px, 1fr);
  align-items: start;
}

.orders-panel .table th:first-child,
.orders-panel .table td:first-child {
  padding-left: 22px;
}

.orders-panel .table th:last-child,
.orders-panel .table td:last-child {
  padding-right: 22px;
}

.orders-panel .table tbody tr.is-clickable {
  cursor: pointer;
}

.order-goods {
  display: inline-block;
  max-width: 190px;
  vertical-align: middle;
}

.side-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.todo-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  background: var(--line);
  border-radius: 0 0 var(--r-lg) var(--r-lg);
  overflow: hidden;
}

.todo-card {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  gap: 2px 9px;
  padding: 15px 16px;
  text-align: left;
  background: var(--card);
  transition: background 0.16s;

  &:hover {
    background: rgba(242, 236, 224, 0.5);
  }

  &:hover .todo-card__arrow {
    transform: translateX(2px);
    color: var(--green);
  }
}

.todo-card__icon {
  grid-row: span 2;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--green-soft);
  color: var(--green);
  align-self: center;
}

.todo-card__count {
  font-family: var(--serif);
  font-size: 20px;
  line-height: 1.15;
}

.todo-card__label {
  font-size: 10.5px;
  color: var(--muted);
}

.todo-card__arrow {
  position: absolute;
  right: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  transition: transform 0.16s, color 0.16s;
}

.top-list {
  padding: 6px 20px 14px;
}

.top-row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 0;

  & + .top-row {
    border-top: 1px solid var(--line);
  }

  img {
    width: 34px;
    height: 34px;
    border-radius: 7px;
    object-fit: cover;
    background: var(--surface-2);
  }
}

.top-row__rank {
  font-family: var(--serif);
  font-size: 11px;
  color: var(--muted);
  width: 14px;
}

.top-row__info {
  flex: 1;
  min-width: 0;
}

.top-row__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--ink-2);
  margin-bottom: 6px;
}

@media (max-width: 1280px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dash-grid,
  .dash-grid--lower {
    grid-template-columns: minmax(0, 1fr);
  }

  .category-body {
    flex-direction: row;
    align-items: center;
    gap: 28px;
  }

  .legend {
    flex: 1;
  }
}

@media (max-width: 760px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }

  .category-body {
    flex-direction: column;
  }
}

.analytics-panel {
  margin-bottom: 16px;
}

.analytics-note {
  font-size: 11.5px;
  color: var(--muted);
}

.analytics-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 28px;
}

.funnel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 4px;
}

.funnel__row {
  display: grid;
  grid-template-columns: 88px 1fr 44px;
  align-items: center;
  gap: 12px;
}

.funnel__label {
  display: flex;
  flex-direction: column;
  gap: 2px;

  span {
    font-size: 11px;
    color: var(--muted);
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 17px;
    color: var(--ink);
  }
}

.funnel__track {
  height: 10px;
  border-radius: 999px;
  background: rgba(31, 58, 46, 0.08);
  overflow: hidden;
}

.funnel__bar {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #1f3a2e, #3f6b56);
  transition: width 0.4s ease;
}

.funnel__pct {
  font-size: 11px;
  color: var(--muted);
  text-align: right;
}

.coupon-roi__title {
  margin-bottom: 10px;
  font-family: var(--serif);
  font-weight: 400;
  font-size: 15px;
  color: var(--ink);
}

.analytics-empty {
  padding: 22px 12px;
  text-align: center;
  font-size: 11.5px;
}

@media (max-width: 960px) {
  .analytics-body {
    grid-template-columns: 1fr;
  }
}
</style>
