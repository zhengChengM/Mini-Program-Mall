<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import { adminApi } from '@/api'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppModal from '@/components/ui/AppModal.vue'
import { fmtDate } from '@/utils/format'

const mall = useMallStore()
const ui = useUiStore()

const auditLogs = ref([])
const loadAudit = async () => {
  try {
    auditLogs.value = await adminApi.auditLogs(20)
  } catch (error) {
    auditLogs.value = []
  }
}

const section = ref('store')
const sections = [
  { key: 'store', label: '店铺信息', icon: 'goods' },
  { key: 'shipping', label: '配送与物流', icon: 'truck' },
  { key: 'points', label: '积分设置', icon: 'coupon' },
  { key: 'notice', label: '消息通知', icon: 'bell' },
  { key: 'members', label: '成员与权限', icon: 'member' },
  { key: 'system', label: '系统与数据', icon: 'settings' }
]

const storeForm = reactive(JSON.parse(JSON.stringify(mall.settings.store)))
const shippingForm = reactive({
  ...JSON.parse(JSON.stringify(mall.settings.shipping)),
  companiesText: mall.settings.shipping.companies.join('、')
})
const noticeForm = reactive(JSON.parse(JSON.stringify(mall.settings.notice)))
const pointsForm = reactive({ ratio: mall.settings.points?.ratio ?? 10 })

const saveStore = () => {
  if (!storeForm.name.trim()) {
    ui.toast('店铺名称不能为空', 'error')
    return
  }
  mall.saveSettings({ store: { ...storeForm } })
  ui.toast('店铺信息已保存')
}

const saveShipping = () => {
  const companies = shippingForm.companiesText
    .split(/[、,，]/)
    .map((item) => item.trim())
    .filter(Boolean)
  if (!companies.length) {
    ui.toast('请至少保留一家物流公司', 'error')
    return
  }
  if (!companies.includes(shippingForm.defaultCompany)) {
    shippingForm.defaultCompany = companies[0]
  }
  mall.saveSettings({
    shipping: {
      freeThreshold: Number(shippingForm.freeThreshold) || 0,
      defaultFee: Number(shippingForm.defaultFee) || 0,
      autoConfirmDays: Number(shippingForm.autoConfirmDays) || 0,
      defaultCompany: shippingForm.defaultCompany,
      companies
    }
  })
  shippingForm.companiesText = companies.join('、')
  ui.toast('配送设置已保存')
}

const saveNotice = () => {
  mall.saveSettings({ notice: { ...noticeForm, lowStockValue: Number(noticeForm.lowStockValue) || 60 } })
  ui.toast('通知设置已保存')
}

const savePoints = () => {
  const ratio = Number(pointsForm.ratio)
  if (!(ratio > 0)) {
    ui.toast('兑换比例需大于 0', 'error')
    return
  }
  pointsForm.ratio = ratio
  mall.saveSettings({ points: { ratio } })
  ui.toast('积分设置已保存')
}

/* 成员 */
const inviteOpen = ref(false)
const inviteForm = reactive({ name: '', account: '', role: '运营' })
const inviteError = ref('')
const accounts = computed(() => mall.settings.accounts)

const openInvite = () => {
  inviteForm.name = ''
  inviteForm.account = ''
  inviteForm.role = '运营'
  inviteError.value = ''
  inviteOpen.value = true
}

const submitInvite = () => {
  if (!inviteForm.name.trim()) {
    inviteError.value = '请填写成员姓名'
    return
  }
  if (!inviteForm.account.trim()) {
    inviteError.value = '请填写登录账号'
    return
  }
  if (accounts.value.some((item) => item.account === inviteForm.account.trim())) {
    inviteError.value = '该账号已存在'
    return
  }
  mall.saveSettings({
    accounts: [
      ...accounts.value,
      {
        id: `a${Date.now().toString().slice(-5)}`,
        name: inviteForm.name.trim(),
        account: inviteForm.account.trim(),
        role: inviteForm.role,
        lastLogin: '—',
        status: 'active'
      }
    ]
  })
  inviteOpen.value = false
  ui.toast('成员已邀请，初始密码将通过企业微信发送')
}

const toggleAccount = (account) => {
  if (account.account === 'admin') {
    ui.toast('超级管理员账号不可停用', 'error')
    return
  }
  mall.saveSettings({
    accounts: accounts.value.map((item) =>
      item.id === account.id ? { ...item, status: item.status === 'active' ? 'disabled' : 'active' } : item
    )
  })
  ui.toast(account.status === 'active' ? '成员已停用' : '成员已启用')
}

const removeAccount = async (account) => {
  if (account.account === 'admin') {
    ui.toast('超级管理员账号不可移除', 'error')
    return
  }
  const ok = await ui.confirm({
    title: '移除该成员？',
    message: `「${account.name}」将无法再登录中台。`,
    confirmText: '移除',
    danger: true
  })
  if (!ok) return
  mall.saveSettings({ accounts: accounts.value.filter((item) => item.id !== account.id) })
  ui.toast('成员已移除')
}

/* 系统 */
const resetData = async () => {
  const ok = await ui.confirm({
    title: '恢复演示数据？',
    message: '商品、订单、会员、评价与首页内容将恢复到初始状态，本地修改会全部丢失。',
    detail: '此操作不可撤销，建议先导出需要的数据。',
    confirmText: '恢复数据',
    danger: true
  })
  if (!ok) return
  await mall.resetDemo()
  Object.assign(storeForm, JSON.parse(JSON.stringify(mall.settings.store)))
  Object.assign(shippingForm, {
    ...JSON.parse(JSON.stringify(mall.settings.shipping)),
    companiesText: mall.settings.shipping.companies.join('、')
  })
  Object.assign(noticeForm, JSON.parse(JSON.stringify(mall.settings.notice)))
  ui.toast('已恢复为初始演示数据')
}

const roleTone = (role) => (role === '超级管理员' ? 'tag--gold' : role === '运营' ? '' : 'tag--muted')

watch(section, (value) => {
  if (value === 'system') loadAudit()
})

onMounted(() => {
  if (section.value === 'system') loadAudit()
})
</script>

<template>
  <div class="page settings-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">SETTINGS · 系统设置</p>
        <h1 class="page-title">系统设置</h1>
        <p class="page-sub">维护店铺基础信息、履约规则与成员权限</p>
      </div>
      <span class="settings-version">版本 1.0.0 · 数据为本地演示</span>
    </header>

    <div class="settings-grid">
      <nav class="settings-nav">
        <button
          v-for="item in sections"
          :key="item.key"
          class="settings-nav__item"
          :class="{ 'is-active': section === item.key }"
          @click="section = item.key"
        >
          <AppIcon :name="item.icon" :size="15" />
          {{ item.label }}
          <AppIcon name="chevronRight" :size="11" class="settings-nav__arrow" />
        </button>
        <div class="settings-nav__foot">
          <p class="eyebrow">SHIYE ADMIN</p>
          <p>拾野中台 · 山野生活方式</p>
        </div>
      </nav>

      <div class="settings-content">
        <!-- 店铺信息 -->
        <section v-if="section === 'store'" class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">店铺信息</h2>
              <p class="panel-sub">展示在小程序与订单售后页</p>
            </div>
            <button class="btn btn--primary btn--sm" @click="saveStore">保存修改</button>
          </div>
          <div class="panel-body settings-body">
            <div class="store-badge">
              <span class="store-badge__mark">拾</span>
              <div>
                <strong>{{ storeForm.name }} · {{ storeForm.en }}</strong>
                <span>{{ storeForm.slogan }}</span>
              </div>
              <span class="tag">营业中</span>
            </div>

            <div class="form-grid">
              <label class="field">
                <span class="field__label">店铺名称</span>
                <input v-model="storeForm.name" class="input" />
              </label>
              <label class="field">
                <span class="field__label">英文名</span>
                <input v-model="storeForm.en" class="input" />
              </label>
              <label class="field span-2">
                <span class="field__label">品牌口号</span>
                <input v-model="storeForm.slogan" class="input" />
              </label>
              <label class="field span-2">
                <span class="field__label">店铺简介</span>
                <textarea v-model="storeForm.desc" class="textarea" rows="3" />
              </label>
              <label class="field">
                <span class="field__label">客服电话</span>
                <input v-model="storeForm.phone" class="input" />
              </label>
              <label class="field">
                <span class="field__label">客服邮箱</span>
                <input v-model="storeForm.email" class="input" />
              </label>
              <label class="field span-2">
                <span class="field__label">店铺地址</span>
                <input v-model="storeForm.address" class="input" />
              </label>
              <label class="field span-2">
                <span class="field__label">服务时间</span>
                <input v-model="storeForm.serviceTime" class="input" />
              </label>
            </div>
          </div>
        </section>

        <!-- 配送 -->
        <section v-else-if="section === 'shipping'" class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">配送与物流</h2>
              <p class="panel-sub">运费门槛与默认物流公司</p>
            </div>
            <button class="btn btn--primary btn--sm" @click="saveShipping">保存修改</button>
          </div>
          <div class="panel-body settings-body">
            <div class="form-grid">
              <label class="field">
                <span class="field__label">包邮门槛（元）</span>
                <input v-model.number="shippingForm.freeThreshold" class="input" type="number" min="0" />
                <span class="field__hint">订单满该金额自动包邮</span>
              </label>
              <label class="field">
                <span class="field__label">默认运费（元）</span>
                <input v-model.number="shippingForm.defaultFee" class="input" type="number" min="0" />
                <span class="field__hint">未达包邮门槛时收取</span>
              </label>
              <label class="field">
                <span class="field__label">默认物流公司</span>
                <AppSelect v-model="shippingForm.defaultCompany" class="select">
                  <option v-for="company in shippingForm.companiesText.split(/[、,，]/).filter(Boolean)" :key="company" :value="company">
                    {{ company }}
                  </option>
                </AppSelect>
              </label>
              <label class="field">
                <span class="field__label">自动确认收货（天）</span>
                <input v-model.number="shippingForm.autoConfirmDays" class="input" type="number" min="1" />
              </label>
              <label class="field span-2">
                <span class="field__label">物流公司（用「、」分隔）</span>
                <input v-model="shippingForm.companiesText" class="input" />
                <span class="field__hint">发货时可在下拉中选择，至少保留一家</span>
              </label>
            </div>

            <div class="shipping-note">
              <AppIcon name="truck" :size="16" />
              <div>
                <strong>当前履约规则</strong>
                <p>
                  订单满 {{ shippingForm.freeThreshold }} 元包邮，否则收取 {{ shippingForm.defaultFee }} 元运费；
                  发货后 {{ shippingForm.autoConfirmDays }} 天自动确认收货，默认使用 {{ shippingForm.defaultCompany }}。
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- 积分 -->
        <section v-else-if="section === 'points'" class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">积分设置</h2>
              <p class="panel-sub">积分兑换余额与支付抵扣的比例</p>
            </div>
            <button class="btn btn--primary btn--sm" @click="savePoints">保存修改</button>
          </div>
          <div class="panel-body settings-body">
            <div class="form-grid">
              <label class="field">
                <span class="field__label">兑换比例</span>
                <input v-model.number="pointsForm.ratio" class="input" type="number" min="1" step="1" />
                <span class="field__hint">多少积分兑换 1 元，默认 10</span>
              </label>
            </div>

            <div class="shipping-note">
              <AppIcon name="coupon" :size="16" />
              <div>
                <strong>当前积分规则</strong>
                <p>
                  {{ pointsForm.ratio }} 积分 = ¥1。移动端可在钱包页把积分兑换成余额，
                  下单支付时也能选择用积分抵扣，最多抵完整个订单金额。
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- 通知 -->
        <section v-else-if="section === 'notice'" class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">消息通知</h2>
              <p class="panel-sub">控制中台待办与提醒的触发条件</p>
            </div>
            <button class="btn btn--primary btn--sm" @click="saveNotice">保存修改</button>
          </div>
          <div class="panel-body settings-body">
            <div class="notice-list">
              <div class="notice-row">
                <div>
                  <strong>新订单提醒</strong>
                  <span>有新订单支付成功时，在顶栏待办中提醒</span>
                </div>
                <label class="switch">
                  <input v-model="noticeForm.newOrder" type="checkbox" aria-label="新订单提醒" />
                  <span class="switch__track" />
                </label>
              </div>
              <div class="notice-row">
                <div>
                  <strong>退款申请提醒</strong>
                  <span>买家发起退款或售后时立即提醒</span>
                </div>
                <label class="switch">
                  <input v-model="noticeForm.refund" type="checkbox" aria-label="退款申请提醒" />
                  <span class="switch__track" />
                </label>
              </div>
              <div class="notice-row">
                <div>
                  <strong>库存预警</strong>
                  <span>在售商品库存低于预警值时提醒</span>
                </div>
                <label class="switch">
                  <input v-model="noticeForm.lowStock" type="checkbox" aria-label="库存预警" />
                  <span class="switch__track" />
                </label>
              </div>
              <div class="notice-row">
                <div>
                  <strong>评价审核提醒</strong>
                  <span>低分评价进入待审核时提醒</span>
                </div>
                <label class="switch">
                  <input v-model="noticeForm.review" type="checkbox" aria-label="评价审核提醒" />
                  <span class="switch__track" />
                </label>
              </div>
            </div>

            <label class="field notice-threshold">
              <span class="field__label">低库存预警值（件）</span>
              <input v-model.number="noticeForm.lowStockValue" class="input" type="number" min="0" />
              <span class="field__hint">
                当前有 {{ mall.lowStockGoods.length }} 款商品低于该阈值，工作台与顶栏会同步提醒
              </span>
            </label>
          </div>
        </section>

        <!-- 成员 -->
        <section v-else-if="section === 'members'" class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">成员与权限</h2>
              <p class="panel-sub">管理可登录中台的账号</p>
            </div>
            <button class="btn btn--primary btn--sm" @click="openInvite">
              <AppIcon name="plus" :size="12" /> 邀请成员
            </button>
          </div>
          <div class="table-wrap">
            <table class="table account-table">
              <thead>
                <tr>
                  <th>成员</th>
                  <th>账号</th>
                  <th>角色</th>
                  <th>最近登录</th>
                  <th>状态</th>
                  <th class="col-action">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="account in accounts" :key="account.id">
                  <td>
                    <div class="account-cell">
                      <span class="avatar-letter">{{ account.name.slice(0, 1) }}</span>
                      <span class="cell-strong">{{ account.name }}</span>
                    </div>
                  </td>
                  <td class="num">{{ account.account }}</td>
                  <td><span class="tag" :class="roleTone(account.role)">{{ account.role }}</span></td>
                  <td class="muted num">{{ account.lastLogin }}</td>
                  <td>
                    <label class="switch">
                      <input
                        type="checkbox"
                        :aria-label="`${account.name} 账号状态`"
                        :checked="account.status === 'active'"
                        @change="toggleAccount(account)"
                      />
                      <span class="switch__track" />
                    </label>
                  </td>
                  <td class="col-action">
                    <button class="act act--danger" @click="removeAccount(account)">移除</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="panel-foot">
            <span>管理员可调整所有设置；运营、客服仅可查看与处理业务模块</span>
          </div>
        </section>

        <!-- 系统 -->
        <section v-else class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">系统与数据</h2>
              <p class="panel-sub">演示环境说明与数据维护</p>
            </div>
          </div>
          <div class="panel-body settings-body">
            <dl class="system-list">
              <div><dt>系统版本</dt><dd>拾野中台 v1.0.0</dd></div>
              <div><dt>技术栈</dt><dd>Vue 3 · Vite · Pinia · Vue Router</dd></div>
              <div><dt>数据来源</dt><dd>服务端数据库（SQLite / MySQL 可切换），修改实时持久化</dd></div>
              <div><dt>数据更新时间</dt><dd class="num">{{ fmtDate(new Date()) }}</dd></div>
            </dl>

            <div class="danger-zone">
              <div>
                <strong>恢复演示数据</strong>
                <p>将商品、订单、会员、评价与首页内容恢复到初始状态。用于重新体验完整流程。</p>
              </div>
              <button class="btn btn--ghost danger-btn" @click="resetData">
                <AppIcon name="refresh" :size="14" />
                恢复数据
              </button>
            </div>

            <div class="audit-block">
              <div class="audit-head">
                <strong>最近操作日志</strong>
                <button class="btn btn--text" @click="loadAudit">刷新</button>
              </div>
              <div class="table-wrap">
                <table class="table">
                  <thead>
                    <tr>
                      <th>操作人</th>
                      <th>动作</th>
                      <th>接口</th>
                      <th>状态</th>
                      <th>时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="log in auditLogs" :key="log.id">
                      <td class="cell-strong">{{ log.name || log.operator }}</td>
                      <td><span class="tag tag--outline">{{ log.method }}</span></td>
                      <td class="muted">{{ log.path.replace('/api/v1/admin', '') }}</td>
                      <td class="num">{{ log.status }}</td>
                      <td class="muted num">{{ log.time }}</td>
                    </tr>
                    <tr v-if="!auditLogs.length">
                      <td colspan="5" class="muted audit-empty">暂无操作记录</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <p class="system-note">
              <AppIcon name="info" :size="13" />
              本系统为配套移动端商城的演示中台，支付、物流为模拟流程，数据由服务端持久化。
            </p>
          </div>
        </section>
      </div>
    </div>

    <AppModal v-model="inviteOpen" title="邀请成员" eyebrow="TEAM · 新增账号" subtitle="成员将通过企业微信收到初始密码">
      <form class="invite-form" @submit.prevent="submitInvite">
        <label class="field">
          <span class="field__label">成员姓名</span>
          <input v-model="inviteForm.name" class="input" placeholder="例如：林小满" />
        </label>
        <label class="field">
          <span class="field__label">登录账号</span>
          <input v-model="inviteForm.account" class="input" placeholder="例如：lin.xm" />
        </label>
        <label class="field">
          <span class="field__label">角色</span>
          <AppSelect v-model="inviteForm.role" class="select">
            <option>超级管理员</option>
            <option>运营</option>
            <option>客服</option>
            <option>仓储</option>
          </AppSelect>
        </label>
        <p v-if="inviteError" class="invite-error">{{ inviteError }}</p>
      </form>
      <template #footer>
        <button class="btn btn--ghost" @click="inviteOpen = false">取消</button>
        <button class="btn btn--primary" @click="submitInvite">确认邀请</button>
      </template>
    </AppModal>
  </div>
</template>

<style scoped lang="scss">
.settings-version {
  font-size: 10.5px;
  color: var(--muted);
  letter-spacing: 0.04em;
}

.settings-grid {
  display: grid;
  grid-template-columns: 196px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.settings-nav {
  position: sticky;
  top: calc(var(--topbar-h) + 18px);
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--card);
}

.settings-nav__item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  height: 38px;
  padding: 0 11px;
  border-radius: 8px;
  font-size: 12.5px;
  color: var(--ink-2);
  text-align: left;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: var(--surface-2);
  }

  &.is-active {
    background: var(--green);
    color: var(--on-green);
  }
}

.settings-nav__arrow {
  margin-left: auto;
  opacity: 0.35;
}

.settings-nav__foot {
  margin-top: 10px;
  padding: 13px 11px 9px;
  border-top: 1px solid var(--line);

  p:last-child {
    font-size: 10px;
    color: var(--muted);
    margin-top: 3px;
  }
}

.settings-content {
  min-width: 0;
}

.settings-body {
  padding: 22px;
}

.store-badge {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px 16px;
  border-radius: 10px;
  background: rgba(242, 236, 224, 0.45);
  border: 1px solid var(--line);
  margin-bottom: 22px;

  > div {
    display: flex;
    flex-direction: column;
    line-height: 1.4;
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 15px;
  }

  span {
    font-size: 10.5px;
    color: var(--muted);
  }

  .tag {
    margin-left: auto;
  }
}

.store-badge__mark {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: var(--green);
  color: #eadfc9;
  font-family: var(--serif);
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.shipping-note {
  display: flex;
  gap: 11px;
  margin-top: 22px;
  padding: 13px 15px;
  border-radius: 9px;
  background: var(--green-soft);
  color: var(--green);

  .app-icon {
    margin-top: 2px;
  }

  strong {
    font-size: 12px;
    font-weight: 500;
  }

  p {
    margin-top: 3px;
    font-size: 11.5px;
    line-height: 1.75;
    color: var(--ink-2);
  }
}

.notice-list {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;
}

.notice-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 14px 16px;

  & + .notice-row {
    border-top: 1px solid var(--line);
  }

  > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  strong {
    font-size: 12.5px;
    font-weight: 500;
    color: var(--ink);
  }

  span {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.notice-threshold {
  margin-top: 20px;
  max-width: 320px;
}

.account-table {
  th:first-child,
  td:first-child {
    padding-left: 22px;
  }

  th:last-child,
  td:last-child {
    padding-right: 22px;
  }
}

.account-cell {
  display: flex;
  align-items: center;
  gap: 9px;
}

.col-action {
  text-align: right;
}

.act--danger {
  font-size: 12px;
  color: var(--muted);

  &:hover {
    color: var(--clay);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

.system-list {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;

  div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 12px 16px;

    & + div {
      border-top: 1px solid var(--line);
    }
  }

  dt {
    font-size: 12px;
    color: var(--muted);
  }

  dd {
    margin: 0;
    font-size: 12px;
    color: var(--ink-2);
  }
}

.danger-zone {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-top: 22px;
  padding: 16px 18px;
  border: 1px solid rgba(182, 92, 63, 0.22);
  border-radius: 10px;
  background: rgba(182, 92, 63, 0.04);

  strong {
    font-size: 12.5px;
    color: var(--ink);
  }

  p {
    margin-top: 3px;
    font-size: 11px;
    color: var(--muted);
    line-height: 1.65;
  }
}

.danger-btn {
  flex-shrink: 0;
  border-color: rgba(182, 92, 63, 0.4);
  color: var(--clay);

  &:hover {
    background: var(--clay-soft);
    border-color: var(--clay);
    color: var(--clay);
  }
}

.system-note {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 18px;
  font-size: 10.5px;
  color: var(--muted);
}

.invite-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 4px;
}

.invite-error {
  padding: 8px 11px;
  border-radius: 6px;
  background: var(--clay-soft);
  color: var(--clay);
  font-size: 11.5px;
}

@media (max-width: 1024px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }

  .settings-nav {
    position: static;
    display: flex;
    gap: 4px;
    overflow-x: auto;
    padding: 6px;
  }

  .settings-nav__item {
    width: auto;
    flex-shrink: 0;
    white-space: nowrap;
  }

  .settings-nav__arrow,
  .settings-nav__foot {
    display: none;
  }
}

@media (max-width: 760px) {
  .danger-zone {
    flex-direction: column;
    align-items: flex-start;
  }
}

.audit-block {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.audit-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;

  strong {
    font-size: 12.5px;
    color: var(--ink);
  }
}

.audit-empty {
  padding: 22px 12px;
  text-align: center;
  font-size: 11.5px;
}
</style>
