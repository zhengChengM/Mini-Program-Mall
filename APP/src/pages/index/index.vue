<template>
  <view class="page-body home" :class="theme.className">
    <view class="topbar" :style="{ paddingTop: statusBar + 'px', paddingRight: gap ? gap + 'px' : '32rpx' }">
      <view class="brand">
        <text class="brand-cn">{{ theme.brand.name }}</text>
        <text class="brand-en">{{ theme.brand.en }}</text>
      </view>
      <view class="search-entry" @tap="goDiscover()">
        <view class="ic ic--search" />
        <text class="search-text">{{ theme.brand.searchPlaceholder }}</text>
      </view>
    </view>

    <template v-if="home">
      <swiper
        class="hero"
        :current="heroIndex"
        circular
        autoplay
        :interval="6200"
        :duration="620"
        @change="onHeroChange"
      >
        <swiper-item v-for="(hero, index) in home.heroes" :key="hero.id">
          <view class="hero-slide" @tap="openGoods(hero.goodsId)">
            <image class="hero-img" :src="heroImage(hero, index)" mode="aspectFill" />
            <view class="hero-shade" />
            <view class="hero-copy">
              <text class="eyebrow-light">{{ hero.eyebrow }}</text>
              <view class="hero-title">
                <text v-for="(line, index) in lines(hero.title)" :key="index" class="line">{{ line }}</text>
              </view>
              <text class="hero-desc">{{ hero.desc }}</text>
              <view class="hero-cta">
                <text>{{ hero.cta }}</text>
                <text class="arrow">→</text>
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>

      <view class="hero-meta">
        <view class="dots">
          <view
            v-for="(hero, index) in home.heroes"
            :key="hero.id"
            class="dot"
            :class="{ on: heroIndex === index }"
          />
        </view>
        <text class="counter">0{{ heroIndex + 1 }} / 0{{ home.heroes.length }}</text>
      </view>

      <view class="notes">
        <template v-for="(note, index) in home.notes" :key="note">
          <view v-if="index" class="sep" />
          <text class="note">{{ note }}</text>
        </template>
      </view>

      <scroll-view scroll-x class="rail" :show-scrollbar="false">
        <view class="rail-inner">
          <view
            v-for="category in categories"
            :key="category.id"
            class="rail-item"
            @tap="goDiscover(category.id)"
          >
            <image class="rail-img" :src="category.image" mode="aspectFill" />
            <text class="rail-name">{{ category.name }}</text>
          </view>
        </view>
      </scroll-view>

      <view class="section">
        <view class="section-head">
          <view>
            <text class="title">{{ home.featuredTitle }}</text>
            <text class="sub">{{ home.featuredDesc }}</text>
          </view>
          <view class="more" @tap="goDiscover()">
            <text>全部</text>
            <view class="ic ic--chevron" />
          </view>
        </view>
        <view v-if="isStudio" class="feature-grid">
          <GoodsCard
            v-for="goods in spots"
            :key="goods.id"
            :goods="goods"
            class="feature-grid-card"
          />
        </view>
        <scroll-view v-else scroll-x class="feature-scroll" :show-scrollbar="false">
          <view class="feature-inner">
            <GoodsCard
              v-for="goods in spots"
              :key="goods.id"
              :goods="goods"
              variant="wide"
              class="feature-card"
            />
          </view>
        </scroll-view>
      </view>

      <view class="section">
        <view class="editorial" @tap="goDiscover('tea')">
          <image class="editorial-img" :src="sectionImage('editorial', home.editorial.image)" mode="aspectFill" />
          <view class="editorial-shade" />
          <view class="editorial-copy">
            <text class="eyebrow-light">{{ home.editorial.eyebrow }}</text>
            <view class="editorial-title">
              <text v-for="(line, index) in lines(home.editorial.title)" :key="index" class="line">{{ line }}</text>
            </view>
            <text class="editorial-desc">{{ home.editorial.desc }}</text>
            <view class="editorial-cta">{{ home.editorial.cta }} →</view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-head">
          <view>
            <text class="title">{{ home.talentsTitle || '达人推荐' }}</text>
            <text class="sub">{{ home.talentsDesc || '他们正在用的山野好物' }}</text>
          </view>
        </view>
        <view v-if="isStudio" class="talent-list">
          <view
            v-for="(talent, index) in home.talents"
            :key="talent.id"
            class="talent-row"
            @tap="openGoods(talent.goodsId)"
          >
            <text class="talent-no">0{{ index + 1 }}</text>
            <image class="talent-thumb" :src="talentAvatar(talent, index)" mode="aspectFill" />
            <view class="talent-row-info">
              <view class="talent-row-head">
                <text class="talent-row-name">{{ talent.name }}</text>
                <text class="talent-row-role">{{ talent.role }}</text>
              </view>
              <text class="talent-row-quote">“{{ talent.quote }}”</text>
              <text class="talent-row-desc">{{ talent.desc }}</text>
            </view>
          </view>
        </view>
        <scroll-view v-else scroll-x class="talent-scroll" :show-scrollbar="false">
          <view class="talent-inner">
            <view
              v-for="(talent, index) in home.talents"
              :key="talent.id"
              class="talent-card"
              @tap="openGoods(talent.goodsId)"
            >
              <view class="talent-head">
                <image class="avatar" :src="talentAvatar(talent, index)" mode="aspectFill" />
                <view class="talent-id">
                  <text class="name">{{ talent.name }}</text>
                  <text class="role">{{ talent.role }}</text>
                </view>
                <text class="quote-mark">“</text>
              </view>
              <text class="talent-quote">{{ talent.quote }}</text>
              <text class="talent-desc">{{ talent.desc }}</text>
              <view v-if="goodsMap[talent.goodsId]" class="talent-goods">
                <image class="mini-img" :src="goodsMap[talent.goodsId].cover" mode="aspectFill" />
                <view class="mini-info">
                  <text class="mini-name ellipsis">{{ goodsMap[talent.goodsId].name }}</text>
                  <text class="mini-price">¥{{ formatPrice(goodsMap[talent.goodsId].price) }}</text>
                </view>
                <text class="mini-arrow">→</text>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="section">
        <view class="story">
          <image class="story-img" :src="sectionImage('story', home.story.image)" mode="aspectFill" />
          <view class="story-copy">
            <text class="eyebrow">{{ home.story.eyebrow }}</text>
            <view class="story-title">
              <text v-for="(line, index) in lines(home.story.title)" :key="index" class="line">{{ line }}</text>
            </view>
            <text class="story-desc">{{ home.story.desc }}</text>
            <view class="story-points">
              <view v-for="point in home.story.points" :key="point" class="point">
                <view class="dash" />
                <text>{{ point }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="gift" @tap="openGoods(home.gift.goodsId)">
          <view class="gift-copy">
            <text class="eyebrow-light">{{ home.gift.eyebrow }}</text>
            <text class="gift-title">{{ home.gift.title }}</text>
            <text class="gift-desc">{{ home.gift.desc }}</text>
            <view class="gift-cta">{{ home.gift.cta || '挑一份礼物' }} →</view>
          </view>
          <image class="gift-img" :src="sectionImage('gift', home.gift.image)" mode="aspectFill" />
        </view>
      </view>

      <view class="footer">
        <text class="footer-brand serif">{{ theme.brand.name }}</text>
        <text class="footer-en">{{ theme.brand.footerEn }}</text>
        <text class="footer-copy">{{ theme.brand.slogan }}</text>
      </view>
    </template>

    <view v-else class="loading">
      <text>正在准备山野好物…</text>
    </view>

    <AppTabBar active="home" />
    <AppFeedback />
  </view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { api } from '@/api'
import { statusBarHeight, formatPrice, capsuleGap } from '@/utils'
import theme from '@/theme'

const statusBar = statusBarHeight()
const gap = capsuleGap()
const isStudio = theme.key === 'studio'
const home = ref(null)
const categories = ref([])
const spots = ref([])
const heroIndex = ref(0)

const heroImage = (hero, index) => theme.homeImages?.heroes?.[index] || hero.image
const talentAvatar = (talent, index) => theme.homeImages?.talents?.[index] || talent.avatar
const sectionImage = (key, fallback) => theme.homeImages?.[key] || fallback

const goodsMap = computed(() => home.value?.goodsMap || {})

const lines = (text) => String(text || '').split('\n')

const onHeroChange = (event) => {
  heroIndex.value = event.detail.current
}

const goDiscover = (category = 'all') => {
  uni.reLaunch({ url: `/pages/discover/index?category=${category}` })
}

const openGoods = (id) => {
  if (!id) return
  uni.navigateTo({ url: `/pages/goods/detail?id=${id}` })
}

onLoad(async () => {
  const [homeRes, categoryRes] = await Promise.all([api.getHome(), api.getCategories()])
  home.value = homeRes
  spots.value = homeRes.spots
  categories.value = categoryRes.filter((item) => item.id !== 'all')
})
</script>

<style lang="scss" scoped>
.home {
  padding-bottom: calc(180rpx + env(safe-area-inset-bottom));
}
.topbar {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 16rpx 32rpx 20rpx;
}
.brand {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  flex-shrink: 0;
}
.brand-cn {
  font-family: var(--serif);
  font-size: 46rpx;
  letter-spacing: 6rpx;
  line-height: 1;
}
.brand-en {
  font-size: 15rpx;
  letter-spacing: 3rpx;
  color: var(--muted);
}
.search-entry {
  flex: 1;
  height: 68rpx;
  border-radius: 34rpx;
  background: rgba(255, 255, 255, 0.6);
  border: 1rpx solid rgba(29, 34, 28, 0.07);
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 0 24rpx;
  color: var(--muted);
}
.search-text {
  font-size: 22rpx;
  letter-spacing: 0.5rpx;
}

/* HERO */
.hero {
  height: 840rpx;
}
.hero-slide {
  position: relative;
  height: 100%;
  border-radius: 0 0 40rpx 40rpx;
  overflow: hidden;
}
.hero-img {
  width: 100%;
  height: 100%;
}
.hero-shade {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(18, 22, 17, 0.08) 0%, rgba(18, 22, 17, 0.1) 42%, rgba(18, 22, 17, 0.72) 100%);
}
.hero-copy {
  position: absolute;
  left: 44rpx;
  right: 44rpx;
  bottom: 56rpx;
}
.eyebrow-light {
  display: block;
  font-size: 19rpx;
  letter-spacing: 4rpx;
  color: rgba(247, 242, 232, 0.72);
  margin-bottom: 20rpx;
}
.hero-title {
  display: flex;
  flex-direction: column;
}
.hero-title .line {
  font-family: var(--serif);
  font-size: 66rpx;
  line-height: 1.32;
  letter-spacing: 3rpx;
  color: #f8f4ea;
}
.hero-desc {
  display: block;
  margin-top: 20rpx;
  font-size: 23rpx;
  letter-spacing: 1rpx;
  color: rgba(248, 244, 234, 0.78);
}
.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 34rpx;
  padding: 16rpx 30rpx;
  border-radius: 40rpx;
  background: rgba(248, 244, 234, 0.92);
  color: var(--ink);
  font-size: 23rpx;
  letter-spacing: 1rpx;

  .arrow {
    font-family: var(--serif);
  }
}
.hero-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 36rpx 0;
}
.dots {
  display: flex;
  gap: 10rpx;
}
.dot {
  width: 12rpx;
  height: 4rpx;
  border-radius: 2rpx;
  background: rgba(29, 34, 28, 0.18);
  transition: all 0.3s;

  &.on {
    width: 34rpx;
    background: var(--green);
  }
}
.counter {
  font-size: 18rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
}
.notes {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  padding: 26rpx 32rpx 6rpx;
}
.note {
  font-size: 20rpx;
  letter-spacing: 2rpx;
  color: var(--ink-2);
}
.sep {
  width: 4rpx;
  height: 4rpx;
  border-radius: 50%;
  background: rgba(29, 34, 28, 0.25);
}

/* 分类 */
.rail {
  margin-top: 22rpx;
  white-space: nowrap;
}
.rail-inner {
  display: inline-flex;
  gap: 34rpx;
  padding: 10rpx 32rpx 6rpx;
}
.rail-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}
.rail-img {
  width: 108rpx;
  height: 108rpx;
  border-radius: 50%;
  background: #eae2d4;
  border: 1rpx solid rgba(29, 34, 28, 0.06);
}
.rail-name {
  font-size: 21rpx;
  letter-spacing: 2rpx;
  color: var(--ink-2);
}

/* 精选 */
.feature-scroll {
  margin: 0 -32rpx;
  white-space: nowrap;
}
.feature-inner {
  display: inline-flex;
  gap: 24rpx;
  padding: 0 32rpx 8rpx;
}
.feature-card {
  display: inline-block;
  white-space: normal;
  vertical-align: top;
}

/* 专题 */
.editorial {
  position: relative;
  height: 660rpx;
  border-radius: 32rpx;
  overflow: hidden;
}
.editorial-img {
  width: 100%;
  height: 100%;
}
.editorial-shade {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(18, 22, 17, 0.05) 20%, rgba(18, 22, 17, 0.68) 100%);
}
.editorial-copy {
  position: absolute;
  left: 40rpx;
  right: 40rpx;
  bottom: 44rpx;
}
.editorial-title {
  margin-top: 16rpx;
  font-family: var(--serif);
  font-size: 50rpx;
  line-height: 1.4;
  letter-spacing: 2rpx;
  color: #f8f4ea;

  .line {
    display: block;
  }
}
.editorial-desc {
  display: block;
  margin-top: 16rpx;
  font-size: 22rpx;
  line-height: 1.7;
  color: rgba(248, 244, 234, 0.75);
}
.editorial-cta {
  display: inline-block;
  margin-top: 26rpx;
  font-size: 22rpx;
  letter-spacing: 2rpx;
  color: #f8f4ea;
  border-bottom: 1rpx solid rgba(248, 244, 234, 0.5);
  padding-bottom: 6rpx;
}

/* 达人 */
.talent-scroll {
  margin: 0 -32rpx;
  white-space: nowrap;
}
.talent-inner {
  display: inline-flex;
  gap: 22rpx;
  padding: 0 32rpx 8rpx;
}
.talent-card {
  width: 500rpx;
  white-space: normal;
  background: var(--card);
  border: 1rpx solid var(--line);
  border-radius: 28rpx;
  padding: 28rpx;
}
.talent-head {
  display: flex;
  align-items: center;
  gap: 18rpx;
}
.avatar {
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
  background: #e7dfd1;
}
.talent-id {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.name {
  font-family: var(--serif);
  font-size: 30rpx;
}
.role {
  font-size: 19rpx;
  color: var(--muted);
  letter-spacing: 1rpx;
}
.quote-mark {
  font-family: var(--serif);
  font-size: 56rpx;
  color: rgba(182, 92, 63, 0.35);
  line-height: 1;
}
.talent-quote {
  display: block;
  margin-top: 22rpx;
  font-family: var(--serif);
  font-size: 30rpx;
  line-height: 1.6;
  color: var(--ink);
  white-space: normal;
}
.talent-desc {
  display: block;
  margin-top: 10rpx;
  font-size: 21rpx;
  line-height: 1.7;
  color: var(--muted);
  white-space: normal;
}
.talent-goods {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 22rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid var(--line);
}
.mini-img {
  width: 76rpx;
  height: 76rpx;
  border-radius: 14rpx;
  background: #ece5d8;
}
.mini-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.mini-name {
  font-size: 22rpx;
}
.mini-price {
  font-family: var(--serif);
  font-size: 24rpx;
  color: var(--clay);
}
.mini-arrow {
  font-family: var(--serif);
  color: var(--muted);
}

/* 品牌故事 */
.story-copy {
  display: block;
}
.story-img {
  width: 100%;
  height: 420rpx;
  border-radius: 28rpx;
  margin-bottom: 34rpx;
}
.story-title {
  margin-top: 16rpx;
  font-family: var(--serif);
  font-size: 44rpx;
  line-height: 1.5;
  letter-spacing: 1rpx;

  .line {
    display: block;
  }
}
.story-desc {
  display: block;
  margin-top: 20rpx;
  font-size: 23rpx;
  line-height: 1.9;
  color: var(--ink-2);
}
.story-points {
  margin-top: 26rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.point {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 21rpx;
  color: var(--muted);
}
.dash {
  width: 24rpx;
  height: 1rpx;
  background: var(--gold);
}

/* 送礼 */
.gift {
  display: flex;
  background: var(--green);
  border-radius: 32rpx;
  overflow: hidden;
  min-height: 330rpx;
}
.gift-copy {
  flex: 1;
  padding: 40rpx 30rpx 38rpx 36rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.gift-title {
  display: block;
  margin-top: 14rpx;
  font-family: var(--serif);
  font-size: 40rpx;
  line-height: 1.4;
  color: #f6f1e5;
}
.gift-desc {
  display: block;
  margin-top: 14rpx;
  font-size: 20rpx;
  line-height: 1.7;
  color: rgba(246, 241, 229, 0.65);
}
.gift-cta {
  margin-top: 26rpx;
  font-size: 21rpx;
  letter-spacing: 1rpx;
  color: #e6d9bd;
}
.gift-img {
  width: 300rpx;
  height: 100%;
  min-height: 330rpx;
  flex-shrink: 0;
}

/* 页脚 */
.footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 90rpx 40rpx 40rpx;
}
.footer-brand {
  font-size: 46rpx;
  letter-spacing: 12rpx;
  color: rgba(29, 34, 28, 0.55);
}
.footer-en {
  margin-top: 10rpx;
  font-size: 15rpx;
  letter-spacing: 4rpx;
  color: rgba(29, 34, 28, 0.35);
}
.footer-copy {
  margin-top: 18rpx;
  font-size: 20rpx;
  letter-spacing: 3rpx;
  color: rgba(29, 34, 28, 0.35);
}
.loading {
  padding: 300rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: var(--muted);
}
</style>
