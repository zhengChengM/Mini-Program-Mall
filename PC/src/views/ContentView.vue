<script setup>
import { computed, ref } from 'vue'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import AppIcon from '@/components/ui/AppIcon.vue'
import PhonePreview from '@/components/preview/PhonePreview.vue'

const mall = useMallStore()
const ui = useUiStore()

const clone = (value) => JSON.parse(JSON.stringify(value))
const draft = ref(clone(mall.content))

const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(mall.content))

const imageOptions = [
  { value: '/img/hero-1.jpg', label: '山野茶席 · 竖图' },
  { value: '/img/hero-2.jpg', label: '秋日围巾 · 竖图' },
  { value: '/img/editorial.jpg', label: '秋日专题 · 横图' },
  { value: '/img/story.jpg', label: '品牌故事' },
  { value: '/img/gift.jpg', label: '送礼指南' },
  { value: '/img/g001.jpg', label: '粗陶侧把壶' },
  { value: '/img/g003.jpg', label: '白桦林蜡烛' },
  { value: '/img/g010.jpg', label: '云朵羊绒围巾' },
  { value: '/img/g014.jpg', label: '秋日桂花乌龙' }
]

const avatarOptions = [
  { value: '/img/talent-1.jpg', label: '阿野' },
  { value: '/img/talent-2.jpg', label: '林见' },
  { value: '/img/talent-3.jpg', label: '苏禾' },
  { value: '/img/avatar-default.jpg', label: '默认头像' }
]

const pickerGoods = computed(() => mall.goods)

const toggleFeatured = (id) => {
  const index = draft.value.featured.indexOf(id)
  if (index > -1) {
    draft.value.featured.splice(index, 1)
    return
  }
  if (draft.value.featured.length >= 3) {
    ui.toast('「本周精选」最多选择 3 款商品', 'error')
    return
  }
  draft.value.featured.push(id)
}

const featuredIndex = (id) => draft.value.featured.indexOf(id) + 1

const save = async () => {
  if (!draft.value.heroes.some((item) => item.enabled)) {
    ui.toast('请至少启用一张轮播图', 'error')
    return
  }
  await mall.saveContent(draft.value)
  draft.value = clone(mall.content)
  ui.toast('首页已发布，小程序端将同步更新')
}

const reset = () => {
  draft.value = clone(mall.content)
  ui.toast('已还原为线上版本', 'info')
}

const addTalent = () => {
  if (draft.value.talents.length >= 3) {
    ui.toast('首页最多展示 3 位达人', 'error')
    return
  }
  draft.value.talents.push({
    id: `t${Date.now().toString().slice(-4)}`,
    name: '新达人',
    role: '山野好友',
    avatar: '/img/avatar-default.jpg',
    quote: '写下他/她与山野有关的一句话。',
    desc: '',
    goodsId: mall.goods[0]?.id || '',
    enabled: true
  })
}

const removeTalent = (index) => {
  draft.value.talents.splice(index, 1)
}
</script>

<template>
  <div class="page content-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">CONTENT · 首页装修</p>
        <h1 class="page-title">首页装修</h1>
        <p class="page-sub">
          编辑小程序首页的轮播、精选与达人内容
          <span class="dirty-dot" v-if="dirty">· 有未保存的更改</span>
        </p>
      </div>
      <div class="page-actions">
        <span class="updated-at">上次发布 {{ mall.content.updatedAt }}</span>
        <button class="btn btn--ghost" :disabled="!dirty" @click="reset">撤销更改</button>
        <button class="btn btn--primary" :disabled="!dirty" @click="save">
          <AppIcon name="check" :size="14" />
          保存并发布
        </button>
      </div>
    </header>

    <div class="content-grid">
      <div class="content-editor">
        <!-- 轮播图 -->
        <section class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">首页轮播</h2>
              <p class="panel-sub">建议 2 张，已启用 {{ draft.heroes.filter((h) => h.enabled).length }} 张</p>
            </div>
            <span class="tag tag--outline">{{ draft.heroes.length }} 张</span>
          </div>

          <div class="hero-editor-list">
            <article v-for="hero in draft.heroes" :key="hero.id" class="hero-editor">
              <div class="hero-editor__img">
                <img :src="hero.image" alt="" />
                <label class="hero-editor__toggle">
                  <input
                    type="checkbox"
                    :checked="hero.enabled"
                    @change="hero.enabled = !hero.enabled"
                  />
                  <span>{{ hero.enabled ? '已启用' : '已停用' }}</span>
                </label>
              </div>

              <div class="hero-editor__fields">
                <div class="form-grid">
                  <label class="field">
                    <span class="field__label">眉标文案</span>
                    <input v-model="hero.eyebrow" class="input" placeholder="AUTUMN 2026 · 秋日拾野" />
                  </label>
                  <label class="field">
                    <span class="field__label">按钮文案</span>
                    <input v-model="hero.cta" class="input" placeholder="逛逛本季精选" />
                  </label>
                  <label class="field span-2">
                    <span class="field__label">主标题（换行请按 Enter）</span>
                    <textarea v-model="hero.title" class="textarea hero-title-input" rows="2" />
                  </label>
                  <label class="field span-2">
                    <span class="field__label">副标题</span>
                    <input v-model="hero.desc" class="input" />
                  </label>
                  <label class="field">
                    <span class="field__label">背景图</span>
                    <AppSelect v-model="hero.image" class="select">
                      <option v-for="image in imageOptions" :key="image.value" :value="image.value">
                        {{ image.label }}
                      </option>
                    </AppSelect>
                  </label>
                  <label class="field">
                    <span class="field__label">跳转商品</span>
                    <AppSelect v-model="hero.goodsId" class="select">
                      <option v-for="good in mall.goods" :key="good.id" :value="good.id">
                        {{ good.name }}
                      </option>
                    </AppSelect>
                  </label>
                </div>
              </div>
            </article>
          </div>
        </section>

        <!-- 服务承诺 -->
        <section class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">服务承诺</h2>
              <p class="panel-sub">展示在轮播图下方的三句短语</p>
            </div>
          </div>
          <div class="panel-body">
            <div class="notes-editor">
              <label v-for="(note, index) in draft.notes" :key="index" class="field">
                <span class="field__label">第 {{ index + 1 }} 条</span>
                <input v-model="draft.notes[index]" class="input" placeholder="例如：顺丰包邮" />
              </label>
            </div>
          </div>
        </section>

        <!-- 本周精选 -->
        <section class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">本周精选</h2>
              <p class="panel-sub">选择 3 款商品，按选择顺序展示</p>
            </div>
            <span class="tag" :class="draft.featured.length === 3 ? '' : 'tag--gold'">
              已选 {{ draft.featured.length }} / 3
            </span>
          </div>
          <div class="panel-body">
            <div class="form-grid">
              <label class="field">
                <span class="field__label">栏目标题</span>
                <input v-model="draft.featuredTitle" class="input" />
              </label>
              <label class="field">
                <span class="field__label">栏目副标题</span>
                <input v-model="draft.featuredDesc" class="input" />
              </label>
            </div>

            <div class="pick-head">
              <span class="field__label">选择商品</span>
              <span class="pick-hint">点击封面加入或移出精选</span>
            </div>
            <div class="pick-grid">
              <button
                v-for="good in pickerGoods"
                :key="good.id"
                type="button"
                class="pick-item"
                :class="{ 'is-picked': draft.featured.includes(good.id) }"
                :title="good.name"
                @click="toggleFeatured(good.id)"
              >
                <img :src="good.cover" :alt="good.name" />
                <span v-if="draft.featured.includes(good.id)" class="pick-item__index num">
                  {{ featuredIndex(good.id) }}
                </span>
                <span class="pick-item__name">{{ good.name }}</span>
              </button>
            </div>
          </div>
        </section>

        <!-- 专题卡片 -->
        <section class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">专题卡片</h2>
              <p class="panel-sub">位于精选商品与达人推荐之间</p>
            </div>
          </div>
          <div class="panel-body">
            <div class="editorial-preview">
              <img :src="draft.editorial.image" alt="" />
              <div class="editorial-preview__shade" />
              <div class="editorial-preview__copy">
                <span>{{ draft.editorial.eyebrow }}</span>
                <strong>{{ draft.editorial.title.split('\n')[0] }}</strong>
              </div>
            </div>
            <div class="form-grid mt-16">
              <label class="field">
                <span class="field__label">眉标文案</span>
                <input v-model="draft.editorial.eyebrow" class="input" />
              </label>
              <label class="field">
                <span class="field__label">跳转分类</span>
                <AppSelect v-model="draft.editorial.categoryId" class="select">
                  <option v-for="category in mall.categories" :key="category.id" :value="category.id">
                    {{ category.name }} · {{ category.en }}
                  </option>
                </AppSelect>
              </label>
              <label class="field span-2">
                <span class="field__label">标题（换行请按 Enter）</span>
                <textarea v-model="draft.editorial.title" class="textarea" rows="2" />
              </label>
              <label class="field span-2">
                <span class="field__label">描述</span>
                <textarea v-model="draft.editorial.desc" class="textarea" rows="2" />
              </label>
              <label class="field">
                <span class="field__label">按钮文案</span>
                <input v-model="draft.editorial.cta" class="input" />
              </label>
              <label class="field">
                <span class="field__label">背景图</span>
                <AppSelect v-model="draft.editorial.image" class="select">
                  <option v-for="image in imageOptions" :key="image.value" :value="image.value">
                    {{ image.label }}
                  </option>
                </AppSelect>
              </label>
            </div>
          </div>
        </section>

        <!-- 达人推荐 -->
        <section class="panel">
          <div class="panel-head">
            <div>
              <h2 class="panel-title">达人推荐</h2>
              <p class="panel-sub">最多展示 3 位达人，停用后不在首页出现</p>
            </div>
            <button class="btn btn--soft btn--sm" :disabled="draft.talents.length >= 3" @click="addTalent">
              <AppIcon name="plus" :size="12" /> 添加达人
            </button>
          </div>
          <div class="panel-body">
            <div class="form-grid mb-16">
              <label class="field">
                <span class="field__label">栏目标题</span>
                <input v-model="draft.talentsTitle" class="input" />
              </label>
              <label class="field">
                <span class="field__label">栏目副标题</span>
                <input v-model="draft.talentsDesc" class="input" />
              </label>
            </div>

            <div class="talent-list">
              <article v-for="(talent, index) in draft.talents" :key="talent.id" class="talent-editor">
                <div class="talent-editor__head">
                  <img :src="talent.avatar" alt="" />
                  <input v-model="talent.name" class="input talent-editor__name" placeholder="达人昵称" />
                  <input v-model="talent.role" class="input" placeholder="身份，例如：山野茶人" />
                  <label class="switch">
                    <input
                      type="checkbox"
                      :aria-label="`启用达人 ${talent.name}`"
                      :checked="talent.enabled"
                      @change="talent.enabled = !talent.enabled"
                    />
                    <span class="switch__track" />
                  </label>
                  <button
                    type="button"
                    class="icon-btn"
                    aria-label="删除达人"
                    @click="removeTalent(index)"
                  >
                    <AppIcon name="trash" :size="14" />
                  </button>
                </div>
                <div class="form-grid talent-editor__grid">
                  <label class="field span-2">
                    <span class="field__label">一句话推荐</span>
                    <input v-model="talent.quote" class="input" />
                  </label>
                  <label class="field span-2">
                    <span class="field__label">简介</span>
                    <input v-model="talent.desc" class="input" />
                  </label>
                  <label class="field">
                    <span class="field__label">关联商品</span>
                    <AppSelect v-model="talent.goodsId" class="select">
                      <option v-for="good in mall.goods" :key="good.id" :value="good.id">
                        {{ good.name }}
                      </option>
                    </AppSelect>
                  </label>
                  <label class="field">
                    <span class="field__label">头像</span>
                    <AppSelect v-model="talent.avatar" class="select">
                      <option v-for="avatar in avatarOptions" :key="avatar.value" :value="avatar.value">
                        {{ avatar.label }}
                      </option>
                    </AppSelect>
                  </label>
                </div>
              </article>
            </div>
          </div>
        </section>

        <div class="content-actions">
          <span class="muted">发布后立即生效，可在右侧预览最终效果</span>
          <div class="flex gap-10">
            <button class="btn btn--ghost" :disabled="!dirty" @click="reset">撤销更改</button>
            <button class="btn btn--primary" :disabled="!dirty" @click="save">
              <AppIcon name="check" :size="14" />
              保存并发布
            </button>
          </div>
        </div>
      </div>

      <aside class="content-preview">
        <div class="preview-head">
          <div>
            <p class="eyebrow">LIVE PREVIEW</p>
            <h2>手机端预览</h2>
          </div>
          <span class="preview-tag">
            <span class="dot" />实时
          </span>
        </div>
        <PhonePreview :content="draft" :categories="mall.categories" :goods-map="mall.goodsMap" />
        <p class="preview-note">预览为静态示意，实际效果以小程序端为准</p>
      </aside>
    </div>
  </div>
</template>

<style scoped lang="scss">
.dirty-dot {
  color: var(--clay);
}

.updated-at {
  font-size: 10.5px;
  color: var(--muted);
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 382px;
  gap: 18px;
  align-items: start;
}

.content-editor {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.hero-editor-list {
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.hero-editor {
  display: flex;
  gap: 16px;
  align-items: flex-start;

  & + .hero-editor {
    padding-top: 18px;
    border-top: 1px solid var(--line);
  }
}

.hero-editor__img {
  position: relative;
  width: 132px;
  height: 168px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--surface-2);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.hero-editor__toggle {
  position: absolute;
  left: 7px;
  bottom: 7px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border-radius: 999px;
  background: rgba(20, 26, 21, 0.66);
  backdrop-filter: blur(4px);
  color: #f7f2e8;
  font-size: 9px;
  cursor: pointer;

  input {
    accent-color: #c7a469;
    width: 10px;
    height: 10px;
    margin: 0;
  }
}

.hero-editor__fields {
  flex: 1;
  min-width: 0;
}

.hero-title-input {
  min-height: 58px;
}

.notes-editor {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.pick-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 18px 0 9px;
}

.pick-hint {
  font-size: 10.5px;
  color: var(--muted);
}

.pick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
  gap: 9px;
}

.pick-item {
  position: relative;
  border: 1px solid var(--line);
  border-radius: 8px;
  overflow: hidden;
  background: var(--card);
  text-align: left;
  transition: border-color 0.16s, transform 0.16s;

  img {
    width: 100%;
    height: 58px;
    object-fit: cover;
  }

  &:hover {
    border-color: var(--line-strong);
    transform: translateY(-1px);
  }

  &.is-picked {
    border-color: var(--green);
    box-shadow: 0 0 0 2px rgba(31, 58, 46, 0.12);
  }
}

.pick-item__name {
  display: block;
  padding: 4px 6px 5px;
  font-size: 9.5px;
  color: var(--ink-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pick-item__index {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: var(--green);
  color: var(--on-green);
  font-size: 9.5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.editorial-preview {
  position: relative;
  height: 132px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--surface-2);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.editorial-preview__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(20, 26, 21, 0.72), rgba(20, 26, 21, 0.1));
}

.editorial-preview__copy {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 5px;
  color: #f7f2e8;

  span {
    font-size: 8.5px;
    letter-spacing: 0.16em;
    color: rgba(247, 242, 232, 0.64);
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 17px;
  }
}

.talent-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.talent-editor {
  padding: 13px 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: rgba(242, 236, 224, 0.28);
}

.talent-editor__head {
  display: grid;
  grid-template-columns: 34px 120px minmax(0, 1fr) 38px 32px;
  gap: 9px;
  align-items: center;

  > img {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    object-fit: cover;
  }

  .icon-btn {
    color: var(--muted);

    &:hover {
      color: var(--clay);
      background: var(--clay-soft);
    }
  }
}

.talent-editor__name {
  font-weight: 500;
}

.talent-editor__grid {
  margin-top: 10px;
}

.content-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: rgba(253, 251, 246, 0.7);
  font-size: 11.5px;
}

.content-preview {
  position: sticky;
  top: calc(var(--topbar-h) + 18px);
  padding: 18px 16px 14px;
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background:
    radial-gradient(420px 260px at 50% 0%, rgba(199, 164, 105, 0.14), transparent 70%),
    rgba(253, 251, 246, 0.72);
}

.preview-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  padding: 0 4px 12px;

  h2 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 16px;
    margin-top: 3px;
  }
}

.preview-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--green);
  background: var(--green-soft);
  border-radius: 999px;
  padding: 3px 8px;

  .dot {
    background: var(--green);
    animation: pulse 1.8s infinite;
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

.preview-note {
  text-align: center;
  font-size: 9.5px;
  color: var(--muted);
  margin-top: 10px;
}

@media (max-width: 1400px) {
  .content-grid {
    grid-template-columns: minmax(0, 1fr) 354px;
  }
}

@media (max-width: 1180px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .content-preview {
    position: static;
    order: -1;
  }
}

@media (max-width: 760px) {
  .hero-editor {
    flex-direction: column;
  }

  .hero-editor__img {
    width: 100%;
    height: 150px;
  }

  .notes-editor {
    grid-template-columns: 1fr;
  }

  .talent-editor__head {
    grid-template-columns: 34px 1fr 38px 32px;
  }

  .talent-editor__name {
    grid-column: span 2;
  }

  .content-actions {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
