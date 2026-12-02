<template>
  <view class="page-body settings" :class="theme.className" v-if="user.isLogin">
    <view class="card">
      <view class="row" @tap="goProfile">
        <text class="label">个人资料</text>
        <view class="right">
          <text class="value">{{ user.profile.nickname }}</text>
          <view class="ic ic--chevron" />
        </view>
      </view>
      <view class="row">
        <text class="label">手机号</text>
        <text class="value">{{ user.profile.phone ? maskPhone(user.profile.phone) : '未绑定' }}</text>
      </view>
      <view class="row">
        <text class="label">邮箱</text>
        <text class="value">{{ user.profile.email || '未绑定' }}</text>
      </view>
      <view class="row">
        <text class="label">用户 ID</text>
        <text class="value">{{ user.profile.id }}</text>
      </view>
    </view>

    <view class="card">
      <view class="row" @tap="themeInfo">
        <text class="label">视觉风格</text>
        <view class="right">
          <text class="value">{{ theme.name }}</text>
          <view class="ic ic--chevron" />
        </view>
      </view>
      <view class="row" @tap="clearCache">
        <text class="label">清除缓存</text>
        <view class="right">
          <text class="value">{{ cacheSize }}</text>
          <view class="ic ic--chevron" />
        </view>
      </view>
      <view class="row" @tap="about">
        <text class="label">关于{{ theme.brand.name }}</text>
        <view class="right">
          <text class="value">v1.0.0</text>
          <view class="ic ic--chevron" />
        </view>
      </view>
      <view class="row" @tap="about">
        <text class="label">用户协议与隐私政策</text>
        <view class="ic ic--chevron" />
      </view>
    </view>

    <view class="card danger">
      <view class="danger-head">
        <text class="danger-title">账号注销</text>
        <text class="danger-desc">注销后将永久删除你的账户、收藏、订单与钱包数据，且无法恢复。</text>
      </view>
      <view class="danger-btn" @tap="cancelAccount">申请注销账号</view>
    </view>

    <view class="logout" @tap="logout">退出登录</view>

    <text class="foot">{{ theme.brand.footerEn }}</text>
    <AppFeedback />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useCartStore } from '@/store/cart'
import { maskPhone, toast, confirmDialog } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const cart = useCartStore()
const cacheSize = ref('12.6 MB')

const goProfile = () => uni.navigateTo({ url: '/pages/user/profile' })

const themeInfo = async () => {
  await confirmDialog({
    title: theme.name,
    message: `${theme.desc}。切换方式：修改 src/theme/index.js 中引入的主题配置后重新编译，页面与业务代码无需改动。`,
    showCancel: false,
    confirmText: '知道了'
  })
}

const clearCache = async () => {
  const ok = await confirmDialog({
    title: '清除缓存',
    message: '将清除本地图片与页面缓存，不会影响你的账号数据。',
    confirmText: '清除'
  })
  if (!ok) return
  cacheSize.value = '0 MB'
  toast('缓存已清除')
}

const about = async () => {
  await confirmDialog({
    title: `关于${theme.brand.name}`,
    message: `${theme.brand.name} · ${theme.brand.slogan}。演示版本，数据由服务端提供。`,
    showCancel: false,
    confirmText: '知道了'
  })
}

const logout = async () => {
  const ok = await confirmDialog({
    title: '退出登录',
    message: '退出后需要重新登录才能查看订单与收藏。',
    confirmText: '退出登录',
    danger: true
  })
  if (!ok) return
  user.logout()
  toast('已退出登录')
  setTimeout(() => uni.reLaunch({ url: '/pages/user/index' }), 400)
}

const cancelAccount = async () => {
  const ok = await confirmDialog({
    title: '申请注销账号',
    message: '注销后账户数据将被永久删除且不可恢复，是否继续？',
    confirmText: '继续',
    danger: true
  })
  if (!ok) return
  const final = await confirmDialog({
    title: '最后确认',
    message: '请再次确认：你将失去全部订单、收藏与钱包余额。',
    confirmText: '确认注销',
    danger: true
  })
  if (!final) return
  try {
    await user.cancelAccount()
    cart.clearAll()
    toast('账号已注销')
    setTimeout(() => uni.reLaunch({ url: '/pages/index/index' }), 600)
  } catch (e) {
    /* 错误提示已统一处理 */
  }
}

onShow(() => {
  applyThemeChrome()
  if (!user.isLogin) uni.redirectTo({ url: '/pages/login/index' })
})
</script>

<style lang="scss" scoped>
.settings {
  padding: 20rpx 32rpx 60rpx;
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}
.card {
  padding: 4rpx 28rpx;
  border-radius: 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 104rpx;
  padding: 24rpx 0;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: none;
  }
}
.label {
  font-size: 25rpx;
}
.right {
  display: flex;
  align-items: center;
  gap: 6rpx;
  color: var(--muted);
}
.value {
  font-size: 22rpx;
  color: var(--muted);
}
.danger {
  padding: 28rpx;
}
.danger-head {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}
.danger-title {
  font-family: var(--serif);
  font-size: 28rpx;
  color: var(--clay);
}
.danger-desc {
  font-size: 20rpx;
  line-height: 1.8;
  color: var(--muted);
}
.danger-btn {
  margin-top: 24rpx;
  height: 80rpx;
  border-radius: 40rpx;
  border: 1rpx solid rgba(182, 92, 63, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: var(--clay);
}
.logout {
  margin-top: 10rpx;
  height: 92rpx;
  border-radius: 46rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  color: var(--ink-2);
}
.foot {
  text-align: center;
  padding: 30rpx 0 20rpx;
  font-size: 17rpx;
  letter-spacing: 2rpx;
  color: rgba(29, 34, 28, 0.3);
}
</style>
