<template>
  <view class="page-body review-follow" :class="theme.className">
    <view v-if="review" class="head">
      <text class="head-title serif">追加评价</text>
      <text class="head-sub">使用一段时间后，再说说你的感受</text>
    </view>

    <view v-if="review" class="card">
      <view class="goods">
        <image class="cover" :src="review.goodsCover" mode="aspectFill" />
        <view class="info">
          <text class="name ellipsis">{{ review.goodsName }}</text>
          <text class="spec ellipsis">{{ review.spec }}</text>
        </view>
        <text class="stars">{{ '★'.repeat(review.rating) }}</text>
      </view>
      <text class="origin">{{ review.content }}</text>
      <view v-if="review.images && review.images.length" class="shots">
        <image
          v-for="(img, index) in review.images"
          :key="index"
          class="shot-img"
          :src="img"
          mode="aspectFill"
          @tap="preview(review.images, index)"
        />
      </view>
    </view>

    <view v-if="review && review.followUp" class="card">
      <text class="done-label">已完成追评</text>
      <text class="origin">{{ review.followUp.content }}</text>
    </view>

    <view v-if="review && !review.followUp" class="card">
      <textarea
        v-model="content"
        class="textarea"
        maxlength="200"
        placeholder="补充使用体验，例如材质、耐用度、搭配效果（选填）"
        placeholder-class="ph"
      />

      <view class="shots">
        <view v-for="(img, index) in images" :key="img.url" class="shot">
          <image class="shot-img" :src="img.full" mode="aspectFill" />
          <text class="shot-del" @tap.stop="removeImage(index)">×</text>
        </view>
        <view v-if="images.length < 3" class="shot shot--add" @tap="chooseImages">
          <text class="shot-plus">{{ uploading ? '…' : '+' }}</text>
          <text class="shot-tip">{{ uploading ? '上传中' : '晒图' }}</text>
        </view>
      </view>
    </view>

    <view v-if="review && !review.followUp" class="footer">
      <view class="btn btn--primary" :class="{ 'btn--disabled': submitting }" @tap="submit">
        发布追评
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
const reviewPk = ref(0)
const review = ref(null)
const content = ref('')
const images = ref([])
const uploading = ref(false)
const submitting = ref(false)

const load = async () => {
  review.value = await api.getReview(reviewPk.value)
}

const preview = (urls, current) => {
  uni.previewImage({ urls, current: urls[current] })
}

const chooseImages = () => {
  if (uploading.value) return
  const remain = 3 - images.value.length
  if (remain <= 0) return
  uni.chooseImage({
    count: remain,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      uploading.value = true
      try {
        for (const path of res.tempFilePaths || []) {
          if (images.value.length >= 3) break
          images.value.push(await api.uploadImage(path))
        }
      } catch (e) {
        /* 错误提示已统一处理 */
      } finally {
        uploading.value = false
      }
    }
  })
}

const removeImage = (index) => {
  images.value.splice(index, 1)
}

const submit = async () => {
  if (submitting.value) return
  if (uploading.value) {
    toast('图片还在上传，请稍候')
    return
  }
  const text = content.value.trim()
  if (!text && !images.value.length) {
    toast('请填写追评内容或上传图片')
    return
  }
  submitting.value = true
  try {
    await api.followUpReview(reviewPk.value, {
      content: text,
      images: images.value.map((img) => img.url)
    })
    toast('追评已发布')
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
  reviewPk.value = Number(options?.pk || 0)
  if (!reviewPk.value) {
    toast('评价不存在')
    setTimeout(() => uni.navigateBack(), 500)
    return
  }
  load()
})
</script>

<style lang="scss" scoped>
.review-follow {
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
  font-size: 24rpx;
  letter-spacing: 2rpx;
  color: var(--clay);
}

.origin {
  display: block;
  margin-top: 20rpx;
  font-size: 24rpx;
  line-height: 1.7;
  color: var(--ink-2);
}
.done-label {
  display: block;
  font-size: 22rpx;
  letter-spacing: 2rpx;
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
  width: 140rpx;
  height: 140rpx;
  border-radius: 14rpx;
  background: #ece5d8;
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

.textarea {
  width: 100%;
  height: 180rpx;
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
