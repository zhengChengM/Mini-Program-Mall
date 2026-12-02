<template>
  <view class="page-body detail" :class="theme.className" v-if="goods">
    <view class="nav" :style="{ paddingTop: statusBar + 'px', paddingRight: gap ? gap + 'px' : '24rpx' }">
      <view class="nav-btn" @tap="goBack">
        <view class="ic ic--back" />
      </view>
      <view class="nav-btn" @tap="shareVisible = true">
        <text class="share-glyph">↗</text>
      </view>
    </view>

    <view class="gallery">
      <swiper class="gallery-swiper" :current="imageIndex" circular @change="onImageChange">
        <swiper-item v-for="(image, index) in goods.images" :key="index">
          <image class="gallery-img" :src="image" mode="aspectFill" @tap="previewImage(index)" />
        </swiper-item>
      </swiper>
      <view class="gallery-index">
        <text class="current">{{ imageIndex + 1 }}</text>
        <text class="total">/ {{ goods.images.length }}</text>
      </view>
    </view>

    <view class="sheet">
      <view class="price-row">
        <view class="price-block">
          <view class="price">
            <text class="unit">¥</text>{{ formatPrice(goods.price) }}
          </view>
          <text v-if="goods.originPrice" class="origin">¥{{ formatPrice(goods.originPrice) }}</text>
          <text class="sold">已售 {{ goods.sold }}</text>
        </view>
        <view class="fav-btn" :class="{ on: isFavorite }" @tap="toggleFavorite">
          <text class="heart">{{ isFavorite ? '♥' : '♡' }}</text>
          <text class="fav-text">{{ isFavorite ? '已收藏' : '收藏' }}</text>
        </view>
      </view>

      <view class="title-block">
        <text class="name">{{ goods.name }}</text>
        <text class="subtitle">{{ goods.subtitle }}</text>
        <view class="tags">
          <text v-for="tag in goods.tags" :key="tag" class="tag">{{ tag }}</text>
          <text class="tag tag--clay">顺丰包邮</text>
        </view>
      </view>

      <view class="rows">
        <view class="row" @tap="openSpec('cart')">
          <text class="row-label">选择</text>
          <text class="row-value ellipsis">{{ selectedSpec || '请选择规格' }}</text>
          <view class="ic ic--chevron" />
        </view>
        <view class="row">
          <text class="row-label">服务</text>
          <text class="row-value">顺丰包邮 · 7 天无忧退换 · 正品保障</text>
        </view>
      </view>

      <view v-if="talent" class="talent">
        <view class="talent-head">
          <text class="talent-label">达人推荐</text>
          <text class="talent-note">主理人正在用</text>
        </view>
        <view class="talent-body">
          <image class="talent-avatar" :src="talent.avatar" mode="aspectFill" />
          <view class="talent-text">
            <view class="talent-name">
              <text class="name">{{ talent.name }}</text>
              <text class="role">{{ talent.role }}</text>
            </view>
            <text class="quote">“{{ talent.quote }}”</text>
            <text class="talent-desc">{{ talent.desc }}</text>
          </view>
        </view>
      </view>

      <view class="block">
        <view class="block-head">
          <text class="block-title">商品详情</text>
          <text class="block-en">DETAILS</text>
        </view>
        <view class="intro">
          <text v-for="(paragraph, index) in goods.intro" :key="index" class="paragraph">{{ paragraph }}</text>
        </view>
        <view class="params">
          <view v-for="param in goods.params" :key="param.label" class="param">
            <text class="param-label">{{ param.label }}</text>
            <text class="param-value">{{ param.value }}</text>
          </view>
        </view>
        <view class="detail-images">
          <image
            v-for="(image, index) in goods.images.slice(1)"
            :key="index"
            class="detail-img"
            :src="image"
            mode="widthFix"
          />
        </view>
      </view>

      <view class="block">
        <view class="block-head">
          <text class="block-title">用户评价</text>
          <view class="block-more" @tap="commentsVisible = true">
            <text>全部 {{ goods.reviewCount }} 条</text>
            <view class="ic ic--chevron" />
          </view>
        </view>
        <view class="rating">
          <text class="score">{{ goods.rating.toFixed(1) }}</text>
          <view class="rating-right">
            <view class="stars">
              <text v-for="n in 5" :key="n" class="star" :class="{ on: n <= Math.round(goods.rating) }">★</text>
            </view>
            <text class="praise">{{ goods.praiseRate || 0 }}% 的用户给出了好评</text>
          </view>
        </view>

        <view class="comment-list">
          <view v-if="!previewComments.length" class="comment-empty">
            还没有评价，期待你的第一条分享
          </view>
          <view v-for="comment in previewComments" :key="comment.id" class="comment">
            <view class="comment-head">
              <view class="avatar" :style="{ background: comment.avatarTone }">
                <text>{{ comment.user.slice(0, 1) }}</text>
              </view>
              <view class="comment-user">
                <text class="comment-name">{{ comment.user }}</text>
                <text class="comment-level">{{ comment.level }}</text>
              </view>
              <text class="comment-date">{{ comment.date }}</text>
            </view>
            <view class="comment-stars">
              <text v-for="n in 5" :key="n" class="star" :class="{ on: n <= comment.rating }">★</text>
            </view>
            <text class="comment-content">{{ comment.content }}</text>
            <text class="comment-spec">规格：{{ comment.spec }}</text>
            <view v-if="comment.images && comment.images.length" class="comment-shots">
              <image
                v-for="(img, index) in comment.images"
                :key="index"
                class="comment-shot"
                :src="img"
                mode="aspectFill"
                @tap="previewComment(comment.images, index)"
              />
            </view>
            <view v-if="comment.reply" class="comment-reply">
              <text class="comment-reply-label">商家回复</text>
              <text class="comment-reply-text">{{ comment.reply }}</text>
            </view>
            <view v-if="comment.followUp" class="comment-follow">
              <text class="comment-follow-label">追评 · {{ comment.followUp.date }}</text>
              <text v-if="comment.followUp.content" class="comment-follow-text">{{ comment.followUp.content }}</text>
              <view v-if="comment.followUp.images && comment.followUp.images.length" class="comment-shots">
                <image
                  v-for="(img, index) in comment.followUp.images"
                  :key="index"
                  class="comment-shot"
                  :src="img"
                  mode="aspectFill"
                  @tap="previewComment(comment.followUp.images, index)"
                />
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="block recommend">
        <view class="block-head">
          <text class="block-title">你可能也喜欢</text>
        </view>
        <scroll-view scroll-x class="rec-scroll" :show-scrollbar="false">
          <view class="rec-inner">
            <view v-for="item in recommends" :key="item.id" class="rec-card" @tap="goGoods(item.id)">
              <image class="rec-img" :src="item.cover" mode="aspectFill" />
              <text class="rec-name ellipsis">{{ item.name }}</text>
              <text class="rec-price">¥{{ formatPrice(item.price) }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <view class="bottom-bar">
      <view class="bottom-icon" @tap="toggleFavorite">
        <text class="heart" :class="{ on: isFavorite }">{{ isFavorite ? '♥' : '♡' }}</text>
        <text class="bottom-label">{{ isFavorite ? '已收藏' : '收藏' }}</text>
      </view>
      <view class="bottom-icon" @tap="goCart">
        <view class="ic-tab ic-bag" />
        <text v-if="cart.count" class="cart-badge">{{ cart.count }}</text>
        <text class="bottom-label">购物车</text>
      </view>
      <view class="bottom-actions">
        <view class="btn btn--ghost cart-btn" @tap="openSpec('cart')">加入购物车</view>
        <view class="btn btn--primary buy-btn" @tap="openSpec('buy')">立即购买</view>
      </view>
    </view>

    <SpecPopup v-model="specVisible" :goods="goods" :action="specAction" @confirm="onSpecConfirm" />
    <SharePopup v-model="shareVisible" :goods="goods" />

    <AppPopup v-model="commentsVisible" title="全部评价" body-max-height="70vh">
      <view class="all-comments">
        <view v-if="!comments.length" class="comment-empty">
          还没有评价，期待你的第一条分享
        </view>
        <view v-for="comment in comments" :key="comment.id" class="comment">
          <view class="comment-head">
            <view class="avatar" :style="{ background: comment.avatarTone }">
              <text>{{ comment.user.slice(0, 1) }}</text>
            </view>
            <view class="comment-user">
              <text class="comment-name">{{ comment.user }}</text>
              <text class="comment-level">{{ comment.level }}</text>
            </view>
            <text class="comment-date">{{ comment.date }}</text>
          </view>
          <view class="comment-stars">
            <text v-for="n in 5" :key="n" class="star" :class="{ on: n <= comment.rating }">★</text>
          </view>
          <text class="comment-content">{{ comment.content }}</text>
          <text class="comment-spec">规格：{{ comment.spec }}</text>
          <view v-if="comment.images && comment.images.length" class="comment-shots">
            <image
              v-for="(img, index) in comment.images"
              :key="index"
              class="comment-shot"
              :src="img"
              mode="aspectFill"
              @tap="previewComment(comment.images, index)"
            />
          </view>
          <view v-if="comment.reply" class="comment-reply">
            <text class="comment-reply-label">商家回复</text>
            <text class="comment-reply-text">{{ comment.reply }}</text>
          </view>
          <view v-if="comment.followUp" class="comment-follow">
            <text class="comment-follow-label">追评 · {{ comment.followUp.date }}</text>
            <text v-if="comment.followUp.content" class="comment-follow-text">{{ comment.followUp.content }}</text>
            <view v-if="comment.followUp.images && comment.followUp.images.length" class="comment-shots">
              <image
                v-for="(img, index) in comment.followUp.images"
                :key="index"
                class="comment-shot"
                :src="img"
                mode="aspectFill"
                @tap="previewComment(comment.followUp.images, index)"
              />
            </view>
          </view>
        </view>
      </view>
    </AppPopup>
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { useCartStore } from '@/store/cart'
import { formatPrice, statusBarHeight, capsuleGap, toast } from '@/utils'
import theme from '@/theme'

const statusBar = statusBarHeight()
const gap = capsuleGap()
const user = useUserStore()
const cart = useCartStore()

const goods = ref(null)
const comments = ref([])
const imageIndex = ref(0)
const selectedSpec = ref('')
const specVisible = ref(false)
const specAction = ref('cart')
const shareVisible = ref(false)
const commentsVisible = ref(false)

const isFavorite = computed(() => (goods.value ? user.isFavorite(goods.value.id) : false))
const previewComments = computed(() => comments.value.slice(0, 2))
const talent = computed(() => goods.value?.talent || null)
const recommends = computed(() => goods.value?.recommends || [])

const onImageChange = (event) => {
  imageIndex.value = event.detail.current
}

const previewImage = (index) => {
  uni.previewImage({ urls: goods.value.images, current: index })
}

const goBack = () => {
  const pages = getCurrentPages()
  if (pages.length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/index/index' })
}

const goCart = () => {
  uni.reLaunch({ url: '/pages/cart/index' })
}

const goGoods = (id) => {
  uni.redirectTo({ url: `/pages/goods/detail?id=${id}` })
}

const ensureLogin = () => {
  if (user.isLogin) return true
  uni.navigateTo({ url: '/pages/login/index' })
  return false
}

const toggleFavorite = async () => {
  if (!ensureLogin()) return
  const added = await user.toggleFavorite(goods.value.id)
  toast(added ? '已加入收藏' : '已取消收藏')
}

const openSpec = (action) => {
  specAction.value = action
  specVisible.value = true
}

const onSpecConfirm = ({ spec, qty, action }) => {
  if (!ensureLogin()) return
  selectedSpec.value = spec
  if (action === 'buy') {
    const specs = goods.value.specs || []
    const index = Math.max(specs.findIndex((item) => item.name === spec), 0)
    uni.navigateTo({
      url: `/pages/order/pay?goodsId=${goods.value.id}&specIndex=${index}&qty=${qty}`
    })
    return
  }
  cart.add(goods.value, spec, qty)
  toast('已加入购物车')
}

onShareAppMessage(() => ({
  title: goods.value ? `${goods.value.name} · ${theme.brand.name}` : `${theme.brand.name}好物`,
  path: `/pages/goods/detail?id=${goods.value?.id || ''}`,
  imageUrl: goods.value?.cover || ''
}))

onShareTimeline(() => ({
  title: goods.value ? `${goods.value.name} · ${theme.brand.name}` : `${theme.brand.name}好物`,
  query: `id=${goods.value?.id || ''}`,
  imageUrl: goods.value?.cover || ''
}))

onLoad(async (options) => {
  const id = options?.id || 'g001'
  goods.value = await api.getGoodsDetail(id)
  comments.value = await api.getComments(goods.value.id)
  selectedSpec.value = goods.value.specs?.[0]?.name || ''
})

const previewComment = (urls, current) => {
  uni.previewImage({ urls, current: urls[current] })
}
</script>

<style lang="scss" scoped>
.detail {
  padding-bottom: calc(200rpx + env(safe-area-inset-bottom));
}
.nav {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 24rpx;
  padding-right: 24rpx;
  pointer-events: none;
}
.nav-btn {
  width: 66rpx;
  height: 66rpx;
  margin-top: 12rpx;
  border-radius: 50%;
  background: rgba(253, 251, 246, 0.82);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ink);
  pointer-events: auto;
  border: 1rpx solid rgba(255, 255, 255, 0.4);
}
.share-glyph {
  font-family: var(--serif);
  font-size: 34rpx;
  transform: translateY(-2rpx);
}
.gallery {
  position: relative;
  height: 820rpx;
  background: #ece5d8;
}
.gallery-swiper {
  height: 100%;
}
.gallery-img {
  width: 100%;
  height: 100%;
}
.gallery-index {
  position: absolute;
  right: 32rpx;
  bottom: 70rpx;
  height: 44rpx;
  padding: 0 18rpx;
  border-radius: 22rpx;
  background: rgba(29, 34, 28, 0.36);
  display: flex;
  align-items: center;
  gap: 4rpx;
  color: #fff;
  backdrop-filter: blur(8px);

  .current {
    font-size: 22rpx;
    font-family: var(--serif);
  }

  .total {
    font-size: 18rpx;
    opacity: 0.7;
  }
}
.sheet {
  position: relative;
  margin-top: -44rpx;
  border-radius: 44rpx 44rpx 0 0;
  background: var(--paper);
  padding: 36rpx 32rpx 0;
}
.price-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
.price-block {
  display: flex;
  align-items: baseline;
  gap: 14rpx;
}
.price {
  font-family: var(--serif);
  font-size: 62rpx;
  font-weight: 600;
  color: var(--ink);
  line-height: 1;

  .unit {
    font-size: 28rpx;
    font-weight: 400;
    margin-right: 2rpx;
  }
}
.origin {
  font-size: 24rpx;
  color: var(--muted);
  text-decoration: line-through;
}
.sold {
  font-size: 21rpx;
  color: var(--muted);
}
.fav-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rpx;
  width: 88rpx;
  padding-top: 4rpx;
  color: var(--muted);

  &.on {
    color: var(--clay);
  }
}
.heart {
  font-size: 40rpx;
  line-height: 1;
}
.fav-text {
  font-size: 18rpx;
}
.title-block {
  margin-top: 26rpx;
}
.name {
  display: block;
  font-family: var(--serif);
  font-size: 44rpx;
  letter-spacing: 1rpx;
  line-height: 1.35;
}
.subtitle {
  display: block;
  margin-top: 12rpx;
  font-size: 23rpx;
  color: var(--muted);
  line-height: 1.6;
}
.tags {
  display: flex;
  gap: 12rpx;
  margin-top: 18rpx;
}
.rows {
  margin-top: 30rpx;
  padding: 6rpx 0;
  border-top: 1rpx solid var(--line);
  border-bottom: 1rpx solid var(--line);
}
.row {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 22rpx 0;
  font-size: 23rpx;
  color: var(--muted);

  .row-label {
    width: 72rpx;
    color: var(--muted);
    flex-shrink: 0;
  }

  .row-value {
    flex: 1;
    color: var(--ink-2);
    font-size: 23rpx;
  }
}
.talent {
  margin-top: 32rpx;
  padding: 28rpx;
  border-radius: 24rpx;
  background: #f0ebdf;
  border: 1rpx solid rgba(29, 34, 28, 0.06);
}
.talent-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22rpx;
}
.talent-label {
  font-family: var(--serif);
  font-size: 27rpx;
  letter-spacing: 1rpx;
}
.talent-note {
  font-size: 19rpx;
  color: var(--muted);
  letter-spacing: 1rpx;
}
.talent-body {
  display: flex;
  gap: 22rpx;
}
.talent-avatar {
  width: 104rpx;
  height: 104rpx;
  border-radius: 50%;
  flex-shrink: 0;
  background: #e2dacb;
}
.talent-text {
  flex: 1;
  min-width: 0;
}
.talent-name {
  display: flex;
  align-items: baseline;
  gap: 12rpx;

  .name {
    font-family: var(--serif);
    font-size: 29rpx;
  }

  .role {
    font-size: 19rpx;
    color: var(--muted);
  }
}
.quote {
  display: block;
  margin-top: 8rpx;
  font-family: var(--serif);
  font-size: 28rpx;
  line-height: 1.6;
  color: var(--ink);
}
.talent-desc {
  display: block;
  margin-top: 6rpx;
  font-size: 20rpx;
  line-height: 1.7;
  color: var(--muted);
}
.block {
  margin-top: 44rpx;
}
.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 24rpx;
}
.block-title {
  font-family: var(--serif);
  font-size: 34rpx;
  letter-spacing: 1rpx;
}
.block-en {
  font-size: 17rpx;
  letter-spacing: 3rpx;
  color: var(--muted);
}
.block-more {
  display: flex;
  align-items: center;
  font-size: 21rpx;
  color: var(--muted);
}
.intro {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.paragraph {
  font-size: 24rpx;
  line-height: 1.95;
  color: var(--ink-2);
}
.params {
  margin-top: 28rpx;
  border-top: 1rpx solid var(--line);
}
.param {
  display: flex;
  padding: 20rpx 0;
  border-bottom: 1rpx solid var(--line);
  font-size: 22rpx;
}
.param-label {
  width: 120rpx;
  color: var(--muted);
}
.param-value {
  flex: 1;
  color: var(--ink-2);
}
.detail-images {
  margin-top: 28rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.detail-img {
  width: 100%;
  border-radius: 20rpx;
  background: #ece5d8;
}
.rating {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 24rpx 0 30rpx;
}
.score {
  font-family: var(--serif);
  font-size: 72rpx;
  line-height: 1;
  color: var(--ink);
}
.rating-right {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.stars {
  display: flex;
  gap: 4rpx;
}
.star {
  font-size: 22rpx;
  color: rgba(29, 34, 28, 0.16);

  &.on {
    color: var(--gold);
  }
}
.praise {
  font-size: 20rpx;
  color: var(--muted);
}
.comment {
  padding: 26rpx 0;
  border-top: 1rpx solid var(--line);
}
.comment-head {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.avatar {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #5d5645;
  font-family: var(--serif);
}
.comment-user {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.comment-name {
  font-size: 23rpx;
}
.comment-level {
  font-size: 18rpx;
  color: var(--muted);
}
.comment-date {
  font-size: 19rpx;
  color: var(--muted);
}
.comment-stars {
  display: flex;
  gap: 3rpx;
  margin-top: 14rpx;
}
.comment-content {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 1.8;
  color: var(--ink-2);
}
.comment-spec {
  display: block;
  margin-top: 10rpx;
  font-size: 19rpx;
  color: var(--muted);
}
.comment-shots {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 14rpx;
}
.comment-shot {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  background: #ece5d8;
}
.comment-empty {
  padding: 40rpx 0;
  text-align: center;
  font-size: 22rpx;
  color: var(--muted);
}
.comment-reply {
  margin-top: 14rpx;
  padding: 12rpx 16rpx;
  border-radius: 12rpx;
  background: rgba(31, 58, 46, 0.06);
}
.comment-reply-label {
  display: block;
  font-size: 19rpx;
  letter-spacing: 1rpx;
  color: var(--green);
}
.comment-reply-text {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  line-height: 1.7;
  color: var(--ink-2);
}
.comment-follow {
  margin-top: 14rpx;
  padding: 12rpx 16rpx;
  border-radius: 12rpx;
  background: rgba(182, 92, 63, 0.06);
}
.comment-follow-label {
  display: block;
  font-size: 19rpx;
  letter-spacing: 1rpx;
  color: var(--clay);
}
.comment-follow-text {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  line-height: 1.7;
  color: var(--ink-2);
}
.rec-scroll {
  margin: 0 -32rpx;
  white-space: nowrap;
}
.rec-inner {
  display: inline-flex;
  gap: 20rpx;
  padding: 0 32rpx 10rpx;
}
.rec-card {
  width: 240rpx;
  white-space: normal;
}
.rec-img {
  width: 240rpx;
  height: 240rpx;
  border-radius: 18rpx;
  background: #ece5d8;
}
.rec-name {
  display: block;
  margin-top: 12rpx;
  font-size: 23rpx;
}
.rec-price {
  display: block;
  margin-top: 4rpx;
  font-family: var(--serif);
  font-size: 24rpx;
  color: var(--clay);
}
.recommend {
  padding-bottom: 30rpx;
}
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 14rpx 24rpx calc(14rpx + env(safe-area-inset-bottom));
  background: rgba(253, 251, 246, 0.96);
  backdrop-filter: blur(18px);
  border-top: 1rpx solid var(--line);
}
.bottom-icon {
  position: relative;
  width: 92rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
  color: var(--ink-2);

  .heart {
    font-size: 34rpx;

    &.on {
      color: var(--clay);
    }
  }
}
.bottom-label {
  font-size: 17rpx;
  color: var(--muted);
}
.ic-tab {
  position: relative;
  width: 24px;
  height: 24px;
  color: var(--ink-2);
  transform: scale(0.82);
}
.ic-bag::before {
  content: '';
  position: absolute;
  left: 4px;
  bottom: 2px;
  width: 16px;
  height: 13px;
  border: 1.7px solid currentColor;
  border-radius: 3px 3px 6px 6px;
}
.ic-bag::after {
  content: '';
  position: absolute;
  left: 8px;
  top: 2px;
  width: 8px;
  height: 7px;
  border: 1.7px solid currentColor;
  border-bottom: none;
  border-radius: 8px 8px 0 0;
}
.cart-badge {
  position: absolute;
  top: -6rpx;
  right: 12rpx;
  min-width: 26rpx;
  height: 26rpx;
  padding: 0 6rpx;
  border-radius: 13rpx;
  background: var(--clay);
  color: #fff;
  font-size: 17rpx;
  line-height: 26rpx;
  text-align: center;
}
.bottom-actions {
  flex: 1;
  display: flex;
  gap: 14rpx;
  margin-left: 8rpx;
}
.cart-btn,
.buy-btn {
  flex: 1;
  height: 84rpx;
  border-radius: 42rpx;
  font-size: 25rpx;
  letter-spacing: 1rpx;
}
.all-comments {
  padding-bottom: 20rpx;
}
</style>
