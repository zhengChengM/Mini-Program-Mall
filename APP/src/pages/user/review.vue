<template>
  <view class="page-body review" :class="theme.className">
    <view v-if="order" class="head">
      <text class="head-title serif">说说这次的山野体验</text>
      <text class="head-sub">订单 {{ order.no }} · 共 {{ entries.length }} 件商品</text>
    </view>

    <view v-for="(entry, index) in entries" :key="entry.goodsId + entry.spec + index" class="card">
      <view class="goods">
        <image class="cover" :src="entry.cover" mode="aspectFill" />
        <view class="info">
          <text class="name ellipsis">{{ entry.name }}</text>
          <text class="spec ellipsis">{{ entry.spec }}</text>
        </view>
      </view>

      <view class="stars">
        <text
          v-for="star in 5"
          :key="star"
          class="star"
          :class="{ on: star <= entry.rating }"
          @tap="entry.rating = star"
        >
          ★
        </text>
        <text class="star-label">{{ ratingText(entry.rating) }}</text>
      </view>

      <textarea
        v-model="entry.content"
        class="textarea"
        maxlength="200"
        placeholder="分享商品的使用感受（选填）"
        placeholder-class="ph"
      />

      <view class="shots">
        <view v-for="(img, imgIndex) in entry.images" :key="img.url" class="shot">
          <image class="shot-img" :src="img.full" mode="aspectFill" />
          <text class="shot-del" @tap.stop="removeImage(index, imgIndex)">×</text>
        </view>
        <view
          v-if="entry.images.length < 3"
          class="shot shot--add"
          @tap="chooseImages(index)"
        >
          <text class="shot-plus">{{ uploading === index ? '…' : '+' }}</text>
          <text class="shot-tip">{{ uploading === index ? '上传中' : '晒图' }}</text>
        </view>
      </view>
    </view>

    <view class="footer">
      <view class="btn btn--primary" :class="{ 'btn--disabled': submitting }" @tap="submit">
        发布评价
      </view>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { toast } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const orderId = ref('')
const order = ref(null)
const entries = ref([])
const submitting = ref(false)
const uploading = ref(-1)

const ratingText = (value) =>
  ({ 1: '不满意', 2: '一般', 3: '还不错', 4: '满意', 5: '非常满意' })[value] || ''

const load = async () => {
  order.value = await api.getOrder(orderId.value)
  entries.value = (order.value?.items || []).map((item) => ({
    goodsId: item.goodsId,
    spec: item.spec,
    name: item.name,
    cover: item.cover,
    rating: 5,
    content: '',
    images: []
  }))
}

const chooseImages = (index) => {
  const entry = entries.value[index]
  const remain = 3 - entry.images.length
  if (remain <= 0 || uploading.value >= 0) return
  uni.chooseImage({
    count: remain,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      uploading.value = index
      try {
        for (const path of res.tempFilePaths || []) {
          if (entry.images.length >= 3) break
          const file = await api.uploadImage(path)
          entry.images.push(file)
        }
      } catch (e) {
        /* 错误提示已统一处理 */
      } finally {
        uploading.value = -1
      }
    }
  })
}

const removeImage = (index, imgIndex) => {
  entries.value[index].images.splice(imgIndex, 1)
}

const submit = async () => {
  if (submitting.value) return
  if (uploading.value >= 0) {
    toast('图片还在上传，请稍候')
    return
  }
  if (!entries.value.length) {
    toast('订单没有可评价的商品')
    return
  }
  submitting.value = true
  try {
    await api.reviewOrder(orderId.value, {
      items: entries.value.map((entry) => ({
        goodsId: entry.goodsId,
        spec: entry.spec,
        rating: entry.rating,
        content: entry.content.trim(),
        images: entry.images.map((img) => img.url)
      }))
    })
    toast('感谢你的评价')
    setTimeout(() => uni.navigateBack(), 500)
  } catch (e) {
    /* 错误提示已统一处理 */
  } finally {
    submitting.value = false
  }
}

onLoad((options) => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  orderId.value = options?.id || ''
  if (!orderId.value) {
    toast('订单不存在')
    setTimeout(() => uni.navigateBack(), 500)
    return
  }
  load()
})
</script>

<style lang="scss" scoped>
.review {
  min-height: 100vh;
  padding: 20rpx 32rpx 220rpx;
  box-sizing: border-box;
}

.head {
  padding: 16rpx 8rpx 28rpx;
}
.head-title {
  display: block;
  font-size: 36rpx;
  color: var(--ink);
}
.head-sub {
  display: block;
  margin-top: 10rpx;
  font-size: 21rpx;
  color: var(--muted);
}

.card {
  margin-bottom: 20rpx;
  padding: 26rpx 28rpx;
  background: var(--card);
}

.goods {
  display: flex;
  align-items: center;
  gap: 20rpx;
}
.cover {
  width: 104rpx;
  height: 104rpx;
  border-radius: 16rpx;
  background: #ece5d8;
  flex-shrink: 0;
}
.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.name {
  font-size: 26rpx;
  color: var(--ink);
}
.spec {
  font-size: 21rpx;
  color: var(--muted);
}

.stars {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 26rpx 0 6rpx;
}
.star {
  font-size: 40rpx;
  line-height: 1;
  color: rgba(29, 34, 28, 0.16);

  &.on {
    color: var(--clay);
  }
}
.star-label {
  margin-left: 10rpx;
  font-size: 22rpx;
  color: var(--muted);
}

.textarea {
  width: 100%;
  height: 160rpx;
  margin-top: 18rpx;
  padding: 20rpx;
  box-sizing: border-box;
  border-radius: 16rpx;
  background: rgba(242, 236, 224, 0.6);
  font-size: 25rpx;
  line-height: 1.6;
  color: var(--ink);
}
.ph {
  color: var(--muted);
}

.shots {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 20rpx;
}
.shot {
  position: relative;
  width: 140rpx;
  height: 140rpx;
  border-radius: 14rpx;
  overflow: hidden;
  background: rgba(242, 236, 224, 0.6);
}
.shot-img {
  width: 100%;
  height: 100%;
}
.shot-del {
  position: absolute;
  top: 0;
  right: 0;
  width: 40rpx;
  height: 40rpx;
  line-height: 36rpx;
  text-align: center;
  font-size: 28rpx;
  color: #fff;
  background: rgba(29, 34, 28, 0.55);
  border-bottom-left-radius: 14rpx;
}
.shot--add {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  border: 1rpx dashed var(--line);
}
.shot-plus {
  font-size: 40rpx;
  line-height: 1;
  color: var(--muted);
}
.shot-tip {
  font-size: 20rpx;
  color: var(--muted);
}

.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(245, 240, 231, 0.96);
  border-top: 1rpx solid var(--line);
  backdrop-filter: blur(10px);
}
</style>
