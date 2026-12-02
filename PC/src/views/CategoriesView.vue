<script setup>
import { computed, ref } from 'vue'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppDrawer from '@/components/ui/AppDrawer.vue'
import StatusTag from '@/components/ui/StatusTag.vue'
import { fmtNumber } from '@/utils/format'

const mall = useMallStore()
const ui = useUiStore()

const editorOpen = ref(false)
const draft = ref(null)
const formError = ref('')

const orderedCategories = computed(() =>
  mall.categories.slice().sort((a, b) => a.sort - b.sort)
)

const goodsCount = (id) => mall.goods.filter((item) => item.category === id).length

const soldCount = (id) =>
  mall.goods.filter((item) => item.category === id).reduce((sum, item) => sum + item.sold, 0)

const coverLibrary = computed(() => {
  const list = ['/img/editorial.jpg', '/img/hero-1.jpg', '/img/hero-2.jpg', '/img/story.jpg']
  return [...list, ...mall.goods.map((item) => item.cover)].filter(
    (cover, index, arr) => arr.indexOf(cover) === index
  )
})

const openCreate = () => {
  draft.value = {
    id: '',
    name: '',
    en: '',
    desc: '',
    image: coverLibrary.value[0] || '',
    status: 'on',
    sort: mall.categories.length + 1
  }
  formError.value = ''
  editorOpen.value = true
}

const openEdit = (category) => {
  draft.value = JSON.parse(JSON.stringify(category))
  formError.value = ''
  editorOpen.value = true
}

const save = () => {
  const d = draft.value
  if (!d) return
  if (!d.name.trim()) {
    formError.value = '请填写分类名称'
    return
  }
  if (!d.image.trim()) {
    formError.value = '请填写分类图片'
    return
  }
  mall.saveCategory({
    ...d,
    name: d.name.trim(),
    en: d.en.trim().toUpperCase(),
    desc: d.desc.trim(),
    image: d.image.trim(),
    sort: Number(d.sort) || mall.categories.length + 1
  })
  editorOpen.value = false
  ui.toast(d.id ? '分类已更新' : '分类已创建')
}

const remove = async (category) => {
  if (goodsCount(category.id) > 0) {
    ui.toast(`「${category.name}」下仍有 ${goodsCount(category.id)} 款商品，暂不可删除`, 'error')
    return
  }
  const ok = await ui.confirm({
    title: '删除该分类？',
    message: `分类「${category.name}」将从首页导航中移除。`,
    confirmText: '删除',
    danger: true
  })
  if (!ok) return
  const result = await mall.removeCategory(category.id)
  if (!result.ok) {
    ui.toast(result.message, 'error')
    return
  }
  ui.toast('分类已删除')
}

const toggleStatus = (category) => {
  mall.saveCategory({ ...category, status: category.status === 'on' ? 'off' : 'on' })
  ui.toast(category.status === 'on' ? '分类已隐藏' : '分类已启用')
}

const move = (category, direction) => {
  mall.moveCategory(category.id, direction)
}
</script>

<template>
  <div class="page category-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">CATEGORIES · 分类管理</p>
        <h1 class="page-title">分类管理</h1>
        <p class="page-sub">分类将展示在小程序首页的横向导航与「发现好物」筛选中</p>
      </div>
      <div class="page-actions">
        <button class="btn btn--primary" @click="openCreate">
          <AppIcon name="plus" :size="14" />
          新增分类
        </button>
      </div>
    </header>

    <div class="category-bar panel">
      <div class="category-bar__stat">
        <span class="eyebrow">TOTAL</span>
        <strong class="num">{{ mall.categories.length }}</strong>
        <span>个分类</span>
      </div>
      <span class="category-bar__divider" />
      <div class="category-bar__stat">
        <span class="eyebrow">ON SALE</span>
        <strong class="num">{{ mall.categories.filter((item) => item.status === 'on').length }}</strong>
        <span>个已启用</span>
      </div>
      <span class="category-bar__divider" />
      <p class="category-bar__tip">
        <AppIcon name="info" :size="14" />
        建议保持 6 个以内，封面图推荐 320 × 320，使用卡片上的按钮编辑或排序。
      </p>
    </div>

    <div class="cat-grid">
      <article
        v-for="(category, index) in orderedCategories"
        :key="category.id"
        class="cat-card panel"
      >
        <div class="cat-card__cover">
          <img :src="category.image" :alt="category.name" />
          <div class="cat-card__shade" />
          <span class="cat-card__index num">{{ String(index + 1).padStart(2, '0') }}</span>
          <div class="cat-card__badge">
            <StatusTag type="goods" :value="category.status" />
          </div>
        </div>

        <div class="cat-card__body">
          <div class="cat-card__title">
            <div>
              <h3>{{ category.name }}</h3>
              <span class="cat-card__en">{{ category.en }}</span>
            </div>
            <div class="cat-card__sort">
              <button
                class="icon-btn"
                :disabled="index === 0"
                aria-label="上移"
                @click="move(category, 'up')"
              >
                <AppIcon name="chevronUp" :size="14" />
              </button>
              <button
                class="icon-btn"
                :disabled="index === orderedCategories.length - 1"
                aria-label="下移"
                @click="move(category, 'down')"
              >
                <AppIcon name="chevronDown" :size="14" />
              </button>
            </div>
          </div>

          <p class="cat-card__desc">{{ category.desc || '暂无分类描述' }}</p>

          <div class="cat-card__meta">
            <span><strong class="num">{{ goodsCount(category.id) }}</strong> 款商品</span>
            <span class="cat-card__sep">·</span>
            <span>累计售出 <strong class="num">{{ fmtNumber(soldCount(category.id)) }}</strong></span>
          </div>

          <div class="cat-card__actions">
            <button class="btn btn--soft btn--sm" @click="openEdit(category)">
              <AppIcon name="edit" :size="12" /> 编辑
            </button>
            <button class="btn btn--text" @click="toggleStatus(category)">
              {{ category.status === 'on' ? '隐藏' : '启用' }}
            </button>
            <button class="btn--text cat-card__remove" @click="remove(category)">删除</button>
          </div>
        </div>
      </article>

      <button class="cat-add" @click="openCreate">
        <span class="cat-add__icon"><AppIcon name="plus" :size="18" /></span>
        <strong>新增分类</strong>
        <span>为新的山野物产建立入口</span>
      </button>
    </div>

    <AppDrawer
      v-model="editorOpen"
      :title="draft?.id ? '编辑分类' : '新增分类'"
      eyebrow="CATEGORY · 分类信息"
      :subtitle="draft?.id ? draft.name : '填写基础信息后会展示在小程序首页'"
      :width="480"
    >
      <form v-if="draft" class="cat-form" @submit.prevent="save">
        <div class="cover-preview">
          <img v-if="draft.image" :src="draft.image" alt="分类封面" />
          <span v-else class="cover-preview__empty"><AppIcon name="image" :size="20" />分类封面</span>
        </div>

        <div class="cover-library">
          <p class="cover-library__label">从素材库选择封面</p>
          <div class="cover-library__list">
            <button
              v-for="cover in coverLibrary"
              :key="cover"
              type="button"
              class="cover-thumb"
              :class="{ 'is-active': draft.image === cover }"
              @click="draft.image = cover"
            >
              <img :src="cover" alt="" />
            </button>
          </div>
        </div>

        <div class="form-grid">
          <label class="field">
            <span class="field__label">分类名称 <em>*</em></span>
            <input v-model="draft.name" class="input" placeholder="例如：茶事" />
          </label>
          <label class="field">
            <span class="field__label">英文名</span>
            <input v-model="draft.en" class="input" placeholder="TEA" />
          </label>
          <label class="field span-2">
            <span class="field__label">分类描述</span>
            <input v-model="draft.desc" class="input" placeholder="一句话描述这个分类的气质" />
          </label>
          <label class="field span-2">
            <span class="field__label">封面图地址</span>
            <input v-model="draft.image" class="input" placeholder="/img/g001.jpg" />
          </label>
          <label class="field">
            <span class="field__label">排序值</span>
            <input v-model.number="draft.sort" class="input" type="number" min="1" />
          </label>
          <div class="field switch-inline">
            <span class="field__label">显示状态</span>
            <label class="switch">
              <input
                type="checkbox"
                aria-label="分类显示状态"
                :checked="draft.status === 'on'"
                @change="draft.status = draft.status === 'on' ? 'off' : 'on'"
              />
              <span class="switch__track" />
            </label>
          </div>
        </div>

        <p v-if="formError" class="form-error">{{ formError }}</p>
      </form>

      <template #footer>
        <button class="btn btn--ghost" @click="editorOpen = false">取消</button>
        <button class="btn btn--primary" @click="save">
          <AppIcon name="check" :size="14" />
          保存分类
        </button>
      </template>
    </AppDrawer>
  </div>
</template>

<style scoped lang="scss">
.category-bar {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 16px 22px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.category-bar__stat {
  display: flex;
  align-items: baseline;
  gap: 6px;

  .eyebrow {
    margin-right: 2px;
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 24px;
    line-height: 1;
  }

  span {
    font-size: 11.5px;
    color: var(--muted);
  }
}

.category-bar__divider {
  width: 1px;
  height: 22px;
  background: var(--line);
}

.category-bar__tip {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  color: var(--muted);
  margin-left: auto;
}

.cat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.cat-card {
  overflow: hidden;
  transition: border-color 0.18s, transform 0.18s, box-shadow 0.18s;

  &:hover {
    border-color: var(--line-strong);
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }
}

.cat-card__cover {
  position: relative;
  aspect-ratio: 16 / 8.4;
  overflow: hidden;
  background: var(--surface-2);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s var(--ease);
  }

  &:hover img {
    transform: scale(1.04);
  }
}

.cat-card__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(29, 34, 28, 0.06) 30%, rgba(29, 34, 28, 0.42) 100%);
}

.cat-card__index {
  position: absolute;
  left: 14px;
  bottom: 10px;
  font-family: var(--serif);
  font-size: 17px;
  color: rgba(247, 242, 232, 0.92);
  letter-spacing: 0.08em;
}

.cat-card__badge {
  position: absolute;
  top: 11px;
  right: 11px;

  .tag {
    background: rgba(253, 251, 246, 0.9);
    backdrop-filter: blur(4px);
  }
}

.cat-card__body {
  padding: 15px 18px 14px;
}

.cat-card__title {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;

  h3 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 19px;
    line-height: 1.3;
  }
}

.cat-card__en {
  font-size: 9.5px;
  letter-spacing: 0.17em;
  color: var(--muted);
}

.cat-card__sort {
  display: flex;
  gap: 1px;

  .icon-btn {
    width: 24px;
    height: 24px;
    border-radius: 6px;

    &:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
  }
}

.cat-card__desc {
  margin-top: 7px;
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.6;
  min-height: 36px;
}

.cat-card__meta {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 9px;
  font-size: 11px;
  color: var(--muted);

  strong {
    color: var(--ink-2);
    font-weight: 500;
  }
}

.cat-card__sep {
  opacity: 0.5;
}

.cat-card__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}

.cat-card__remove {
  color: var(--muted);

  &:hover {
    color: var(--clay);
  }
}

.cat-add {
  grid-column: 1 / -1;
  min-height: 88px;
  padding: 0 24px;
  border: 1px dashed var(--line-strong);
  border-radius: var(--r-lg);
  background: rgba(253, 251, 246, 0.4);
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  color: var(--muted);
  transition: border-color 0.18s, background 0.18s, color 0.18s;

  strong {
    font-family: var(--serif);
    font-size: 15px;
    font-weight: 400;
    color: var(--ink-2);
  }

  span {
    font-size: 11px;
  }

  &::after {
    content: '→';
    margin-left: auto;
    font-size: 14px;
    color: var(--muted);
    transition: transform 0.18s, color 0.18s;
  }

  &:hover {
    border-color: var(--green);
    background: var(--green-soft);
    color: var(--green);
  }

  &:hover::after {
    transform: translateX(3px);
    color: var(--green);
  }
}

.cat-add__icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--line-strong);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 抽屉 */
.cat-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.cover-preview {
  width: 100%;
  aspect-ratio: 16 / 7;
  border-radius: 11px;
  overflow: hidden;
  border: 1px dashed var(--line-strong);
  background: var(--surface-2);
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
  gap: 6px;
  font-size: 11px;
  color: var(--muted);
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
  width: 46px;
  height: 46px;
  border-radius: 7px;
  overflow: hidden;
  border: 1px solid var(--line);
  flex-shrink: 0;
  opacity: 0.78;
  transition: opacity 0.14s, border-color 0.14s;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &:hover {
    opacity: 1;
  }

  &.is-active {
    border-color: var(--green);
    box-shadow: 0 0 0 2px rgba(31, 58, 46, 0.12);
    opacity: 1;
  }
}

.switch-inline {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 36px;
}

.form-error {
  padding: 9px 12px;
  border-radius: 7px;
  background: var(--clay-soft);
  color: var(--clay);
  font-size: 12px;
}

@media (max-width: 1280px) {
  .cat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .cat-grid {
    grid-template-columns: 1fr;
  }

  .category-bar__tip {
    margin-left: 0;
  }
}
</style>
