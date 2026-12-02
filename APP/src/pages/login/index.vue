<template>
  <view class="page-body auth" :class="theme.className">
    <view class="nav" :style="{ paddingTop: statusBar + 'px' }">
      <view class="back" @tap="goBack">
        <view class="ic ic--back" />
      </view>
    </view>

    <view class="hero">
      <text class="brand serif">{{ theme.brand.name }}</text>
      <text class="brand-en">{{ theme.brand.footerEn }}</text>
      <text class="title serif">{{ theme.auth.loginTitle }}</text>
      <text class="desc">{{ theme.auth.loginDesc }}</text>
    </view>

    <view class="card">
      <view class="tabs">
        <view class="tab" :class="{ on: mode === 'phone' }" @tap="mode = 'phone'">手机号</view>
        <view class="tab" :class="{ on: mode === 'email' }" @tap="mode = 'email'">邮箱</view>
      </view>

      <template v-if="mode === 'phone'">
        <view class="field">
          <text class="label">+86</text>
          <input v-model="phone" type="number" maxlength="11" placeholder="请输入手机号" placeholder-class="ph" />
        </view>
        <view class="field">
          <text class="label">验证码</text>
          <input v-model="code" type="number" maxlength="6" placeholder="请输入验证码" placeholder-class="ph" />
          <view class="code-btn" :class="{ disabled: seconds > 0 }" @tap="sendCode">
            {{ seconds > 0 ? `${seconds}s 后重发` : '获取验证码' }}
          </view>
        </view>
      </template>

      <template v-else>
        <view class="field">
          <text class="label">邮箱</text>
          <input v-model="email" type="text" placeholder="请输入邮箱地址" placeholder-class="ph" />
        </view>
        <view class="field">
          <text class="label">密码</text>
          <input v-model="password" password placeholder="请输入密码（至少 6 位）" placeholder-class="ph" />
        </view>
      </template>

      <view class="agreement" @tap="agreed = !agreed">
        <view class="check" :class="{ on: agreed }">
          <view v-if="agreed" class="ic ic--check" />
        </view>
        <text class="agreement-text">
          我已阅读并同意
          <text class="link" @tap.stop="showDoc('用户协议')">《用户协议》</text>
          <text class="link" @tap.stop="showDoc('隐私政策')">《隐私政策》</text>
        </text>
      </view>

      <view class="btn btn--primary submit" @tap="submitLogin">
        {{ mode === 'phone' ? '手机号登录' : '邮箱登录' }}
      </view>

      <text class="demo-tip">演示环境：验证码 1234；手机号首次登录将自动创建账号</text>
    </view>

    <view class="divider-row">
      <view class="line" />
      <text class="divider-text">其他登录方式</text>
      <view class="line" />
    </view>

    <view class="social">
      <view v-for="item in providers" :key="item.key" class="social-item" @tap="socialLogin(item)">
        <view class="social-circle" :style="{ background: item.bg, color: item.color }">
          <text class="social-glyph serif">{{ item.glyph }}</text>
        </view>
        <text class="social-label">{{ item.label }}</text>
      </view>
    </view>

    <view class="bottom">
      <text class="bottom-text">还没有账号？</text>
      <text class="bottom-link" @tap="goRegister">立即注册 →</text>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { onUnmounted, ref } from 'vue'
import { useUserStore } from '@/store/user'
import { statusBarHeight, toast, showLoading, hideLoading } from '@/utils'
import theme from '@/theme'

const statusBar = statusBarHeight()
const user = useUserStore()

const mode = ref('phone')
const phone = ref('')
const code = ref('')
const email = ref('')
const password = ref('')
const agreed = ref(false)
const seconds = ref(0)
let timer = null
let loading = false

const providers = [
  { key: 'weixin', label: '微信', glyph: '微', bg: '#E7F0E8', color: '#3F7D4F' },
  { key: 'alipay', label: '支付宝', glyph: '支', bg: '#E6EEF6', color: '#2A6BA8' },
  { key: 'toutiao', label: '抖音', glyph: '抖', bg: '#EFE9E3', color: '#3A3230' }
]

const goBack = () => {
  const pages = getCurrentPages()
  if (pages.length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/index/index' })
}

const goRegister = () => {
  uni.navigateTo({ url: '/pages/login/register' })
}

const showDoc = (name) => {
  toast(`${name}（演示内容）`)
}

const sendCode = () => {
  if (seconds.value > 0) return
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    toast('请输入正确的手机号')
    return
  }
  seconds.value = 60
  toast('验证码已发送：1234')
  timer = setInterval(() => {
    seconds.value -= 1
    if (seconds.value <= 0) clearInterval(timer)
  }, 1000)
}

const finish = () => {
  toast('登录成功')
  setTimeout(() => {
    const pages = getCurrentPages()
    if (pages.length > 1) uni.navigateBack()
    else uni.reLaunch({ url: '/pages/user/index' })
  }, 500)
}

const submitLogin = async () => {
  if (!agreed.value) {
    toast('请先阅读并同意用户协议')
    return
  }
  if (mode.value === 'phone') {
    if (!/^1[3-9]\d{9}$/.test(phone.value)) {
      toast('请输入正确的手机号')
      return
    }
    if (code.value !== '1234') {
      toast('验证码不正确（演示验证码 1234）')
      return
    }
    try {
      await user.loginByPhone(phone.value)
      finish()
    } catch (e) {
      /* 错误提示已在请求层统一处理 */
    }
    return
  }
  if (!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(email.value)) {
    toast('请输入正确的邮箱')
    return
  }
  if (password.value.length < 6) {
    toast('密码至少 6 位')
    return
  }
  try {
    await user.loginByEmail(email.value, password.value)
    finish()
  } catch (e) {
    /* 错误提示已在请求层统一处理 */
  }
}

const socialLogin = async (item) => {
  if (loading) return
  loading = true
  showLoading('正在唤起…')
  try {
    await user.loginWithProvider(item.key)
    hideLoading()
    finish()
  } catch (e) {
    hideLoading()
  } finally {
    loading = false
  }
}

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<style lang="scss" scoped>
.auth {
  min-height: 100vh;
  padding: 0 44rpx calc(60rpx + env(safe-area-inset-bottom));
}
.nav {
  height: 100rpx;
  display: flex;
  align-items: center;
}
.back {
  width: 66rpx;
  height: 66rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
  border: 1rpx solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
}
.hero {
  padding: 26rpx 6rpx 46rpx;
}
.brand {
  display: block;
  font-size: 52rpx;
  letter-spacing: 8rpx;
  line-height: 1;
}
.brand-en {
  display: block;
  margin-top: 12rpx;
  font-size: 15rpx;
  letter-spacing: 4rpx;
  color: var(--muted);
}
.title {
  display: block;
  margin-top: 46rpx;
  font-size: 52rpx;
  letter-spacing: 2rpx;
  line-height: 1.3;
}
.desc {
  display: block;
  margin-top: 14rpx;
  font-size: 23rpx;
  color: var(--muted);
  letter-spacing: 1rpx;
}
.card {
  padding: 34rpx 32rpx 30rpx;
  border-radius: 32rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
}
.tabs {
  display: flex;
  gap: 40rpx;
  padding-bottom: 12rpx;
}
.tab {
  position: relative;
  font-size: 28rpx;
  color: var(--muted);
  padding-bottom: 14rpx;

  &.on {
    color: var(--ink);
    font-family: var(--serif);

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: 0;
      width: 26rpx;
      height: 4rpx;
      margin-left: -13rpx;
      border-radius: 2rpx;
      background: var(--green);
    }
  }
}
.field {
  display: flex;
  align-items: center;
  height: 104rpx;
  border-bottom: 1rpx solid var(--line);

  .label {
    width: 120rpx;
    font-size: 24rpx;
    color: var(--ink-2);
    flex-shrink: 0;
  }

  input {
    flex: 1;
    font-size: 27rpx;
    color: var(--ink);
  }
}
.ph {
  color: #b1ada1;
}
.code-btn {
  font-size: 21rpx;
  color: var(--green);
  padding: 10rpx 0 10rpx 20rpx;
  border-left: 1rpx solid var(--line);
  letter-spacing: 0.5rpx;

  &.disabled {
    color: var(--muted);
  }
}
.agreement {
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
  padding: 28rpx 0 10rpx;
}
.check {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  border: 1.5px solid rgba(29, 34, 28, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
  margin-top: 2rpx;
  transform: scale(0.95);

  &.on {
    background: var(--green);
    border-color: var(--green);
  }
}
.agreement-text {
  font-size: 20rpx;
  color: var(--muted);
  line-height: 1.6;
}
.link {
  color: var(--green);
}
.submit {
  margin-top: 18rpx;
  height: 92rpx;
  font-size: 27rpx;
  letter-spacing: 3rpx;
}
.demo-tip {
  display: block;
  margin-top: 18rpx;
  text-align: center;
  font-size: 18rpx;
  color: rgba(140, 138, 127, 0.75);
}
.divider-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 50rpx 0 34rpx;
}
.line {
  flex: 1;
  height: 1rpx;
  background: var(--line);
}
.divider-text {
  font-size: 19rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
}
.social {
  display: flex;
  justify-content: center;
  gap: 64rpx;
}
.social-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
}
.social-circle {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.social-glyph {
  font-size: 34rpx;
}
.social-label {
  font-size: 19rpx;
  color: var(--muted);
}
.bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding-top: 56rpx;
}
.bottom-text {
  font-size: 21rpx;
  color: var(--muted);
}
.bottom-link {
  font-size: 21rpx;
  color: var(--green);
  letter-spacing: 1rpx;
}
</style>
