<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import AppIcon from '@/components/ui/AppIcon.vue'
import Pagination from '@/components/ui/Pagination.vue'
import StatusTag from '@/components/ui/StatusTag.vue'
import { BASE_URL } from '@/api/http'
import { downloadCsv } from '@/utils/format'

const route = useRoute()
const mall = useMallStore()
const ui = useUiStore()

const tab = ref('all')
const rating = ref('all')
const keyword = ref('')
const sort = ref('new')
const page = ref(1)
const pageSize = ref(6)

const replyingId = ref('')
const replyText = ref('')
const replyError = ref('')

const tabs = computed(() => [
  { key: 'all', label: '全部评价', count: mall.reviews.length },
  { key: 'pending', label: '待审核', count: mall.reviews.filter((r) => r.status === 'pending').length },
  { key: 'published', label: '已发布', count: mall.reviews.filter((r) => r.status === 'published').length },
  { key: 'hidden', label: '已隐藏', count: mall.reviews.filter((r) => r.status === 'hidden').length }
])

const stats = computed(() => {
  const total = mall.reviews.length
  const score = total
    ? mall.reviews.reduce((sum, item) => sum + item.rating, 0) / total
    : 0
  const good = mall.reviews.filter((item) => item.rating >= 4).length
  return {
    total,
    score: score.toFixed(1),
    goodRate: total ? Math.round((good / total) * 100) : 0,
    pending: mall.reviews.filter((item) => item.status === 'pending').length
  }
})

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  let list = mall.reviews.filter((item) => {
    if (tab.value !== 'all' && item.status !== tab.value) return false
    if (rating.value !== 'all' && item.rating !== Number(rating.value)) return false
    if (
      kw &&
      !item.content.toLowerCase().includes(kw) &&
      !item.goodsName.toLowerCase().includes(kw) &&
      !item.user.toLowerCase().includes(kw)
    )
      return false
    return true
  })
  if (sort.value === 'new') list = list.slice().sort((a, b) => b.date.localeCompare(a.date))
  if (sort.value === 'likes') list = list.slice().sort((a, b) => b.likes - a.likes)
  if (sort.value === 'low') list = list.slice().sort((a, b) => a.rating - b.rating)
  return list
})

const pageItems = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
)

watch([tab, rating, keyword, sort], () => {
  page.value = 1
  cancelReply()
})

watch(
  () => route.query,
  (query) => {
    if (query.status) tab.value = String(query.status)
    if (query.keyword) keyword.value = String(query.keyword)
  },
  { immediate: true }
)

const setStatus = (review, status) => {
  mall.setReviewStatus(review.id, status)
  const text = { published: '评价已通过审核', hidden: '评价已隐藏', pending: '评价已转为待审核' }
  ui.toast(text[status] || '状态已更新')
}

const startReply = (review) => {
  replyingId.value = review.id
  replyText.value = review.reply || ''
  replyError.value = ''
}

const cancelReply = () => {
  replyingId.value = ''
  replyText.value = ''
  replyError.value = ''
}

const submitReply = (review) => {
  const text = replyText.value.trim()
  if (!text) {
    replyError.value = '回复内容不能为空'
    return
  }
  mall.replyReview(review.id, text)
  cancelReply()
  ui.toast('回复已发布')
}

const remove = async (review) => {
  const ok = await ui.confirm({
    title: '删除该评价？',
    message: `来自「${review.user}」对「${review.goodsName}」的评价将被永久删除。`,
    detail: review.content.slice(0, 60) + (review.content.length > 60 ? '…' : ''),
    confirmText: '删除',
    danger: true
  })
  if (!ok) return
  mall.removeReview(review.id)
  ui.toast('评价已删除')
}

const exportReviews = () => {
  downloadCsv(
    '拾野-商品评价.csv',
    ['商品', '会员', '评分', '规格', '内容', '时间', '点赞', '状态'],
    filtered.value.map((item) => [
      item.goodsName,
      item.user,
      item.rating,
      item.spec,
      item.content,
      item.date,
      item.likes,
      { pending: '待审核', published: '已发布', hidden: '已隐藏' }[item.status]
    ])
  )
  ui.toast('评价数据已导出')
}

const stars = (value) => Array.from({ length: 5 }, (_, index) => index < value)

const assetUrl = (url) =>
  typeof url === 'string' && url.startsWith('/uploads/') ? `${BASE_URL}${url}` : url
</script>

<template>
  <div class="page reviews-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">REVIEWS · 评价管理</p>
        <h1 class="page-title">评价管理</h1>
        <p class="page-sub">审核与回复买家评价，优质内容会展示在商品详情页</p>
      </div>
      <div class="page-actions">
        <button class="btn btn--ghost" @click="exportReviews">
          <AppIcon name="download" :size="14" />
          导出评价
        </button>
      </div>
    </header>

    <section class="review-stats panel">
      <div class="review-stat">
        <span class="eyebrow">AVERAGE</span>
        <strong class="num">{{ stats.score }}</strong>
        <span class="review-stat__stars">
          <span v-for="(on, index) in stars(Math.round(Number(stats.score)))" :key="index" :class="{ on }">★</span>
        </span>
      </div>
      <span class="review-stat__divider" />
      <div class="review-stat">
        <span class="eyebrow">POSITIVE</span>
        <strong class="num">{{ stats.goodRate }}%</strong>
        <span class="review-stat__label">好评率</span>
      </div>
      <span class="review-stat__divider" />
      <div class="review-stat">
        <span class="eyebrow">TOTAL</span>
        <strong class="num">{{ stats.total }}</strong>
        <span class="review-stat__label">条评价</span>
      </div>
      <span class="review-stat__divider" />
      <div class="review-stat">
        <span class="eyebrow">PENDING</span>
        <strong class="num review-stat__pending">{{ stats.pending }}</strong>
        <span class="review-stat__label">待审核</span>
      </div>
      <p class="review-stats__tip">
        <AppIcon name="info" :size="14" />
        评分低于 3 星的评价默认进入待审核，需人工确认后展示。
      </p>
    </section>

    <section class="panel">
      <div class="review-tabs">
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

      <div class="review-filter">
        <div class="toolbar">
          <div class="search-box">
            <AppIcon name="search" :size="14" />
            <input v-model="keyword" class="input" placeholder="搜索评价 / 商品 / 会员" />
          </div>
          <AppSelect v-model="rating" class="select">
            <option value="all">全部评分</option>
            <option value="5">5 星</option>
            <option value="4">4 星</option>
            <option value="3">3 星</option>
            <option value="2">2 星</option>
            <option value="1">1 星</option>
          </AppSelect>
          <AppSelect v-model="sort" class="select">
            <option value="new">最新评价</option>
            <option value="likes">点赞最多</option>
            <option value="low">低分优先</option>
          </AppSelect>
          <span class="toolbar__spacer" />
          <span class="filter-hint">{{ filtered.length }} 条结果</span>
        </div>
      </div>

      <div class="review-list">
        <article v-for="review in pageItems" :key="review.id" class="review">
          <header class="review__head">
            <span class="avatar-letter">{{ review.user.slice(0, 1) }}</span>
            <div class="review__user">
              <strong>{{ review.user }}</strong>
              <span>{{ review.level }} · <span class="num">{{ review.date }}</span></span>
            </div>
            <div class="review__rating">
              <span v-for="(on, index) in stars(review.rating)" :key="index" :class="{ on }">★</span>
              <small>{{ review.rating }}.0</small>
            </div>
            <StatusTag type="review" :value="review.status" />
          </header>

          <div class="review__goods">
            <img :src="review.goodsCover" :alt="review.goodsName" />
            <div>
              <p>{{ review.goodsName }}</p>
              <span>{{ review.spec }}</span>
            </div>
          </div>

          <p class="review__content">{{ review.content }}</p>

          <div v-if="review.images && review.images.length" class="review__images">
            <img v-for="image in review.images" :key="image" :src="assetUrl(image)" alt="买家秀" />
          </div>

          <div v-if="review.followUp" class="review__follow">
            <span class="review__follow-tag">买家追评 · {{ review.followUp.date }}</span>
            <p v-if="review.followUp.content">{{ review.followUp.content }}</p>
            <div v-if="review.followUp.images && review.followUp.images.length" class="review__images">
              <img
                v-for="image in review.followUp.images"
                :key="image"
                :src="assetUrl(image)"
                alt="追评图片"
              />
            </div>
          </div>

          <div v-if="review.reply" class="review__reply">
            <span class="review__reply-tag">商家回复</span>
            <p>{{ review.reply }}</p>
          </div>

          <div v-if="replyingId === review.id" class="review__reply-form">
            <textarea
              v-model="replyText"
              class="textarea"
              rows="3"
              placeholder="用真诚的语气回应买家，例如感谢使用体验的细节…"
            />
            <p v-if="replyError" class="review__error">{{ replyError }}</p>
            <div class="review__reply-actions">
              <button class="btn btn--ghost btn--sm" @click="cancelReply">取消</button>
              <button class="btn btn--primary btn--sm" @click="submitReply(review)">发布回复</button>
            </div>
          </div>

          <footer class="review__foot">
            <span class="review__likes">♡ {{ review.likes }}</span>
            <div class="review__actions">
              <template v-if="review.status === 'pending'">
                <button class="act act--strong" @click="setStatus(review, 'published')">通过审核</button>
                <button class="act" @click="setStatus(review, 'hidden')">隐藏</button>
              </template>
              <template v-else-if="review.status === 'published'">
                <button class="act" @click="setStatus(review, 'hidden')">隐藏</button>
              </template>
              <template v-else>
                <button class="act" @click="setStatus(review, 'published')">恢复展示</button>
              </template>
              <button class="act" @click="startReply(review)">
                {{ review.reply ? '修改回复' : '回复' }}
              </button>
              <button class="act act--danger" @click="remove(review)">删除</button>
            </div>
          </footer>
        </article>

        <div v-if="!pageItems.length" class="empty">
          <span class="empty__mark"><AppIcon name="review" :size="18" /></span>
          没有符合条件的评价
        </div>
      </div>

      <div class="panel-foot">
        <span>低分评价建议优先回复，维护店铺口碑</span>
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="filtered.length"
          :sizes="[6, 10, 16]"
        />
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.review-stats {
  display: flex;
  align-items: center;
  gap: 26px;
  padding: 16px 22px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.review-stat {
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

.review-stat__label {
  font-size: 11px;
  color: var(--muted);
}

.review-stat__pending {
  color: var(--clay);
}

.review-stat__stars {
  font-size: 11px;
  letter-spacing: 1px;
  color: rgba(29, 34, 28, 0.18);

  .on {
    color: var(--gold);
  }
}

.review-stat__divider {
  width: 1px;
  height: 20px;
  background: var(--line);
}

.review-stats__tip {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  font-size: 11px;
  color: var(--muted);
}

.review-tabs {
  padding: 0 22px;
}

.review-filter {
  padding: 13px 22px;
  border-bottom: 1px solid var(--line);
  background: rgba(242, 236, 224, 0.22);
}

.review-filter .toolbar .search-box {
  width: 256px;
}

.filter-hint {
  font-size: 11.5px;
  color: var(--muted);
}

.review-list {
  padding: 6px 22px 10px;
}

.review {
  padding: 16px 0;

  & + .review {
    border-top: 1px solid var(--line);
  }
}

.review__head {
  display: flex;
  align-items: center;
  gap: 10px;

  .avatar-letter {
    width: 34px;
    height: 34px;
    background: var(--surface-2);
  }
}

.review__user {
  display: flex;
  flex-direction: column;
  line-height: 1.35;
  min-width: 0;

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

.review__rating {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 1px;
  font-size: 11px;
  color: rgba(29, 34, 28, 0.16);

  .on {
    color: var(--gold);
  }

  small {
    margin-left: 5px;
    font-size: 10.5px;
    color: var(--muted);
  }
}

.review__head .tag {
  margin-left: 6px;
}

.review__goods {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 12px 0 9px;
  padding: 7px 9px;
  border-radius: 8px;
  background: rgba(242, 236, 224, 0.5);
  width: fit-content;
  max-width: 100%;

  img {
    width: 30px;
    height: 30px;
    border-radius: 6px;
    object-fit: cover;
  }

  p {
    font-size: 11.5px;
    color: var(--ink);
    line-height: 1.35;
  }

  span {
    font-size: 10px;
    color: var(--muted);
  }
}

.review__content {
  font-size: 13px;
  line-height: 1.85;
  color: var(--ink-2);
  max-width: 860px;
}

.review__images {
  display: flex;
  gap: 8px;
  margin-top: 9px;

  img {
    width: 64px;
    height: 64px;
    border-radius: 8px;
    object-fit: cover;
    border: 1px solid var(--line);
  }
}

.review__reply {
  margin-top: 11px;
  padding: 10px 13px;
  border-radius: 8px;
  background: var(--green-soft);
  max-width: 860px;
}

.review__follow {
  margin-top: 11px;
  padding: 10px 13px;
  border-radius: 8px;
  background: rgba(182, 92, 63, 0.06);
  max-width: 860px;
}

.review__follow-tag {
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--clay);
  font-weight: 500;
}

.review__follow p {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--ink-2);
  line-height: 1.75;
}

.review__reply-tag {
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--green);
  font-weight: 500;
}

.review__reply p {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--ink-2);
  line-height: 1.75;
}

.review__reply-form {
  margin-top: 12px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--card);
  max-width: 720px;
}

.review__error {
  margin-top: 6px;
  font-size: 11px;
  color: var(--clay);
}

.review__reply-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 9px;
}

.review__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 12px;
}

.review__likes {
  font-size: 11px;
  color: var(--muted);
}

.review__actions {
  display: flex;
  align-items: center;
  gap: 14px;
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

.act--danger:hover {
  color: var(--clay);
}

@media (max-width: 860px) {
  .review-stats__tip {
    margin-left: 0;
  }

  .review-filter .toolbar .search-box {
    width: 100%;
  }

  .review__head {
    flex-wrap: wrap;
  }

  .review__rating {
    margin-left: 0;
  }
}
</style>
