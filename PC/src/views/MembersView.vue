<script setup>
import { computed, ref, watch } from 'vue'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import { adminApi } from '@/api'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppDrawer from '@/components/ui/AppDrawer.vue'
import Pagination from '@/components/ui/Pagination.vue'
import StatusTag from '@/components/ui/StatusTag.vue'
import { downloadCsv, fmtDate, fmtMoney, fmtNumber } from '@/utils/format'

const mall = useMallStore()
const ui = useUiStore()

const keyword = ref('')
const level = ref('all')
const sort = ref('spent')
const page = ref(1)
const pageSize = ref(8)

const levels = computed(() => {
  const set = new Set(mall.members.map((item) => item.level))
  return Array.from(set).sort((a, b) => b.localeCompare(a))
})

const stats = computed(() => {
  const totalSpent = mall.members.reduce((sum, item) => sum + item.spent, 0)
  const month = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
  return {
    total: mall.members.length,
    newThisMonth: mall.members.filter((item) => item.joinedAt.startsWith(month)).length,
    totalSpent,
    average: mall.members.length ? totalSpent / mall.members.length : 0
  }
})

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  let list = mall.members.filter((item) => {
    if (level.value !== 'all' && item.level !== level.value) return false
    if (!kw) return true
    return (
      item.name.toLowerCase().includes(kw) ||
      item.phone.includes(kw) ||
      item.city.includes(kw) ||
      item.tags.some((tag) => tag.includes(kw))
    )
  })
  if (sort.value === 'spent') list = list.slice().sort((a, b) => b.spent - a.spent)
  if (sort.value === 'orders') list = list.slice().sort((a, b) => b.ordersCount - a.ordersCount)
  if (sort.value === 'recent') list = list.slice().sort((a, b) => b.lastActive.localeCompare(a.lastActive))
  if (sort.value === 'joined') list = list.slice().sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))
  return list
})

const pageItems = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
)

watch([keyword, level, sort], () => {
  page.value = 1
})

const isHighLevel = (value) => Number(value.match(/Lv\.(\d)/)?.[1] || 0) >= 4

const selectedId = ref('')
const detailOpen = ref(false)
const current = computed(() => mall.members.find((item) => item.id === selectedId.value) || null)
const memberDetail = ref(null)
const detailLoading = ref(false)

const memberOrders = computed(() => {
  if (!current.value) return []
  return mall.orders
    .filter((order) => order.customer.id === current.value.id)
    .sort((a, b) => b.createTime.localeCompare(a.createTime))
    .slice(0, 3)
})

const openDetail = async (member) => {
  selectedId.value = member.id
  detailOpen.value = true
  memberDetail.value = null
  detailLoading.value = true
  try {
    memberDetail.value = await adminApi.getMember(member.id)
  } catch (error) {
    memberDetail.value = null
  } finally {
    detailLoading.value = false
  }
}

const exportMembers = () => {
  const rows = filtered.value.map((item) => [
    item.name,
    item.phone,
    item.level,
    item.city,
    item.ordersCount,
    item.spent,
    item.points,
    item.joinedAt,
    item.lastActive
  ])
  downloadCsv(
    '拾野-会员列表.csv',
    ['会员', '手机号', '等级', '城市', '订单数', '累计消费', '积分', '加入时间', '最近活跃'],
    rows
  )
  ui.toast('会员列表已导出')
}
</script>

<template>
  <div class="page members-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">MEMBERS · 会员管理</p>
        <h1 class="page-title">会员管理</h1>
        <p class="page-sub">查看会员画像、消费与活跃情况，维护山野客的长期关系</p>
      </div>
      <div class="page-actions">
        <button class="btn btn--ghost" @click="exportMembers">
          <AppIcon name="download" :size="14" />
          导出会员
        </button>
      </div>
    </header>

    <section class="member-stats panel">
      <div class="member-stat">
        <span class="eyebrow">MEMBERS</span>
        <strong class="num">{{ stats.total }}</strong>
        <span class="member-stat__label">位会员</span>
      </div>
      <div class="member-stat">
        <span class="eyebrow">NEW THIS MONTH</span>
        <strong class="num">{{ stats.newThisMonth }}</strong>
        <span class="member-stat__label">本月新增</span>
      </div>
      <div class="member-stat">
        <span class="eyebrow">LIFETIME VALUE</span>
        <strong class="num">{{ fmtMoney(stats.totalSpent, 0) }}</strong>
        <span class="member-stat__label">累计消费</span>
      </div>
      <div class="member-stat">
        <span class="eyebrow">AVERAGE</span>
        <strong class="num">{{ fmtMoney(stats.average, 0) }}</strong>
        <span class="member-stat__label">人均消费</span>
      </div>
      <div class="member-stats__levels">
        <span class="member-level-pill">Lv.6 山民 · {{ mall.members.filter((m) => m.level.includes('6')).length }}</span>
        <span class="member-level-pill">Lv.5 山民 · {{ mall.members.filter((m) => m.level.includes('5')).length }}</span>
        <span class="member-level-pill">Lv.4 山民 · {{ mall.members.filter((m) => m.level.includes('4')).length }}</span>
      </div>
    </section>

    <section class="panel">
      <div class="members-filter">
        <div class="toolbar">
          <div class="search-box">
            <AppIcon name="search" :size="14" />
            <input v-model="keyword" class="input" placeholder="搜索会员 / 手机号 / 城市" />
          </div>
          <AppSelect v-model="level" class="select">
            <option value="all">全部等级</option>
            <option v-for="item in levels" :key="item" :value="item">{{ item }}</option>
          </AppSelect>
          <AppSelect v-model="sort" class="select">
            <option value="spent">累计消费最高</option>
            <option value="orders">订单数最多</option>
            <option value="recent">最近活跃</option>
            <option value="joined">最新加入</option>
          </AppSelect>
          <span class="toolbar__spacer" />
          <span class="filter-hint">{{ filtered.length }} 位会员</span>
        </div>
      </div>

      <div class="table-wrap">
        <table class="table members-table">
          <thead>
            <tr>
              <th>会员</th>
              <th>手机号</th>
              <th>等级</th>
              <th>订单数</th>
              <th>累计消费</th>
              <th>积分</th>
              <th>最近活跃</th>
              <th class="col-action">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="member in pageItems" :key="member.id" class="is-clickable" @click="openDetail(member)">
              <td>
                <div class="member-cell">
                  <span class="avatar-letter">{{ member.name.slice(0, 1) }}</span>
                  <div>
                    <p class="member-cell__name">
                      {{ member.name }}
                      <span v-for="tag in member.tags" :key="tag" class="tag tag--gold">{{ tag }}</span>
                    </p>
                    <span class="member-cell__sub">{{ member.city }}</span>
                  </div>
                </div>
              </td>
              <td class="num">{{ member.phone }}</td>
              <td>
                <span
                  class="tag"
                  :class="isHighLevel(member.level) ? 'tag--gold' : 'tag--outline'"
                >{{ member.level }}</span>
              </td>
              <td class="num">{{ member.ordersCount }}</td>
              <td class="cell-strong num">{{ fmtMoney(member.spent, 0) }}</td>
              <td class="num muted">{{ fmtNumber(member.points) }}</td>
              <td class="num muted">{{ member.lastActive }}</td>
              <td class="col-action" @click.stop>
                <button class="act" @click="openDetail(member)">查看</button>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="!pageItems.length" class="empty">
          <span class="empty__mark"><AppIcon name="member" :size="18" /></span>
          没有找到符合条件的会员
        </div>
      </div>

      <div class="panel-foot">
        <span>会员数据每日凌晨同步</span>
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="filtered.length"
          :sizes="[8, 12, 20]"
        />
      </div>
    </section>

    <AppDrawer
      v-model="detailOpen"
      title="会员详情"
      :subtitle="current ? `${current.id.toUpperCase()} · ${current.level}` : ''"
      eyebrow="MEMBER · 会员画像"
      :width="540"
    >
      <div v-if="current" class="member-detail">
        <div class="profile">
          <span class="profile__avatar">{{ current.name.slice(0, 1) }}</span>
          <div class="profile__info">
            <h3>{{ current.name }}</h3>
            <p class="num">{{ current.phone }} · {{ current.city }}</p>
            <div class="profile__tags">
              <span class="tag" :class="isHighLevel(current.level) ? 'tag--gold' : 'tag--outline'">
                {{ current.level }}
              </span>
              <span v-for="tag in current.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
        </div>

        <div class="profile-stats">
          <div><strong class="num">{{ current.ordersCount }}</strong><span>累计订单</span></div>
          <div><strong class="num">{{ fmtMoney(current.spent, 0) }}</strong><span>累计消费</span></div>
          <div><strong class="num">{{ fmtNumber(current.points) }}</strong><span>可用积分</span></div>
          <div><strong class="num">{{ current.lastActive.slice(5) }}</strong><span>最近活跃</span></div>
        </div>

        <section class="detail-block">
          <h4 class="detail-block__title">基础信息</h4>
          <dl class="info-list">
            <div><dt>会员编号</dt><dd class="num">{{ current.id.toUpperCase() }}</dd></div>
            <div><dt>加入时间</dt><dd class="num">{{ current.joinedAt }}</dd></div>
            <div><dt>所在城市</dt><dd>{{ current.city }}</dd></div>
            <div><dt>会员标签</dt><dd>{{ current.tags.length ? current.tags.join(' · ') : '—' }}</dd></div>
          </dl>
        </section>

        <section class="detail-block">
          <div class="detail-block__head">
            <h4 class="detail-block__title">收货地址</h4>
            <span class="muted">{{ (memberDetail?.addresses || []).length }} 个</span>
          </div>
          <ul v-if="memberDetail && memberDetail.addresses && memberDetail.addresses.length" class="member-addresses">
            <li v-for="addr in memberDetail.addresses" :key="addr.id">
              <div class="member-addresses__head">
                <strong>{{ addr.receiver }}</strong>
                <span class="num">{{ addr.phone }}</span>
                <span v-if="addr.isDefault" class="tag tag--gold">默认</span>
                <span class="tag tag--outline">{{ addr.tag }}</span>
              </div>
              <p>{{ addr.region }} {{ addr.detail }}</p>
            </li>
          </ul>
          <p v-else class="detail-empty">
            {{ detailLoading ? '正在加载地址…' : '该会员还没有保存收货地址。' }}
          </p>
        </section>

        <section class="detail-block">
          <div class="detail-block__head">
            <h4 class="detail-block__title">最近订单</h4>
            <span class="muted">近 3 笔</span>
          </div>
          <ul v-if="memberOrders.length" class="member-orders">
            <li v-for="order in memberOrders" :key="order.id">
              <div>
                <p class="num">{{ order.no }}</p>
                <span>{{ order.items[0].name }}<template v-if="order.items.length > 1"> 等 {{ order.items.length }} 件</template></span>
              </div>
              <div class="member-orders__right">
                <strong class="num">{{ fmtMoney(order.total, 0) }}</strong>
                <StatusTag type="order" :value="order.status" />
              </div>
            </li>
          </ul>
          <p v-else class="detail-empty">暂无订单记录，这位会员还没有完成第一单。</p>
        </section>

        <section class="detail-block member-note">
          <h4 class="detail-block__title">运营建议</h4>
          <p>
            {{ current.spent > 3000 ? '高价值会员，建议在换季上新时优先推送新品与专属券。' : current.ordersCount <= 1 ? '新会员，可通过新人礼与内容种草提升首单转化。' : '活跃会员，适合推荐复购券与搭配组合。' }}
          </p>
        </section>

        <p class="detail-updated">数据更新于 {{ fmtDate(new Date()) }} 04:00</p>
      </div>

      <template #footer>
        <button class="btn btn--ghost" @click="detailOpen = false">关闭</button>
      </template>
    </AppDrawer>
  </div>
</template>

<style scoped lang="scss">
.member-stats {
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 17px 22px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.member-stat {
  display: flex;
  align-items: baseline;
  gap: 7px;

  .eyebrow {
    margin-right: 3px;
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 24px;
    line-height: 1;
  }
}

.member-stat__label {
  font-size: 11px;
  color: var(--muted);
}

.member-stats__levels {
  display: flex;
  gap: 7px;
  margin-left: auto;
  flex-wrap: wrap;
}

.member-level-pill {
  font-size: 10.5px;
  color: #8a6a2f;
  background: var(--gold-soft);
  border-radius: 999px;
  padding: 4px 10px;
}

.members-filter {
  padding: 13px 22px;
  border-bottom: 1px solid var(--line);
  background: rgba(242, 236, 224, 0.22);
}

.members-filter .toolbar .search-box {
  width: 256px;
}

.filter-hint {
  font-size: 11.5px;
  color: var(--muted);
}

.members-table {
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

.member-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 190px;

  .avatar-letter {
    width: 34px;
    height: 34px;
    font-size: 14px;
    background: var(--surface-2);
  }
}

.member-cell__name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--ink);
  font-weight: 500;

  .tag {
    height: 17px;
    font-size: 9.5px;
    padding: 0 5px;
  }
}

.member-cell__sub {
  font-size: 10.5px;
  color: var(--muted);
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

/* 详情 */
.member-detail {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.profile {
  display: flex;
  align-items: center;
  gap: 14px;
}

.profile__avatar {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--surface-3), var(--gold-soft));
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--serif);
  font-size: 23px;
  color: var(--green);
  border: 1px solid var(--line);
}

.profile__info h3 {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 21px;
}

.profile__info p {
  font-size: 11.5px;
  color: var(--muted);
  margin-top: 2px;
}

.profile__tags {
  display: flex;
  gap: 6px;
  margin-top: 7px;
  flex-wrap: wrap;
}

.profile-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  background: var(--line);
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;

  div {
    background: var(--card);
    padding: 12px 10px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    align-items: center;
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 17px;
  }

  span {
    font-size: 10px;
    color: var(--muted);
  }
}

.detail-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-block + .detail-block {
  padding-top: 19px;
  border-top: 1px solid var(--line);
}

.detail-block__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-block__title {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 14.5px;
}

.info-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px 20px;
  padding: 13px 15px;
  border-radius: 9px;
  background: rgba(242, 236, 224, 0.4);

  dt {
    font-size: 10.5px;
    color: var(--muted);
  }

  dd {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--ink-2);
  }
}

.member-orders {
  display: flex;
  flex-direction: column;
  gap: 10px;

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border: 1px solid var(--line);
    border-radius: 8px;

    p {
      font-size: 11.5px;
      color: var(--ink);
    }

    span {
      font-size: 10.5px;
      color: var(--muted);
    }
  }
}

.member-orders__right {
  display: flex;
  align-items: center;
  gap: 10px;

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 14px;
  }
}

.member-addresses {
  display: flex;
  flex-direction: column;
  gap: 10px;

  li {
    padding: 10px 12px;
    border: 1px solid var(--line);
    border-radius: 8px;
  }

  p {
    margin-top: 6px;
    font-size: 11.5px;
    line-height: 1.6;
    color: var(--ink-2);
  }
}

.member-addresses__head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;

  strong {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink);
  }

  .num {
    font-size: 10.5px;
    color: var(--muted);
  }
}

.detail-empty {
  padding: 18px;
  border: 1px dashed var(--line-strong);
  border-radius: 8px;
  font-size: 11.5px;
  color: var(--muted);
  text-align: center;
}

.member-note p {
  font-size: 11.5px;
  line-height: 1.8;
  color: var(--ink-2);
  padding: 11px 13px;
  background: var(--green-soft);
  border-radius: 8px;
}

.detail-updated {
  font-size: 10px;
  color: var(--muted);
  text-align: right;
}

@media (max-width: 1100px) {
  .member-stats {
    gap: 20px;
  }

  .member-stats__levels {
    margin-left: 0;
  }
}
</style>
