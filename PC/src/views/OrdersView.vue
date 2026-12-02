<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppDrawer from '@/components/ui/AppDrawer.vue'
import AppModal from '@/components/ui/AppModal.vue'
import Pagination from '@/components/ui/Pagination.vue'
import StatusTag from '@/components/ui/StatusTag.vue'
import { downloadCsv, fmtMoney } from '@/utils/format'

const route = useRoute()
const mall = useMallStore()
const ui = useUiStore()

const status = ref('all')
const keyword = ref('')
const timing = ref('all')
const page = ref(1)
const pageSize = ref(8)

const tabs = computed(() => [
  { key: 'all', label: '全部订单', count: mall.orders.length },
  { key: 'unpaid', label: '待付款', count: mall.orders.filter((o) => o.status === 'unpaid').length },
  { key: 'unshipped', label: '待发货', count: mall.orders.filter((o) => o.status === 'unshipped').length },
  { key: 'shipped', label: '已发货', count: mall.orders.filter((o) => o.status === 'shipped').length },
  { key: 'unrated', label: '待评价', count: mall.orders.filter((o) => o.status === 'unrated').length },
  {
    key: 'refund',
    label: '退款 / 售后',
    count: mall.orders.filter((o) => ['refund', 'refunded'].includes(o.status)).length
  },
  { key: 'completed', label: '已完成', count: mall.orders.filter((o) => o.status === 'completed').length }
])

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const limitDate = (() => {
    if (timing.value === 'all') return ''
    const d = new Date()
    d.setDate(d.getDate() - Number(timing.value))
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })()

  return mall.orders
    .filter((order) => {
      if (status.value === 'refund') {
        if (!['refund', 'refunded'].includes(order.status)) return false
      } else if (status.value !== 'all' && order.status !== status.value) {
        return false
      }
      if (limitDate && order.createTime.slice(0, 10) < limitDate) return false
      if (
        kw &&
        !order.no.toLowerCase().includes(kw) &&
        !order.customer.name.toLowerCase().includes(kw) &&
        !order.customer.phone.includes(kw) &&
        !order.items.some((item) => item.name.toLowerCase().includes(kw))
      )
        return false
      return true
    })
    .sort((a, b) => b.createTime.localeCompare(a.createTime))
})

const pageItems = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
)

watch([status, keyword, timing], () => {
  page.value = 1
})

watch(
  () => route.query,
  (query) => {
    if (query.status) status.value = String(query.status)
    if (query.keyword) keyword.value = String(query.keyword)
  },
  { immediate: true }
)

/** 实付金额 = 订单金额 - 积分抵扣 */
const paidOf = (order) =>
  Math.max(Number(order?.total || 0) - Number(order?.pointsDiscount || 0), 0)

const summary = computed(() => ({
  total: filtered.value.length,
  amount: filtered.value
    .filter((order) => !['unpaid', 'refunded'].includes(order.status))
    .reduce((sum, order) => sum + paidOf(order), 0)
}))

/* ---------------- 详情抽屉 ---------------- */
const detailOpen = ref(false)
const selectedId = ref('')
const current = computed(() => mall.orders.find((order) => order.id === selectedId.value) || null)

const openDetail = (order) => {
  selectedId.value = order.id
  expressText.value = ''
  detailOpen.value = true
}

/* ---------------- 物流节点 ---------------- */
const expressText = ref('')
const appendingExpress = ref(false)

const submitExpress = async () => {
  if (!current.value) return
  const text = expressText.value.trim()
  if (!text) {
    ui.toast('请填写物流进展', 'error')
    return
  }
  appendingExpress.value = true
  try {
    await mall.appendExpressNode(current.value.id, text)
    expressText.value = ''
    ui.toast('物流节点已追加')
  } catch (error) {
    ui.toast(error.message || '追加失败', 'error')
  } finally {
    appendingExpress.value = false
  }
}

/* ---------------- 发货 ---------------- */
const shipOpen = ref(false)
const shipForm = reactive({ company: '', no: '', note: '' })
const shipError = ref('')

const openShip = (order) => {
  selectedId.value = order.id
  shipForm.company = mall.settings.shipping.defaultCompany || mall.settings.shipping.companies[0]
  shipForm.no = ''
  shipForm.note = ''
  shipError.value = ''
  shipOpen.value = true
}

const submitShip = async () => {
  if (!shipForm.company) {
    shipError.value = '请选择物流公司'
    return
  }
  const no = shipForm.no.trim()
  if (no.length < 8) {
    shipError.value = '请填写正确的运单号（至少 8 位）'
    return
  }
  await mall.shipOrder(selectedId.value, {
    company: shipForm.company,
    no,
    note: shipForm.note.trim()
  })
  shipOpen.value = false
  detailOpen.value = true
  ui.toast('订单已发货，买家将收到通知')
}

const approveRefund = async (order) => {
  const ok = await ui.confirm({
    title: '同意退款？',
    message: `将向「${order.customer.name}」退回 ${fmtMoney(paidOf(order), 2)}，款项原路返回。`,
    detail: order.refund?.reason
      ? `退款原因：${order.refund.reason}`
      : order.refundReason
        ? `退款原因：${order.refundReason}`
        : '',
    confirmText: '同意退款',
    danger: true
  })
  if (!ok) return
  await mall.approveRefund(order.id)
  ui.toast('已同意退款')
}

const rejectRefund = async (order) => {
  const ok = await ui.confirm({
    title: '驳回退款申请？',
    message: '买家会收到驳回通知，可与客服进一步沟通。',
    confirmText: '确认驳回'
  })
  if (!ok) return
  await mall.rejectRefund(order.id)
  ui.toast('已驳回退款申请')
}

const exportOrders = () => {
  const rows = filtered.value.map((order) => [
    order.no,
    order.customer.name,
    order.customer.phone,
    order.items.map((item) => `${item.name}（${item.spec}）×${item.qty}`).join(' / '),
    order.goodsAmount,
    order.discount,
    order.freight,
    order.total,
    order.status,
    order.payMethod,
    order.createTime
  ])
  downloadCsv(
    '拾野-订单列表.csv',
    ['订单号', '买家', '手机号', '商品', '商品金额', '优惠', '运费', '实付', '状态', '支付方式', '下单时间'],
    rows
  )
  ui.toast('订单列表已导出')
}

const statusLabel = (value) =>
  ({
    unpaid: '待付款',
    unshipped: '待发货',
    shipped: '已发货',
    unrated: '待评价',
    completed: '已完成',
    refund: '退款中',
    refunded: '已退款',
    cancelled: '已取消'
  })[value] || value

const refundStatusLabel = (value) =>
  ({ pending: '审核中', approved: '已退款', rejected: '已驳回' })[value] || '处理中'
</script>

<template>
  <div class="page orders-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">ORDERS · 交易管理</p>
        <h1 class="page-title">订单管理</h1>
        <p class="page-sub">
          当前筛选 {{ summary.total }} 笔订单 · 成交金额 {{ fmtMoney(summary.amount, 0) }}
        </p>
      </div>
      <div class="page-actions">
        <button class="btn btn--ghost" @click="exportOrders">
          <AppIcon name="download" :size="14" />
          导出订单
        </button>
      </div>
    </header>

    <section class="panel">
      <div class="orders-tabs">
        <div class="tabs">
          <button
            v-for="item in tabs"
            :key="item.key"
            class="tab"
            :class="{ 'is-active': status === item.key }"
            @click="status = item.key"
          >
            {{ item.label }}
            <span class="tab-count">{{ item.count }}</span>
          </button>
        </div>
      </div>

      <div class="orders-filter">
        <div class="toolbar">
          <div class="search-box">
            <AppIcon name="search" :size="14" />
            <input v-model="keyword" class="input" placeholder="搜索订单号 / 买家 / 商品" />
          </div>
          <AppSelect v-model="timing" class="select">
            <option value="all">全部时间</option>
            <option value="7">近 7 天</option>
            <option value="30">近 30 天</option>
          </AppSelect>
          <span class="toolbar__spacer" />
          <span class="filter-hint">
            <AppIcon name="truck" :size="13" />
            {{ mall.pendingShip }} 笔待发货
          </span>
        </div>
      </div>

      <div class="table-wrap">
        <table class="table orders-table">
          <thead>
            <tr>
              <th>订单号 / 下单时间</th>
              <th>买家</th>
              <th>商品</th>
              <th>实付金额</th>
              <th>支付方式</th>
              <th>状态</th>
              <th class="col-action">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in pageItems" :key="order.id" class="is-clickable" @click="openDetail(order)">
              <td>
                <div class="table-meta">
                  <span class="cell-strong num">{{ order.no }}</span>
                  <span class="sub num">{{ order.createTime }}</span>
                </div>
              </td>
              <td>
                <div class="table-meta">
                  <span class="cell-strong">{{ order.customer.name }}</span>
                  <span class="sub num">{{ order.customer.phone }}</span>
                </div>
              </td>
              <td>
                <div class="order-goods">
                  <img :src="order.items[0].cover" :alt="order.items[0].name" />
                  <div>
                    <p class="ellipsis">{{ order.items[0].name }}</p>
                    <span class="sub">
                      共 {{ order.items.reduce((sum, item) => sum + item.qty, 0) }} 件
                      <template v-if="order.items.length > 1"> · {{ order.items.length }} 种</template>
                    </span>
                  </div>
                </div>
              </td>
              <td>
                <span class="cell-strong num">{{ fmtMoney(paidOf(order), 2) }}</span>
              </td>
              <td class="muted">{{ order.payMethod }}</td>
              <td><StatusTag type="order" :value="order.status" /></td>
              <td class="col-action" @click.stop>
                <div class="cell-actions">
                  <button class="act" @click="openDetail(order)">详情</button>
                  <button v-if="order.status === 'unshipped'" class="act act--strong" @click="openShip(order)">
                    发货
                  </button>
                  <button v-if="order.status === 'refund'" class="act act--danger" @click="openDetail(order)">
                    处理退款
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="!pageItems.length" class="empty">
          <span class="empty__mark"><AppIcon name="order" :size="18" /></span>
          当前筛选条件下没有订单
        </div>
      </div>

      <div class="panel-foot">
        <span>仅显示当前筛选范围内的订单</span>
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="filtered.length"
          :sizes="[8, 12, 20]"
        />
      </div>
    </section>

    <!-- 订单详情 -->
    <AppDrawer
      v-model="detailOpen"
      title="订单详情"
      :subtitle="current ? `${current.no} · ${statusLabel(current.status)}` : ''"
      eyebrow="ORDER · 交易详情"
      :width="600"
    >
      <div v-if="current" class="order-detail">
        <div class="detail-status">
          <div>
            <StatusTag type="order" :value="current.status" />
            <h3 class="detail-status__title">{{ statusLabel(current.status) }}</h3>
            <p class="detail-status__desc">
              {{
                {
                  unpaid: '买家尚未完成支付，超时将自动关闭',
                  unshipped: '买家已付款，请尽快安排发货',
                  shipped: '包裹运输中，等待买家确认收货',
                  unrated: '已确认收货，等待买家评价',
                  completed: '订单已完成',
                  refund: '买家发起退款，请及时处理',
                  refunded: '退款已完成，款项原路返回'
                }[current.status]
              }}
            </p>
          </div>
          <div class="detail-status__amount">
            <span>实付金额</span>
            <strong class="num">{{ fmtMoney(paidOf(current), 2) }}</strong>
          </div>
        </div>

        <section class="detail-section">
          <h4 class="detail-section__title">收货信息</h4>
          <div class="receiver">
            <span class="avatar-letter">{{ current.customer.name.slice(0, 1) }}</span>
            <div class="receiver__info">
              <p>
                <strong>{{ current.address.receiver }}</strong>
                <span class="num">{{ current.address.phone }}</span>
                <span class="tag tag--outline">{{ current.customer.level }}</span>
              </p>
              <p class="receiver__address">{{ current.address.region }} · {{ current.address.detail }}</p>
            </div>
          </div>
          <p v-if="current.remark" class="receiver__remark">
            <AppIcon name="info" :size="13" />
            买家备注：{{ current.remark }}
          </p>
        </section>

        <section class="detail-section">
          <div class="detail-section__head">
            <h4 class="detail-section__title">商品清单</h4>
            <span class="muted">{{ current.items.length }} 种商品</span>
          </div>
          <ul class="detail-items">
            <li v-for="item in current.items" :key="`${item.goodsId}-${item.spec}`" class="detail-item">
              <img :src="item.cover" :alt="item.name" />
              <div class="detail-item__info">
                <p>{{ item.name }}</p>
                <span>{{ item.spec }}</span>
              </div>
              <div class="detail-item__price">
                <span class="num">{{ fmtMoney(item.price, 2) }}</span>
                <span class="muted">× {{ item.qty }}</span>
              </div>
            </li>
          </ul>

          <dl class="amount-list">
            <div><dt>商品金额</dt><dd class="num">{{ fmtMoney(current.goodsAmount, 2) }}</dd></div>
            <div v-if="current.discount"><dt>优惠减免</dt><dd class="num amount--discount">-{{ fmtMoney(current.discount, 2) }}</dd></div>
            <div v-if="current.pointsDiscount"><dt>积分抵扣</dt><dd class="num amount--discount">-{{ fmtMoney(current.pointsDiscount, 2) }}</dd></div>
            <div><dt>运费</dt><dd class="num">{{ current.freight ? fmtMoney(current.freight, 2) : '包邮' }}</dd></div>
            <div class="amount-list__total">
              <dt>实付金额</dt>
              <dd class="num">{{ fmtMoney(paidOf(current), 2) }}</dd>
            </div>
          </dl>
        </section>

        <section v-if="current.express" class="detail-section">
          <h4 class="detail-section__title">物流信息</h4>
          <div class="express-card">
            <span class="express-card__icon"><AppIcon name="truck" :size="16" /></span>
            <div>
              <p>{{ current.express.company }} · <span class="num">{{ current.express.no }}</span></p>
              <span>发货时间 {{ current.express.time }}</span>
              <span v-if="current.express.note"> · {{ current.express.note }}</span>
            </div>
          </div>
          <ul v-if="current.express.nodes && current.express.nodes.length" class="express-nodes">
            <li v-for="(node, index) in current.express.nodes" :key="index">
              <span class="express-nodes__dot" :class="{ 'is-latest': index === 0 }" />
              <div>
                <p>{{ node.text }}</p>
                <span class="num">{{ node.time }}</span>
              </div>
            </li>
          </ul>
          <div class="express-append">
            <input
              v-model="expressText"
              class="input"
              placeholder="追加物流进展，如：快件已到达杭州转运中心"
              @keyup.enter="submitExpress"
            />
            <button
              class="btn btn--soft btn--sm"
              :disabled="appendingExpress"
              @click="submitExpress"
            >
              追加节点
            </button>
          </div>
        </section>

        <section v-if="current.refund" class="detail-section">
          <h4 class="detail-section__title">退款申请</h4>
          <dl class="refund-detail">
            <div><dt>状态</dt><dd>{{ refundStatusLabel(current.refund.status) }}</dd></div>
            <div><dt>原因</dt><dd>{{ current.refund.reason || '—' }}</dd></div>
            <div v-if="current.refund.description"><dt>说明</dt><dd>{{ current.refund.description }}</dd></div>
            <div><dt>申请时间</dt><dd class="num">{{ current.refund.createTime }}</dd></div>
            <div v-if="current.refund.handleTime"><dt>处理时间</dt><dd class="num">{{ current.refund.handleTime }}</dd></div>
          </dl>
        </section>

        <section v-else-if="current.refundReason" class="detail-section">
          <h4 class="detail-section__title">退款申请</h4>
          <p class="refund-reason">{{ current.refundReason }}</p>
        </section>

        <section class="detail-section">
          <h4 class="detail-section__title">订单进度</h4>
          <ul class="timeline">
            <li v-for="(step, index) in current.timeline" :key="index" class="timeline__row">
              <span class="timeline__dot" />
              <div>
                <p>{{ step.label }}</p>
                <span class="num">{{ step.time }}</span>
              </div>
            </li>
          </ul>
        </section>

        <section class="detail-section detail-meta">
          <div><span>订单编号</span><p class="num">{{ current.no }}</p></div>
          <div><span>下单时间</span><p class="num">{{ current.createTime }}</p></div>
          <div><span>支付方式</span><p>{{ current.payMethod }}</p></div>
          <div><span>订单来源</span><p>{{ current.channel }}</p></div>
        </section>
      </div>

      <template #footer>
        <template v-if="current">
          <button class="btn btn--ghost" @click="detailOpen = false">关闭</button>
          <template v-if="current.status === 'unshipped'">
            <button class="btn btn--primary" @click="openShip(current)">
              <AppIcon name="truck" :size="14" />
              立即发货
            </button>
          </template>
          <template v-else-if="current.status === 'refund'">
            <button class="btn btn--ghost" @click="rejectRefund(current)">驳回申请</button>
            <button class="btn btn--clay" @click="approveRefund(current)">同意退款</button>
          </template>
        </template>
      </template>
    </AppDrawer>

    <!-- 发货弹窗 -->
    <AppModal v-model="shipOpen" title="订单发货" eyebrow="SHIP · 填写物流" :subtitle="current ? `${current.no} · ${current.customer.name}` : ''">
      <form class="ship-form" @submit.prevent="submitShip">
        <label class="field">
          <span class="field__label">物流公司</span>
          <AppSelect v-model="shipForm.company" class="select">
            <option v-for="company in mall.settings.shipping.companies" :key="company" :value="company">
              {{ company }}
            </option>
          </AppSelect>
        </label>
        <label class="field">
          <span class="field__label">运单号</span>
          <input v-model="shipForm.no" class="input" placeholder="请输入或粘贴物流运单号" />
        </label>
        <label class="field">
          <span class="field__label">发货备注</span>
          <input v-model="shipForm.note" class="input" placeholder="选填，会展示在买家物流进度中" />
        </label>
        <p v-if="shipError" class="ship-error">{{ shipError }}</p>
        <p class="field__hint">发货后买家会收到小程序服务通知，可在订单详情中查看物流。</p>
      </form>
      <template #footer>
        <button class="btn btn--ghost" @click="shipOpen = false">取消</button>
        <button class="btn btn--primary" @click="submitShip">确认发货</button>
      </template>
    </AppModal>
  </div>
</template>

<style scoped lang="scss">
.orders-tabs {
  padding: 0 22px;
  overflow-x: auto;
}

.orders-filter {
  padding: 13px 22px;
  border-bottom: 1px solid var(--line);
  background: rgba(242, 236, 224, 0.22);
}

.orders-filter .toolbar .search-box {
  width: 256px;
}

.filter-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: var(--muted);
}

.orders-table {
  th:first-child,
  td:first-child {
    padding-left: 22px;
  }

  th:last-child,
  td:last-child {
    padding-right: 22px;
  }

  tbody tr.is-clickable {
    cursor: pointer;
  }
}

.order-goods {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 180px;
  max-width: 250px;

  img {
    width: 36px;
    height: 36px;
    border-radius: 7px;
    object-fit: cover;
    background: var(--surface-2);
    flex-shrink: 0;
  }

  p {
    font-size: 12.5px;
    color: var(--ink);
    line-height: 1.4;
  }

  .sub {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.col-action {
  text-align: right;
}

.act {
  font-size: 12px;
  color: var(--ink-2);

  &:hover {
    color: var(--green);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

.act--strong {
  color: var(--green);
  font-weight: 500;
}

.act--danger {
  color: var(--clay);
}

/* 详情 */
.order-detail {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-status {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding: 18px;
  border-radius: 12px;
  background: linear-gradient(120deg, rgba(31, 58, 46, 0.06), rgba(199, 164, 105, 0.08));
  border: 1px solid var(--line);
}

.detail-status__title {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 20px;
  margin-top: 8px;
}

.detail-status__desc {
  font-size: 11.5px;
  color: var(--muted);
  margin-top: 3px;
}

.detail-status__amount {
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 3px;

  span {
    font-size: 10.5px;
    color: var(--muted);
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 22px;
  }
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-section + .detail-section {
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.detail-section__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-section__title {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 14.5px;
  color: var(--ink);
}

.receiver {
  display: flex;
  gap: 11px;
  align-items: flex-start;

  .avatar-letter {
    width: 34px;
    height: 34px;
    font-size: 14px;
  }
}

.receiver__info p {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--ink-2);

  strong {
    font-weight: 500;
    color: var(--ink);
  }
}

.receiver__address {
  margin-top: 4px;
  font-size: 12px;
  color: var(--muted);
  line-height: 1.6;
}

.receiver__remark {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 9px 11px;
  border-radius: 7px;
  background: var(--gold-soft);
  color: #8a6a2f;
  font-size: 11.5px;
  line-height: 1.6;
}

.detail-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 11px;

  img {
    width: 48px;
    height: 48px;
    border-radius: 8px;
    object-fit: cover;
    background: var(--surface-2);
  }
}

.detail-item__info {
  flex: 1;
  min-width: 0;

  p {
    font-size: 12.5px;
    color: var(--ink);
  }

  span {
    font-size: 11px;
    color: var(--muted);
  }
}

.detail-item__price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  font-size: 12px;

  .muted {
    font-size: 10.5px;
  }
}

.amount-list {
  margin-top: 4px;
  padding: 13px 14px;
  border-radius: 9px;
  background: rgba(242, 236, 224, 0.45);

  div {
    display: flex;
    justify-content: space-between;
    font-size: 11.5px;
    color: var(--muted);
    padding: 3px 0;
  }

  dd {
    margin: 0;
    color: var(--ink-2);
  }

  .amount--discount {
    color: var(--clay);
  }

  .amount-list__total {
    margin-top: 6px;
    padding-top: 9px;
    border-top: 1px solid var(--line);
    font-size: 13px;
    color: var(--ink);

    dd {
      font-family: var(--serif);
      font-size: 17px;
      color: var(--ink);
    }
  }
}

.express-card {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--card);

  p {
    font-size: 12.5px;
    color: var(--ink);
  }

  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.express-card__icon {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--green-soft);
  color: var(--green);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.refund-reason {
  padding: 11px 13px;
  border-radius: 8px;
  background: var(--clay-soft);
  color: var(--clay);
  font-size: 12px;
}

.refund-detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--card);

  div {
    display: flex;
    gap: 16px;
    justify-content: space-between;
    font-size: 12px;
  }
  dt {
    color: var(--muted);
    flex-shrink: 0;
  }
  dd {
    color: var(--ink);
    text-align: right;
    line-height: 1.55;
    word-break: break-all;
  }
}

.express-nodes {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
  padding-left: 4px;

  li {
    display: flex;
    gap: 10px;
    align-items: flex-start;
  }
  p {
    font-size: 12px;
    color: var(--ink-2);
  }
  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.express-nodes__dot {
  width: 7px;
  height: 7px;
  margin-top: 5px;
  border-radius: 50%;
  background: var(--line-strong, rgba(29, 34, 28, 0.2));
  flex-shrink: 0;

  &.is-latest {
    background: var(--green);
  }
}

.express-append {
  display: flex;
  gap: 8px;
  margin-top: 12px;

  .input {
    flex: 1;
  }

  .btn {
    flex-shrink: 0;
  }
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-left: 5px;
}

.timeline__row {
  position: relative;
  display: flex;
  gap: 13px;
  padding-left: 10px;

  &::before {
    content: '';
    position: absolute;
    left: 3.5px;
    top: 12px;
    bottom: -16px;
    width: 1px;
    background: var(--line);
  }

  &:last-child::before {
    display: none;
  }

  p {
    font-size: 12px;
    color: var(--ink);
    line-height: 1.5;
  }

  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.timeline__dot {
  position: absolute;
  left: 0;
  top: 5px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 2px solid var(--green);
  background: var(--card);
}

.detail-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 20px;
  padding: 16px;
  border-radius: 9px;
  background: rgba(242, 236, 224, 0.35);

  span {
    font-size: 10.5px;
    color: var(--muted);
  }

  p {
    font-size: 12px;
    color: var(--ink-2);
    margin-top: 2px;
  }
}

.ship-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 6px;
}

.ship-error {
  padding: 8px 11px;
  border-radius: 6px;
  background: var(--clay-soft);
  color: var(--clay);
  font-size: 11.5px;
}

@media (max-width: 860px) {
  .orders-filter .toolbar .search-box {
    width: 100%;
  }
}
</style>
