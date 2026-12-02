<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppDrawer from '@/components/ui/AppDrawer.vue'
import Pagination from '@/components/ui/Pagination.vue'
import StatusTag from '@/components/ui/StatusTag.vue'
import { downloadCsv, fmtMoney, fmtNumber } from '@/utils/format'

const route = useRoute()
const mall = useMallStore()
const ui = useUiStore()

/* ---------------- 筛选与分页 ---------------- */
const tab = ref('all')
const keyword = ref('')
const category = ref('all')
const sort = ref('default')
const page = ref(1)
const pageSize = ref(8)
const selected = ref([])

const tabs = computed(() => [
  { key: 'all', label: '全部商品', count: mall.goods.length },
  { key: 'on', label: '在售', count: mall.goods.filter((item) => item.status === 'on').length },
  { key: 'off', label: '已下架', count: mall.goods.filter((item) => item.status === 'off').length },
  { key: 'low', label: '库存预警', count: mall.lowStockGoods.length }
])

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  let list = mall.goods.filter((item) => {
    if (tab.value === 'on' && item.status !== 'on') return false
    if (tab.value === 'off' && item.status !== 'off') return false
    if (tab.value === 'low' && !(item.status === 'on' && item.stock <= mall.settings.notice.lowStockValue)) return false
    if (category.value !== 'all' && item.category !== category.value) return false
    if (
      kw &&
      !item.name.toLowerCase().includes(kw) &&
      !item.en.toLowerCase().includes(kw) &&
      !item.subtitle.toLowerCase().includes(kw) &&
      !item.tags.some((tag) => tag.toLowerCase().includes(kw))
    )
      return false
    return true
  })

  if (sort.value === 'sales') list = list.slice().sort((a, b) => b.sold - a.sold)
  if (sort.value === 'priceAsc') list = list.slice().sort((a, b) => a.price - b.price)
  if (sort.value === 'priceDesc') list = list.slice().sort((a, b) => b.price - a.price)
  if (sort.value === 'stockAsc') list = list.slice().sort((a, b) => a.stock - b.stock)
  if (sort.value === 'default') list = list.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return list
})

const pageItems = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
)

const allChecked = computed(
  () => pageItems.value.length > 0 && pageItems.value.every((item) => selected.value.includes(item.id))
)

watch([keyword, category, sort, tab], () => {
  page.value = 1
  selected.value = []
})

watch(
  () => route.query,
  (query) => {
    if (query.keyword) keyword.value = String(query.keyword)
    if (query.stock === 'low') tab.value = 'low'
    if (query.status === 'on' || query.status === 'off') tab.value = query.status
    if (query.category) category.value = String(query.category)
  },
  { immediate: true }
)

const toggleRow = (id) => {
  const index = selected.value.indexOf(id)
  if (index > -1) selected.value.splice(index, 1)
  else selected.value.push(id)
}

const toggleAll = () => {
  if (allChecked.value) {
    const ids = pageItems.value.map((item) => item.id)
    selected.value = selected.value.filter((id) => !ids.includes(id))
  } else {
    const ids = pageItems.value.map((item) => item.id)
    selected.value = Array.from(new Set([...selected.value, ...ids]))
  }
}

const clearSelection = () => {
  selected.value = []
}

const batchStatus = (status) => {
  if (!selected.value.length) return
  mall.setGoodsStatus(selected.value, status)
  ui.toast(`已将 ${selected.value.length} 款商品${status === 'on' ? '上架' : '下架'}`)
  clearSelection()
}

const batchRemove = async () => {
  if (!selected.value.length) return
  const count = selected.value.length
  const ok = await ui.confirm({
    title: `删除 ${count} 款商品？`,
    message: '删除后商品将从店铺中移除，历史订单不受影响。',
    detail: pageItems.value
      .filter((item) => selected.value.includes(item.id))
      .map((item) => item.name)
      .join('、'),
    confirmText: '确认删除',
    danger: true
  })
  if (!ok) return
  mall.removeGoods(selected.value)
  clearSelection()
  page.value = 1
  ui.toast(`已删除 ${count} 款商品`)
}

const removeOne = async (good) => {
  const ok = await ui.confirm({
    title: '删除该商品？',
    message: `「${good.name}」将从店铺中移除。`,
    confirmText: '删除',
    danger: true
  })
  if (!ok) return
  mall.removeGoods([good.id])
  selected.value = selected.value.filter((id) => id !== good.id)
  ui.toast('商品已删除')
}

const toggleStatus = (good) => {
  const next = good.status === 'on' ? 'off' : 'on'
  mall.setGoodsStatus([good.id], next)
  ui.toast(next === 'on' ? '商品已上架' : '商品已下架')
}

const exportGoods = () => {
  const rows = filtered.value.map((item) => [
    item.id,
    item.name,
    item.en,
    mall.categoryMap[item.category]?.name || '—',
    item.price,
    item.stock,
    item.sold,
    item.status === 'on' ? '在售' : '已下架'
  ])
  downloadCsv(
    '拾野-商品列表.csv',
    ['商品编号', '商品名称', '英文名', '分类', '售价', '库存', '累计销量', '状态'],
    rows
  )
  ui.toast('商品列表已导出')
}

/* ---------------- 编辑器 ---------------- */
const editorOpen = ref(false)
const draft = ref(null)
const tagsText = ref('')
const introText = ref('')
const formError = ref('')

const isEdit = computed(() => Boolean(draft.value?.id))

const coverLibrary = computed(() => mall.goods.map((item) => item.cover).filter(Boolean))

const openCreate = () => {
  draft.value = {
    id: '',
    name: '',
    en: '',
    subtitle: '',
    category: mall.categories[0]?.id || '',
    price: '',
    originPrice: '',
    status: 'on',
    cover: '/img/g001.jpg',
    images: ['/img/g001.jpg'],
    specs: [{ name: '', stock: 0 }],
    intro: [],
    params: [],
    tags: []
  }
  tagsText.value = ''
  introText.value = ''
  formError.value = ''
  editorOpen.value = true
}

const openEdit = (good) => {
  draft.value = JSON.parse(JSON.stringify(good))
  tagsText.value = (good.tags || []).join('、')
  introText.value = (good.intro || []).join('\n')
  formError.value = ''
  editorOpen.value = true
}

const secondaryImage = computed({
  get: () => draft.value?.images?.[1] || '',
  set: (value) => {
    if (!draft.value) return
    const images = draft.value.images?.slice() || []
    images[0] = draft.value.cover
    images[1] = value
    draft.value.images = images.filter(Boolean)
  }
})

const chooseCover = (cover) => {
  if (!draft.value) return
  draft.value.cover = cover
  const images = draft.value.images?.slice() || []
  images[0] = cover
  draft.value.images = images.filter(Boolean)
}

const addSpec = () => draft.value?.specs.push({ name: '', stock: 0 })
const removeSpec = (index) => {
  if (!draft.value || draft.value.specs.length <= 1) return
  draft.value.specs.splice(index, 1)
}
const addParam = () => draft.value?.params.push({ label: '', value: '' })
const removeParam = (index) => draft.value?.params.splice(index, 1)

const save = () => {
  const d = draft.value
  if (!d) return
  const name = d.name.trim()
  if (!name) {
    formError.value = '请填写商品名称'
    return
  }
  const price = Number(d.price)
  if (!(price > 0)) {
    formError.value = '售价需大于 0'
    return
  }
  const specs = (d.specs || []).filter((item) => item.name.trim())
  if (!specs.length) {
    formError.value = '请至少填写一条商品规格'
    return
  }
  if (specs.some((item) => Number(item.stock) < 0)) {
    formError.value = '规格库存不能为负数'
    return
  }

  mall.saveGoods({
    ...d,
    name,
    en: d.en.trim(),
    subtitle: d.subtitle.trim(),
    price,
    originPrice: Number(d.originPrice) || 0,
    tags: tagsText.value
      .split(/[，,、]/)
      .map((tag) => tag.trim())
      .filter(Boolean),
    intro: introText.value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    params: (d.params || []).filter((item) => item.label.trim() && item.value.trim()),
    specs: specs.map((item) => ({ name: item.name.trim(), stock: Number(item.stock) || 0 })),
    images: [d.cover, ...(d.images || []).slice(1)].filter(Boolean)
  })
  editorOpen.value = false
  ui.toast(isEdit.value ? '商品信息已更新' : '商品已创建')
}

onMounted(() => {
  if (route.query.keyword) keyword.value = String(route.query.keyword)
})
</script>

<template>
  <div class="page goods-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">CATALOG · 商品管理</p>
        <h1 class="page-title">商品管理</h1>
        <p class="page-sub">
          共 {{ mall.goods.length }} 款商品 · {{ mall.onSaleGoods }} 款在售 ·
          {{ mall.lowStockGoods.length }} 款库存偏低
        </p>
      </div>
      <div class="page-actions">
        <button class="btn btn--ghost" @click="exportGoods">
          <AppIcon name="download" :size="14" />
          导出
        </button>
        <button class="btn btn--primary" @click="openCreate">
          <AppIcon name="plus" :size="14" />
          新增商品
        </button>
      </div>
    </header>

    <section class="panel">
      <div class="goods-tabs">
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
      </div>

      <div class="goods-filter">
        <div class="toolbar">
          <div class="search-box">
            <AppIcon name="search" :size="14" />
            <input v-model="keyword" class="input" placeholder="搜索商品名称 / 标签" />
          </div>
          <AppSelect v-model="category" class="select">
            <option value="all">全部分类</option>
            <option v-for="item in mall.categories" :key="item.id" :value="item.id">
              {{ item.name }}
            </option>
          </AppSelect>
          <AppSelect v-model="sort" class="select">
            <option value="default">最新创建</option>
            <option value="sales">销量优先</option>
            <option value="priceAsc">价格从低到高</option>
            <option value="priceDesc">价格从高到低</option>
            <option value="stockAsc">库存从少到多</option>
          </AppSelect>

          <span class="toolbar__spacer" />

          <template v-if="selected.length">
            <span class="selected-tip">已选 {{ selected.length }} 项</span>
            <button class="btn btn--soft btn--sm" @click="batchStatus('on')">批量上架</button>
            <button class="btn btn--soft btn--sm" @click="batchStatus('off')">批量下架</button>
            <button class="btn btn--ghost btn--sm batch-delete" @click="batchRemove">删除</button>
            <button class="btn--text" @click="clearSelection">取消</button>
          </template>
        </div>
      </div>

      <div class="table-wrap">
        <table class="table goods-table">
          <thead>
            <tr>
              <th class="col-check">
                <label class="check">
                  <input type="checkbox" :checked="allChecked" aria-label="全选当前页商品" @change="toggleAll" />
                  <span class="check__box"><AppIcon name="check" :size="10" :stroke="2.6" /></span>
                </label>
              </th>
              <th>商品</th>
              <th>分类</th>
              <th>售价</th>
              <th>库存</th>
              <th>销量</th>
              <th>状态</th>
              <th class="col-action">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="good in pageItems" :key="good.id" :class="{ 'is-selected': selected.includes(good.id) }">
              <td class="col-check">
                <label class="check">
                  <input
                    type="checkbox"
                    :checked="selected.includes(good.id)"
                    :aria-label="`选择 ${good.name}`"
                    @change="toggleRow(good.id)"
                  />
                  <span class="check__box"><AppIcon name="check" :size="10" :stroke="2.6" /></span>
                </label>
              </td>
              <td>
                <div class="goods-cell">
                  <img :src="good.cover || '/img/g001.jpg'" :alt="good.name" />
                  <div class="goods-cell__text">
                    <p class="goods-cell__name">{{ good.name }}</p>
                    <p class="goods-cell__sub">{{ good.en || 'SHIYE' }} · {{ good.specs.length }} 个规格</p>
                  </div>
                </div>
              </td>
              <td>
                <span class="tag tag--outline">{{ mall.categoryMap[good.category]?.name || '未分类' }}</span>
              </td>
              <td>
                <div class="table-meta">
                  <span class="cell-strong num">{{ fmtMoney(good.price, 0) }}</span>
                  <span v-if="good.originPrice" class="sub num">原价 {{ fmtMoney(good.originPrice, 0) }}</span>
                </div>
              </td>
              <td>
                <span
                  class="num stock"
                  :class="{ 'stock--low': good.stock <= mall.settings.notice.lowStockValue, 'stock--out': good.stock <= 0 }"
                >
                  {{ good.stock }}
                </span>
                <span v-if="good.stock <= mall.settings.notice.lowStockValue" class="stock-hint">偏低</span>
              </td>
              <td class="num">{{ fmtNumber(good.sold) }}</td>
              <td><StatusTag type="goods" :value="good.status" /></td>
              <td class="col-action">
                <div class="cell-actions">
                  <button class="act" @click="openEdit(good)">编辑</button>
                  <button class="act" @click="toggleStatus(good)">
                    {{ good.status === 'on' ? '下架' : '上架' }}
                  </button>
                  <button class="act act--danger" @click="removeOne(good)">删除</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="!pageItems.length" class="empty">
          <span class="empty__mark"><AppIcon name="goods" :size="18" /></span>
          没有符合条件的商品，试着调整筛选条件
        </div>
      </div>

      <div class="panel-foot">
        <span>库存低于 {{ mall.settings.notice.lowStockValue }} 件时标记为预警</span>
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="filtered.length"
          :sizes="[8, 12, 20]"
        />
      </div>
    </section>

    <AppDrawer
      v-model="editorOpen"
      :title="isEdit ? '编辑商品' : '新增商品'"
      :subtitle="isEdit ? draft?.name : '完善信息后即可上架到小程序商城'"
      eyebrow="PRODUCT · 商品信息"
      :width="580"
    >
      <form v-if="draft" class="goods-form" @submit.prevent="save">
        <section class="form-section">
          <h3 class="form-section__title">基本信息</h3>
          <div class="form-grid">
            <label class="field span-2">
              <span class="field__label">商品名称 <em>*</em></span>
              <input v-model="draft.name" class="input" placeholder="例如：粗陶侧把壶" />
            </label>
            <label class="field">
              <span class="field__label">英文名</span>
              <input v-model="draft.en" class="input" placeholder="SIDE-HANDLE TEAPOT" />
            </label>
            <label class="field">
              <span class="field__label">所属分类 <em>*</em></span>
              <AppSelect v-model="draft.category" class="select">
                <option v-for="item in mall.categories" :key="item.id" :value="item.id">
                  {{ item.name }} · {{ item.en }}
                </option>
              </AppSelect>
            </label>
            <label class="field span-2">
              <span class="field__label">副标题</span>
              <input v-model="draft.subtitle" class="input" placeholder="手作粗陶 · 一壶两杯 · 附赠茶巾" />
            </label>
            <label class="field">
              <span class="field__label">售价（元） <em>*</em></span>
              <input v-model="draft.price" class="input" type="number" min="0" step="1" />
            </label>
            <label class="field">
              <span class="field__label">原价（元）</span>
              <input v-model="draft.originPrice" class="input" type="number" min="0" step="1" />
            </label>
            <label class="field span-2">
              <span class="field__label">商品标签</span>
              <input v-model="tagsText" class="input" placeholder="用逗号分隔，例如：手作、秋日限定" />
            </label>
            <div class="field span-2 switch-field">
              <div>
                <span class="field__label">上架状态</span>
                <p class="field__hint">下架后商品不在小程序中展示，购物车中的商品不受影响</p>
              </div>
              <label class="switch">
                <input type="checkbox" aria-label="商品上架状态" :checked="draft.status === 'on'" @change="draft.status = draft.status === 'on' ? 'off' : 'on'" />
                <span class="switch__track" />
              </label>
            </div>
          </div>
        </section>

        <section class="form-section">
          <h3 class="form-section__title">商品图片</h3>
          <div class="cover-row">
            <div class="cover-preview">
              <img v-if="draft.cover" :src="draft.cover" alt="封面预览" />
              <span v-else class="cover-preview__empty"><AppIcon name="image" :size="18" />封面</span>
            </div>
            <div class="cover-fields">
              <label class="field">
                <span class="field__label">封面图地址</span>
                <input v-model="draft.cover" class="input" placeholder="/img/g001.jpg" @input="chooseCover(draft.cover)" />
              </label>
              <label class="field">
                <span class="field__label">副图地址</span>
                <input v-model="secondaryImage" class="input" placeholder="/img/g001-2.jpg" />
              </label>
            </div>
          </div>
          <div class="cover-library">
            <p class="cover-library__label">从素材库选择</p>
            <div class="cover-library__list">
              <button
                v-for="cover in coverLibrary"
                :key="cover"
                type="button"
                class="cover-thumb"
                :class="{ 'is-active': draft.cover === cover }"
                @click="chooseCover(cover)"
              >
                <img :src="cover" alt="" />
              </button>
            </div>
          </div>
        </section>

        <section class="form-section">
          <div class="form-section__head">
            <h3 class="form-section__title">规格与库存</h3>
            <button type="button" class="btn--text" @click="addSpec">
              <AppIcon name="plus" :size="12" /> 添加规格
            </button>
          </div>
          <div class="spec-list">
            <div v-for="(spec, index) in draft.specs" :key="index" class="spec-row">
              <input v-model="spec.name" class="input" placeholder="规格名称，例如：燕麦白 · 一壶两杯" />
              <input v-model.number="spec.stock" class="input spec-row__stock" type="number" min="0" placeholder="库存" />
              <button
                type="button"
                class="icon-btn spec-row__remove"
                :disabled="draft.specs.length <= 1"
                aria-label="删除规格"
                @click="removeSpec(index)"
              >
                <AppIcon name="minus" :size="14" />
              </button>
            </div>
          </div>
          <p class="field__hint">库存合计 {{ draft.specs.reduce((sum, item) => sum + (Number(item.stock) || 0), 0) }} 件</p>
        </section>

        <section class="form-section">
          <div class="form-section__head">
            <h3 class="form-section__title">商品参数</h3>
            <button type="button" class="btn--text" @click="addParam">
              <AppIcon name="plus" :size="12" /> 添加参数
            </button>
          </div>
          <div class="param-list">
            <div v-for="(param, index) in draft.params" :key="index" class="param-row">
              <input v-model="param.label" class="input" placeholder="参数名，例如：材质" />
              <input v-model="param.value" class="input" placeholder="参数值，例如：高温粗陶" />
              <button type="button" class="icon-btn" aria-label="删除参数" @click="removeParam(index)">
                <AppIcon name="minus" :size="14" />
              </button>
            </div>
            <p v-if="!draft.params.length" class="field__hint">暂无参数，可补充材质、尺寸、产地等信息</p>
          </div>
        </section>

        <section class="form-section">
          <h3 class="form-section__title">商品介绍</h3>
          <label class="field">
            <span class="field__label">介绍文案</span>
            <textarea v-model="introText" class="textarea" rows="5" placeholder="每行一段，将展示在商品详情页" />
          </label>
        </section>

        <p v-if="formError" class="form-error">{{ formError }}</p>
      </form>

      <template #footer>
        <button class="btn btn--ghost" @click="editorOpen = false">取消</button>
        <button class="btn btn--primary" @click="save">
          <AppIcon name="check" :size="14" />
          {{ isEdit ? '保存修改' : '创建商品' }}
        </button>
      </template>
    </AppDrawer>
  </div>
</template>

<style scoped lang="scss">
.goods-tabs {
  padding: 0 22px;
}

.goods-filter {
  padding: 13px 22px;
  border-bottom: 1px solid var(--line);
  background: rgba(242, 236, 224, 0.22);
}

.goods-filter .toolbar .search-box {
  width: 244px;
}

.selected-tip {
  font-size: 11.5px;
  color: var(--muted);
}

.batch-delete {
  border-color: rgba(182, 92, 63, 0.4);
  color: var(--clay);

  &:hover {
    background: var(--clay-soft);
    border-color: var(--clay);
    color: var(--clay);
  }
}

.goods-table {
  th:first-child,
  td:first-child {
    padding-left: 22px;
  }

  th:last-child,
  td:last-child {
    padding-right: 22px;
  }
}

.goods-cell__text {
  min-width: 0;
}

.goods-cell__name {
  font-size: 13px;
  color: var(--ink);
  font-weight: 500;
  line-height: 1.4;
}

.goods-cell__sub {
  font-size: 11px;
  color: var(--muted);
}

.stock {
  color: var(--ink);
  font-weight: 500;
}

.stock--low {
  color: var(--clay);
}

.stock-hint {
  margin-left: 5px;
  font-size: 10px;
  color: var(--clay);
  background: var(--clay-soft);
  border-radius: 4px;
  padding: 1px 4px;
}

.col-action {
  text-align: right;
}

.act {
  color: var(--ink-2);
  font-size: 12px;
  transition: color 0.14s;

  &:hover {
    color: var(--green);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

.act--danger:hover {
  color: var(--clay);
}

/* 抽屉表单 */
.goods-form {
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.form-section + .form-section {
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.form-section__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.form-section__title {
  font-family: var(--serif);
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0.03em;
  color: var(--ink);
}

.switch-field {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 12px 13px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: rgba(253, 251, 246, 0.6);
}

.cover-row {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.cover-preview {
  width: 86px;
  height: 86px;
  border-radius: 10px;
  border: 1px dashed var(--line-strong);
  background: var(--surface-2);
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.cover-preview__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  font-size: 10.5px;
  color: var(--muted);
}

.cover-fields {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.cover-library__label {
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 8px;
}

.cover-library__list {
  display: flex;
  gap: 7px;
  overflow-x: auto;
  padding-bottom: 3px;
}

.cover-thumb {
  width: 44px;
  height: 44px;
  border-radius: 7px;
  overflow: hidden;
  border: 1px solid var(--line);
  flex-shrink: 0;
  opacity: 0.8;
  transition: opacity 0.14s, border-color 0.14s, transform 0.14s;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &:hover {
    opacity: 1;
    transform: translateY(-1px);
  }

  &.is-active {
    border-color: var(--green);
    box-shadow: 0 0 0 2px rgba(31, 58, 46, 0.12);
    opacity: 1;
  }
}

.spec-list,
.param-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.spec-row,
.param-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 104px 30px;
  gap: 8px;
  align-items: center;

  .icon-btn {
    color: var(--muted);

    &:hover {
      color: var(--clay);
      background: var(--clay-soft);
    }

    &:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
  }
}

.param-row {
  grid-template-columns: 128px minmax(0, 1fr) 30px;
}

.spec-row__stock {
  text-align: right;
}

.form-error {
  padding: 9px 12px;
  border-radius: 7px;
  background: var(--clay-soft);
  color: var(--clay);
  font-size: 12px;
}

@media (max-width: 860px) {
  .goods-filter .toolbar .search-box {
    width: 100%;
  }

  .cover-row {
    flex-direction: column;
  }
}
</style>
