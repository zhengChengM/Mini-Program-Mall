<script setup>
import { computed, ref } from 'vue'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import { adminApi } from '@/api'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppDrawer from '@/components/ui/AppDrawer.vue'
import StatusTag from '@/components/ui/StatusTag.vue'
import { fmtDate, fmtNumber } from '@/utils/format'

const mall = useMallStore()
const ui = useUiStore()

const tab = ref('all')
const keyword = ref('')
const modalOpen = ref(false)
const draft = ref(null)
const formError = ref('')

const tabs = computed(() => [
  { key: 'all', label: '全部', count: mall.coupons.length },
  { key: 'active', label: '进行中', count: mall.coupons.filter((item) => item.status === 'active').length },
  { key: 'paused', label: '已暂停', count: mall.coupons.filter((item) => item.status === 'paused').length },
  { key: 'expired', label: '已过期', count: mall.coupons.filter((item) => item.status === 'expired').length }
])

const filtered = computed(() => {
  const kw = keyword.value.trim()
  return mall.coupons.filter((item) => {
    if (tab.value !== 'all' && item.status !== tab.value) return false
    if (kw && !item.title.includes(kw) && !item.tag.includes(kw)) return false
    return true
  })
})

const stats = computed(() => {
  const issued = mall.coupons.reduce((sum, item) => sum + item.issued, 0)
  const used = mall.coupons.reduce((sum, item) => sum + item.used, 0)
  return {
    active: mall.coupons.filter((item) => item.status === 'active').length,
    issued,
    used,
    rate: issued ? Number(((used / issued) * 100).toFixed(1)) : 0
  }
})

const openCreate = () => {
  const today = fmtDate(new Date())
  const end = new Date()
  end.setDate(end.getDate() + 30)
  draft.value = {
    id: '',
    title: '',
    amount: 20,
    min: 199,
    scope: '全场通用',
    tag: '',
    startAt: today,
    endAt: fmtDate(end),
    quota: 0,
    limitPerUser: 1,
    status: 'active'
  }
  formError.value = ''
  modalOpen.value = true
}

const openEdit = (coupon) => {
  draft.value = JSON.parse(JSON.stringify(coupon))
  formError.value = ''
  modalOpen.value = true
}

const save = () => {
  const d = draft.value
  if (!d) return
  if (!d.title.trim()) {
    formError.value = '请填写优惠券名称'
    return
  }
  if (!(Number(d.amount) > 0)) {
    formError.value = '优惠金额需大于 0'
    return
  }
  if (Number(d.min) < 0) {
    formError.value = '使用门槛不能为负数'
    return
  }
  if (Number(d.quota) < 0) {
    formError.value = '发放总量不能为负数'
    return
  }
  if (!d.startAt || !d.endAt || d.startAt > d.endAt) {
    formError.value = '请填写正确的有效期'
    return
  }
  mall.saveCoupon({
    ...d,
    title: d.title.trim(),
    amount: Number(d.amount),
    min: Number(d.min),
    quota: Number(d.quota) || 0,
    limitPerUser: Number(d.limitPerUser) || 1,
    tag: d.tag.trim()
  })
  modalOpen.value = false
  ui.toast(d.id ? '优惠券已更新' : '优惠券已创建')
}

const toggle = (coupon) => {
  if (coupon.status === 'expired') {
    ui.toast('已过期的优惠券无法启用，请修改有效期', 'error')
    return
  }
  mall.toggleCoupon(coupon.id)
  ui.toast(coupon.status === 'active' ? '优惠券已暂停' : '优惠券已启用')
}

const remove = async (coupon) => {
  const ok = await ui.confirm({
    title: '删除该优惠券？',
    message: `「${coupon.title}」删除后已领取的券将无法使用。`,
    detail: `已发放 ${fmtNumber(coupon.issued)} 张 · 已使用 ${fmtNumber(coupon.used)} 张`,
    confirmText: '删除',
    danger: true
  })
  if (!ok) return
  mall.removeCoupon(coupon.id)
  ui.toast('优惠券已删除')
}

/* ---------------- 领取记录 ---------------- */
const claimsOpen = ref(false)
const claimsLoading = ref(false)
const claimsData = ref(null)

const openClaims = async (coupon) => {
  claimsOpen.value = true
  claimsLoading.value = true
  claimsData.value = null
  try {
    claimsData.value = await adminApi.getCouponClaims(coupon.id)
  } catch (error) {
    claimsData.value = null
    ui.toast(error.message || '领取记录加载失败', 'error')
  } finally {
    claimsLoading.value = false
  }
}
</script>

<template>
  <div class="page coupons-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">MARKETING · 优惠券</p>
        <h1 class="page-title">优惠券</h1>
        <p class="page-sub">用于新人礼、季节活动与会员复购，支持全场与品类范围</p>
      </div>
      <div class="page-actions">
        <button class="btn btn--primary" @click="openCreate">
          <AppIcon name="plus" :size="14" />
          新建优惠券
        </button>
      </div>
    </header>

    <section class="coupon-stats panel">
      <div class="coupon-stat">
        <span class="eyebrow">ACTIVE</span>
        <strong class="num">{{ stats.active }}</strong>
        <span>张进行中</span>
      </div>
      <span class="coupon-stat__divider" />
      <div class="coupon-stat">
        <span class="eyebrow">ISSUED</span>
        <strong class="num">{{ fmtNumber(stats.issued) }}</strong>
        <span>累计发放</span>
      </div>
      <span class="coupon-stat__divider" />
      <div class="coupon-stat">
        <span class="eyebrow">USED</span>
        <strong class="num">{{ fmtNumber(stats.used) }}</strong>
        <span>累计核销</span>
      </div>
      <span class="coupon-stat__divider" />
      <div class="coupon-stat">
        <span class="eyebrow">RATE</span>
        <strong class="num">{{ stats.rate }}%</strong>
        <span>核销率</span>
      </div>
      <p class="coupon-stats__tip">
        <AppIcon name="info" :size="14" />
        优惠券会出现在小程序「我的钱包」中，可在下单时选择使用。
      </p>
    </section>

    <section class="panel">
      <div class="coupon-filter">
        <div class="tabs">
          <button
            v-for="item in tabs"
            :key="item.key"
            class="tab"
            :class="{ 'is-active': tab === item.key }"
            @click="tab = item.key"
          >
            {{ item.label }}
            <span class="tab-count">{{ item.count }}</span>
          </button>
        </div>
        <div class="search-box">
          <AppIcon name="search" :size="14" />
          <input v-model="keyword" class="input" placeholder="搜索券名称 / 标签" />
        </div>
      </div>

      <div v-if="filtered.length" class="coupon-grid">
        <article
          v-for="coupon in filtered"
          :key="coupon.id"
          class="coupon"
          :class="{ 'is-inactive': coupon.status !== 'active' }"
        >
          <div class="coupon__stub">
            <p class="coupon__amount num">
              <span>¥</span>{{ coupon.amount }}
            </p>
            <p class="coupon__min">{{ coupon.min ? `满 ${coupon.min} 可用` : '无门槛' }}</p>
            <span class="coupon__tag">{{ coupon.tag || '优惠券' }}</span>
          </div>

          <div class="coupon__main">
            <div class="coupon__head">
              <h3>{{ coupon.title }}</h3>
              <StatusTag type="coupon" :value="coupon.status" />
            </div>
            <p class="coupon__meta">
              {{ coupon.scope }} · 每人限领 {{ coupon.limitPerUser }} 张
            </p>
            <p class="coupon__date num">{{ coupon.startAt }} — {{ coupon.endAt }}</p>

            <div class="coupon__usage">
              <span>已领 {{ fmtNumber(coupon.issued) }}{{ coupon.quota ? ` / ${fmtNumber(coupon.quota)}` : '' }}</span>
              <span>已用 {{ fmtNumber(coupon.used) }}</span>
              <span class="coupon__rate">
                {{ coupon.issued ? Math.round((coupon.used / coupon.issued) * 100) : 0 }}%
              </span>
            </div>
            <div class="progress coupon__progress">
              <div
                class="progress__bar"
                :style="{ width: `${coupon.issued ? Math.min((coupon.used / coupon.issued) * 100, 100) : 0}%` }"
              />
            </div>

            <div class="coupon__actions">
              <button class="btn--text" @click="openClaims(coupon)">领取记录</button>
              <button class="btn btn--soft btn--sm" @click="openEdit(coupon)">
                <AppIcon name="edit" :size="12" /> 编辑
              </button>
              <button class="btn--text" @click="toggle(coupon)">
                {{ coupon.status === 'active' ? '暂停发放' : '启用' }}
              </button>
              <button class="btn--text coupon__remove" @click="remove(coupon)">删除</button>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="empty">
        <span class="empty__mark"><AppIcon name="coupon" :size="18" /></span>
        没有符合条件的优惠券
      </div>
    </section>

    <AppModal
      v-model="modalOpen"
      :title="draft?.id ? '编辑优惠券' : '新建优惠券'"
      eyebrow="COUPON · 券信息"
      subtitle="发布后可在小程序钱包中查看"
      :width="540"
    >
      <div v-if="draft" class="coupon-form">
        <div class="coupon-preview">
          <div class="coupon-preview__stub">
            <p><span>¥</span>{{ draft.amount || 0 }}</p>
            <small>{{ Number(draft.min) ? `满 ${draft.min} 可用` : '无门槛' }}</small>
          </div>
          <div class="coupon-preview__info">
            <strong>{{ draft.title || '优惠券名称' }}</strong>
            <span>{{ draft.scope }} · {{ draft.tag || '通用券' }}</span>
            <small class="num">{{ draft.startAt }} — {{ draft.endAt }}</small>
          </div>
        </div>

        <div class="form-grid">
          <label class="field span-2">
            <span class="field__label">优惠券名称 <em>*</em></span>
            <input v-model="draft.title" class="input" placeholder="例如：秋日满减券" />
          </label>
          <label class="field">
            <span class="field__label">优惠金额（元） <em>*</em></span>
            <input v-model.number="draft.amount" class="input" type="number" min="1" />
          </label>
          <label class="field">
            <span class="field__label">使用门槛（元）</span>
            <input v-model.number="draft.min" class="input" type="number" min="0" placeholder="0 表示无门槛" />
          </label>
          <label class="field">
            <span class="field__label">适用范围</span>
            <AppSelect v-model="draft.scope" class="select">
              <option value="全场通用">全场通用</option>
              <option v-for="category in mall.categories" :key="category.id" :value="category.name">
                {{ category.name }} 品类
              </option>
            </AppSelect>
          </label>
          <label class="field">
            <span class="field__label">券标签</span>
            <input v-model="draft.tag" class="input" placeholder="例如：秋日限定" />
          </label>
          <label class="field">
            <span class="field__label">生效日期</span>
            <input v-model="draft.startAt" class="input" type="date" />
          </label>
          <label class="field">
            <span class="field__label">失效日期</span>
            <input v-model="draft.endAt" class="input" type="date" />
          </label>
          <label class="field">
            <span class="field__label">每人限领</span>
            <input v-model.number="draft.limitPerUser" class="input" type="number" min="1" />
          </label>
          <label class="field">
            <span class="field__label">发放总量（0 = 不限）</span>
            <input v-model.number="draft.quota" class="input" type="number" min="0" />
          </label>
          <label class="field">
            <span class="field__label">状态</span>
            <AppSelect v-model="draft.status" class="select">
              <option value="active">进行中</option>
              <option value="paused">已暂停</option>
              <option value="expired">已过期</option>
            </AppSelect>
          </label>
        </div>

        <p v-if="formError" class="form-error">{{ formError }}</p>
      </div>

      <template #footer>
        <button class="btn btn--ghost" @click="modalOpen = false">取消</button>
        <button class="btn btn--primary" @click="save">
          <AppIcon name="check" :size="14" />
          保存优惠券
        </button>
      </template>
    </AppModal>

    <AppDrawer
      v-model="claimsOpen"
      title="领取记录"
      eyebrow="COUPON · CLAIM"
      :subtitle="claimsData?.coupon?.title || ''"
      :width="520"
    >
      <div v-if="claimsData" class="claims">
        <div class="claims-stats">
          <div><strong class="num">{{ claimsData.total }}</strong><span>累计领取</span></div>
          <div><strong class="num">{{ claimsData.unused }}</strong><span>未使用</span></div>
          <div><strong class="num">{{ claimsData.used }}</strong><span>已使用</span></div>
        </div>
        <ul v-if="claimsData.items.length" class="claim-list">
          <li v-for="item in claimsData.items" :key="item.id">
            <div class="claim-list__member">
              <strong>{{ item.member.name }}</strong>
              <span class="num">{{ item.member.phone || '—' }}</span>
              <span class="tag tag--outline">{{ item.member.level || '会员' }}</span>
            </div>
            <div class="claim-list__meta">
              <StatusTag type="couponClaim" :value="item.status" />
              <span class="num">{{ item.usedAt || item.receivedAt }}</span>
            </div>
          </li>
        </ul>
        <p v-else class="claims-empty">还没有会员领取这张券</p>
      </div>
      <p v-else class="claims-empty">{{ claimsLoading ? '正在加载领取记录…' : '暂无数据' }}</p>
      <template #footer>
        <button class="btn btn--ghost" @click="claimsOpen = false">关闭</button>
      </template>
    </AppDrawer>
  </div>
</template>

<style scoped lang="scss">
.coupon-stats {
  display: flex;
  align-items: center;
  gap: 26px;
  padding: 16px 22px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.coupon-stat {
  display: flex;
  align-items: baseline;
  gap: 6px;

  .eyebrow {
    margin-right: 3px;
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 23px;
    line-height: 1;
  }

  span {
    font-size: 11px;
    color: var(--muted);
  }
}

.coupon-stat__divider {
  width: 1px;
  height: 20px;
  background: var(--line);
}

.coupon-stats__tip {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  font-size: 11px;
  color: var(--muted);
}

.coupon-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 0 22px;
  border-bottom: 1px solid var(--line);

  .tabs {
    border-bottom: none;
    padding: 0;
  }

  .search-box {
    width: 220px;
    flex-shrink: 0;

    .input {
      height: 32px;
    }
  }
}

.coupon-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  padding: 20px 22px;
}

.coupon {
  display: flex;
  border: 1px solid var(--line);
  border-radius: 13px;
  overflow: hidden;
  background: var(--card);
  transition: border-color 0.18s, box-shadow 0.18s;

  &:hover {
    border-color: var(--line-strong);
    box-shadow: var(--shadow-md);
  }

  &.is-inactive {
    opacity: 0.66;
  }
}

.coupon__stub {
  position: relative;
  width: 116px;
  flex-shrink: 0;
  padding: 20px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background:
    linear-gradient(155deg, rgba(31, 58, 46, 0.07), rgba(199, 164, 105, 0.12));
  border-right: 1px dashed rgba(29, 34, 28, 0.18);

  &::before,
  &::after {
    content: '';
    position: absolute;
    right: -6px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: var(--paper);
    border: 1px solid var(--line);
  }

  &::before {
    top: -6px;
  }

  &::after {
    bottom: -6px;
  }
}

.coupon__amount {
  font-family: var(--serif);
  font-size: 30px;
  line-height: 1;
  color: var(--green);

  span {
    font-size: 14px;
    margin-right: 1px;
  }
}

.coupon__min {
  font-size: 10.5px;
  color: var(--muted);
}

.coupon__tag {
  margin-top: 5px;
  font-size: 9.5px;
  color: #8a6a2f;
  background: rgba(199, 164, 105, 0.2);
  border-radius: 4px;
  padding: 2px 6px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.coupon__main {
  flex: 1;
  min-width: 0;
  padding: 14px 16px 12px;
  display: flex;
  flex-direction: column;
}

.coupon__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;

  h3 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 16px;
    line-height: 1.35;
  }
}

.coupon__meta {
  margin-top: 5px;
  font-size: 10.5px;
  color: var(--muted);
}

.coupon__date {
  margin-top: 2px;
  font-size: 10px;
  color: var(--muted);
}

.coupon__usage {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
  font-size: 10.5px;
  color: var(--muted);
}

.coupon__rate {
  margin-left: auto;
  color: var(--green);
  font-weight: 500;
}

.coupon__progress {
  margin-top: 6px;
  height: 4px;
}

.coupon__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 11px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.coupon__remove {
  color: var(--muted);
  margin-left: auto;

  &:hover {
    color: var(--clay);
  }
}

.coupon-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding-top: 4px;
}

.coupon-preview {
  display: flex;
  align-items: stretch;
  border: 1px dashed var(--line-strong);
  border-radius: 11px;
  overflow: hidden;
  background: rgba(242, 236, 224, 0.4);
}

.coupon-preview__stub {
  width: 110px;
  padding: 14px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(31, 58, 46, 0.06);
  border-right: 1px dashed var(--line-strong);

  p {
    font-family: var(--serif);
    font-size: 26px;
    color: var(--green);
    line-height: 1;
  }

  span {
    font-size: 12px;
  }

  small {
    margin-top: 4px;
    font-size: 10px;
    color: var(--muted);
  }
}

.coupon-preview__info {
  flex: 1;
  padding: 14px 15px;
  display: flex;
  flex-direction: column;
  gap: 3px;

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 15px;
  }

  span,
  small {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.form-error {
  padding: 9px 12px;
  border-radius: 7px;
  background: var(--clay-soft);
  color: var(--clay);
  font-size: 12px;
}

@media (max-width: 1280px) {
  .coupon-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 860px) {
  .coupon-stats__tip {
    margin-left: 0;
  }

  .coupon-filter {
    flex-direction: column;
    align-items: stretch;
    padding: 0 18px 13px;

    .search-box {
      width: 100%;
    }
  }

  .coupon-filter .tabs {
    overflow-x: auto;
  }
}

.claims-stats {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;

  div {
    flex: 1;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: 9px;
    background: var(--card);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 20px;
    color: var(--ink);
  }

  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.claim-list {
  display: flex;
  flex-direction: column;
  gap: 10px;

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 11px 13px;
    border: 1px solid var(--line);
    border-radius: 9px;
  }
}

.claim-list__member {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;

  strong {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink);
  }

  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.claim-list__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.claims-empty {
  padding: 22px;
  border: 1px dashed var(--line-strong);
  border-radius: 9px;
  text-align: center;
  font-size: 11.5px;
  color: var(--muted);
}
</style>
