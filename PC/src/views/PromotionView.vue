<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useUiStore } from '@/stores/ui'
import { adminApi } from '@/api'
import AppIcon from '@/components/ui/AppIcon.vue'
import AreaChart from '@/components/charts/AreaChart.vue'
import { downloadCsv, fmtMoney } from '@/utils/format'

const ui = useUiStore()
const range = ref(30)
const loading = ref(false)

const overview = reactive({
  partners: 0,
  team: 0,
  monthCommission: 0,
  totalCommission: 0,
  pending: 0
})

const partners = ref([])
const records = ref([])
const sourceTrend = ref([])

const load = async () => {
  loading.value = true
  try {
    const data = await adminApi.promotion()
    Object.assign(overview, data.overview || {})
    partners.value = data.partners || []
    records.value = data.records || []
    sourceTrend.value = data.trend || []
  } finally {
    loading.value = false
  }
}

const trend = computed(() => {
  const map = new Map(sourceTrend.value.map((item) => [item.date, item.amount]))
  const list = []
  for (let i = range.value - 1; i >= 0; i -= 1) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    list.push({
      date,
      label: `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`,
      revenue: map.get(date) || 0
    })
  }
  return list
})

const trendTotal = computed(() => trend.value.reduce((sum, item) => sum + item.revenue, 0))
const maxMonth = computed(() => Math.max(...partners.value.map((item) => item.month), 1))
const pendingTotal = computed(() => overview.pending)

const statusText = (status) =>
  ({ pending: '待结算', settled: '已结算', invalid: '已撤回' })[status] || '已结算'
const statusClass = (status) => (status === 'pending' ? 'tag--gold' : 'tag--muted')

const settle = async () => {
  if (!overview.pending) {
    ui.toast('当前没有待结算的佣金', 'info')
    return
  }
  const pendingPartners = partners.value.filter((item) => item.pending > 0)
  const ok = await ui.confirm({
    title: '结算待发放佣金？',
    message: `将向 ${pendingPartners.length} 位合伙人发放佣金 ${fmtMoney(overview.pending, 2)}。`,
    detail: '结算后佣金将转入合伙人钱包余额，并在钱包流水中生成记录。',
    confirmText: '确认结算'
  })
  if (!ok) return
  const result = await adminApi.settlePromotion()
  await load()
  ui.toast(
    result.users
      ? `已结算 ${fmtMoney(result.amount, 2)}，共 ${result.users} 位合伙人`
      : '当前没有待结算的佣金'
  )
}

const exportRecords = () => {
  downloadCsv(
    '拾野-推广佣金明细.csv',
    ['记录编号', '合伙人', '推广动作', '时间', '佣金', '状态'],
    records.value.map((item) => [
      item.id,
      item.partner,
      item.action,
      item.date,
      item.amount,
      statusText(item.status)
    ])
  )
  ui.toast('佣金明细已导出')
}

const goPartners = () => {
  ui.toast(`当前共有 ${overview.partners} 位推广合伙人`, 'info')
}

onMounted(load)
</script>

<template>
  <div class="page promotion-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">PARTNERSHIP · 推广分销</p>
        <h1 class="page-title">推广分销</h1>
        <p class="page-sub">山野合伙人计划 · 邀请好友一起拾野，佣金自动结算至钱包</p>
      </div>
      <div class="page-actions">
        <button class="btn btn--ghost" @click="exportRecords">
          <AppIcon name="download" :size="14" />
          导出明细
        </button>
        <button class="btn btn--primary" @click="settle">
          <AppIcon name="wallet" :size="14" />
          结算佣金
        </button>
      </div>
    </header>

    <section class="partner-hero">
      <div class="partner-hero__shade" />
      <div class="partner-hero__top">
        <div>
          <p class="partner-hero__eyebrow">SHIYE PARTNER · 山野合伙人</p>
          <h2>邀请好友，一起拾野</h2>
          <p class="partner-hero__desc">
            好友通过邀请链接完成首单后，佣金自动计入钱包；团队订单享二级返佣。
          </p>
        </div>
        <div class="invite-box">
          <span>待结算佣金</span>
          <strong class="num">{{ fmtMoney(overview.pending, 2) }}</strong>
          <button class="invite-box__copy" @click="settle">
            <AppIcon name="wallet" :size="12" />
            立即结算
          </button>
        </div>
      </div>

      <div class="partner-hero__stats">
        <div><span>团队成员</span><strong class="num">{{ overview.team }}</strong><small>人</small></div>
        <div><span>本月佣金</span><strong class="num">{{ fmtMoney(overview.monthCommission, 2) }}</strong></div>
        <div><span>累计佣金</span><strong class="num">{{ fmtMoney(overview.totalCommission, 2) }}</strong></div>
        <div><span>待结算</span><strong class="num">{{ fmtMoney(overview.pending, 2) }}</strong></div>
      </div>
    </section>

    <section class="promo-grid">
      <div class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">佣金趋势</h2>
            <p class="panel-sub">近 {{ range }} 天 · 累计 {{ fmtMoney(trendTotal, 0) }}</p>
          </div>
          <div class="segmented">
            <button :class="{ 'is-active': range === 7 }" @click="range = 7">7 天</button>
            <button :class="{ 'is-active': range === 14 }" @click="range = 14">14 天</button>
            <button :class="{ 'is-active': range === 30 }" @click="range = 30">30 天</button>
          </div>
        </div>
        <div class="panel-body promo-chart">
          <AreaChart :data="trend" :height="220" color="#b65c3f" :formatter="(v) => fmtMoney(v, 2)" />
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">推广榜</h2>
            <p class="panel-sub">本月贡献佣金</p>
          </div>
          <button class="btn btn--text" @click="goPartners">全部</button>
        </div>
        <ul class="rank-list">
          <li v-for="(partner, index) in partners" :key="partner.id" class="rank-row">
            <span class="rank-row__no num" :class="{ 'is-top': index < 3 }">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="avatar-letter">{{ partner.name.slice(0, 1) }}</span>
            <div class="rank-row__info">
              <div class="rank-row__head">
                <span>{{ partner.name }}</span>
                <strong class="num">{{ fmtMoney(partner.month, 2) }}</strong>
              </div>
              <div class="rank-row__meta">
                <span>{{ partner.level }} · 团队 {{ partner.team }} 人</span>
                <span class="num">累计 {{ fmtMoney(partner.total, 0) }}</span>
              </div>
              <div class="progress rank-row__bar">
                <div class="progress__bar" :style="{ width: `${(partner.month / maxMonth) * 100}%` }" />
              </div>
            </div>
          </li>
        </ul>
        <p v-if="!partners.length" class="promo-empty">
          {{ loading ? '正在加载推广数据…' : '暂无推广合伙人，会员开通推广后会自动出现在这里' }}
        </p>
      </div>
    </section>

    <section class="promo-grid promo-grid--lower">
      <div class="panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">佣金记录</h2>
            <p class="panel-sub">待结算 {{ fmtMoney(pendingTotal, 2) }}</p>
          </div>
          <button class="btn--text" @click="exportRecords">导出</button>
        </div>
        <div class="table-wrap">
          <table class="table promo-table">
            <thead>
              <tr>
                <th>合伙人</th>
                <th>推广动作</th>
                <th>佣金</th>
                <th>时间</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="record in records" :key="record.id">
                <td class="cell-strong">{{ record.partner }}</td>
                <td>{{ record.action }}</td>
                <td class="cell-strong num">{{ fmtMoney(record.amount, 2) }}</td>
                <td class="muted num">{{ record.date }}</td>
                <td>
                  <span class="tag" :class="statusClass(record.status)">
                    <span class="dot" />
                    {{ statusText(record.status) }}
                  </span>
                </td>
              </tr>
              <tr v-if="!records.length">
                <td colspan="5" class="muted promo-empty-cell">
                  {{ loading ? '正在加载佣金记录…' : '暂无佣金记录' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel rules-panel">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">分销规则</h2>
            <p class="panel-sub">当前生效版本 · 2026 秋日季</p>
          </div>
        </div>
        <div class="panel-body">
          <div class="rule-rates">
            <div>
              <span>一级返佣</span>
              <strong class="num">8<small>%</small></strong>
              <p>好友首单与复购</p>
            </div>
            <div>
              <span>二级返佣</span>
              <strong class="num">3<small>%</small></strong>
              <p>团队成员订单</p>
            </div>
            <div>
              <span>结算周期</span>
              <strong class="num">T+7</strong>
              <p>确认收货后结算</p>
            </div>
          </div>

          <ul class="rule-steps">
            <li>
              <span class="rule-steps__no num">01</span>
              <div><strong>分享邀请链接或海报</strong><span>在推广中心生成专属口令与海报</span></div>
            </li>
            <li>
              <span class="rule-steps__no num">02</span>
              <div><strong>好友完成首单</strong><span>通过邀请链接进入小程序并下单</span></div>
            </li>
            <li>
              <span class="rule-steps__no num">03</span>
              <div><strong>佣金自动结算</strong><span>确认收货 7 天后转入钱包余额</span></div>
            </li>
          </ul>

          <p class="rules-note">
            <AppIcon name="info" :size="13" />
            佣金按商品实付金额计算，退款订单将自动扣回对应佣金。
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.partner-hero {
  position: relative;
  overflow: hidden;
  border-radius: var(--r-lg);
  padding: 26px 28px 22px;
  color: var(--on-green);
  background:
    radial-gradient(600px 300px at 90% 0%, rgba(199, 164, 105, 0.28), transparent 62%),
    linear-gradient(115deg, #1f3a2e, #274738 55%, #1b3329);
  box-shadow: var(--shadow-md);
  margin-bottom: 16px;
}

.partner-hero__shade {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(247, 242, 232, 0.06) 1px, transparent 1px);
  background-size: 18px 18px;
  opacity: 0.5;
  pointer-events: none;
}

.partner-hero__top {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 30px;
  flex-wrap: wrap;

  h2 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 26px;
    margin-top: 7px;
  }
}

.partner-hero__eyebrow {
  font-size: 9.5px;
  letter-spacing: 0.22em;
  color: rgba(247, 242, 232, 0.5);
}

.partner-hero__desc {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.8;
  color: rgba(247, 242, 232, 0.58);
  max-width: 520px;
}

.invite-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px 9px 14px;
  border-radius: 10px;
  border: 1px solid rgba(247, 242, 232, 0.16);
  background: rgba(247, 242, 232, 0.06);
  backdrop-filter: blur(6px);

  span {
    font-size: 10px;
    letter-spacing: 0.08em;
    color: rgba(247, 242, 232, 0.5);
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 17px;
    letter-spacing: 0.12em;
    color: #eadfc9;
  }
}

.invite-box__copy {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 27px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 10.5px;
  color: #1f3a2e;
  background: #eadfc9;
  transition: background 0.16s;

  &:hover {
    background: #f4e9d4;
  }
}

.partner-hero__stats {
  position: relative;
  display: flex;
  gap: 44px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid rgba(247, 242, 232, 0.12);
  flex-wrap: wrap;

  div {
    display: flex;
    align-items: baseline;
    gap: 5px;
    flex-wrap: wrap;
  }

  span {
    width: 100%;
    font-size: 10px;
    letter-spacing: 0.1em;
    color: rgba(247, 242, 232, 0.42);
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 22px;
    color: #f7f2e8;
  }

  small {
    font-size: 10px;
    color: rgba(247, 242, 232, 0.42);
  }
}

.promo-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(320px, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.promo-grid--lower {
  margin-bottom: 0;
  align-items: start;
}

.promo-chart {
  padding: 10px 16px 14px;
}

.rank-list {
  padding: 8px 20px 14px;
}

.rank-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 0;

  & + .rank-row {
    border-top: 1px solid var(--line);
  }
}

.rank-row__no {
  width: 16px;
  font-family: var(--serif);
  font-size: 12px;
  color: var(--muted);
  padding-top: 7px;

  &.is-top {
    color: var(--clay);
  }
}

.rank-row .avatar-letter {
  width: 28px;
  height: 28px;
  font-size: 12px;
  margin-top: 2px;
}

.rank-row__info {
  flex: 1;
  min-width: 0;
}

.rank-row__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12.5px;
  color: var(--ink);

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 13px;
  }
}

.rank-row__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10px;
  color: var(--muted);
  margin-top: 2px;
}

.rank-row__bar {
  height: 3px;
  margin-top: 6px;
}

.promo-table {
  th:first-child,
  td:first-child {
    padding-left: 22px;
  }

  th:last-child,
  td:last-child {
    padding-right: 22px;
  }
}

.rules-panel .panel-body {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding-top: 16px;
}

.rule-rates {
  display: flex;
  gap: 1px;
  background: var(--line);
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;

  div {
    flex: 1;
    background: var(--card);
    padding: 12px 12px 11px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  span {
    font-size: 10px;
    color: var(--muted);
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 22px;
    color: var(--green);

    small {
      font-size: 11px;
      margin-left: 1px;
    }
  }

  p {
    font-size: 9.5px;
    color: var(--muted);
  }
}

.rule-steps {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.rule-steps li {
  display: flex;
  gap: 11px;
}

.rule-steps__no {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--gold);
  padding-top: 1px;
}

.rule-steps li div {
  display: flex;
  flex-direction: column;
  gap: 1px;

  strong {
    font-size: 12px;
    font-weight: 500;
    color: var(--ink);
  }

  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.rules-note {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 9px 11px;
  border-radius: 7px;
  background: var(--surface-2);
  font-size: 10.5px;
  color: var(--muted);
  line-height: 1.6;
}

@media (max-width: 1280px) {
  .promo-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 860px) {
  .partner-hero__stats {
    gap: 22px;
  }

  .invite-box {
    width: 100%;
    justify-content: space-between;
  }
}

.promo-empty {
  padding: 22px;
  text-align: center;
  font-size: 11.5px;
  color: var(--muted);
}

.promo-empty-cell {
  padding: 26px 12px;
  text-align: center;
  font-size: 11.5px;
}
</style>
