<template>
  <view class="page-body auth" :class="theme.className">
    <view class="nav" :style="{ paddingTop: statusBar + 'px' }">
      <view class="back" @tap="goBack">
        <view class="ic ic--back" />
      </view>
    </view>

    <view class="hero">
      <text class="brand serif">{{ theme.brand.name }}</text>
      <text class="title serif">{{ theme.auth.registerTitle }}</text>
      <text class="desc">{{ theme.auth.registerDesc }}</text>
    </view>

    <view class="card">
      <view class="field">
        <text class="label">昵称</text>
        <input v-model="nickname" type="text" maxlength="16" placeholder="给自己起个名字" placeholder-class="ph" />
      </view>
      <view class="field">
        <text class="label">手机号</text>
        <input v-model="phone" type="number" maxlength="11" placeholder="请输入手机号" placeholder-class="ph" />
      </view>
      <view class="field">
        <text class="label">验证码</text>
        <input v-model="code" type="number" maxlength="6" placeholder="请输入验证码" placeholder-class="ph" />
        <view class="code-btn" :class="{ disabled: seconds > 0 }" @tap="sendCode">
          {{ seconds > 0 ? `${seconds}s 后重发` : '获取验证码' }}
        </view>
      </view>
      <view class="field">
        <text class="label">密码</text>
        <input v-model="password" password maxlength="20" placeholder="至少 6 位字符" placeholder-class="ph" />
      </view>
      <view class="field">
        <text class="label">邀请码</text>
        <input
          v-model="inviteCode"
          type="text"
          maxlength="16"
          placeholder="选填，填写好友邀请码"
          placeholder-class="ph"
        />
      </view>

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

      <view class="btn btn--primary submit" @tap="submit">注册并登录</view>
      <text class="demo-tip">演示环境：验证码 1234</text>
    </view>

    <view class="bottom">
      <text class="bottom-text">已经有账号？</text>
      <text class="bottom-link" @tap="goLogin">去登录 →</text>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { onUnmounted, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { statusBarHeight, toast } from '@/utils'
import theme from '@/theme'

const statusBar = statusBarHeight()
const user = useUserStore()

const nickname = ref('')
const phone = ref('')
const code = ref('')
const password = ref('')
const inviteCode = ref('')
const agreed = ref(false)
const seconds = ref(0)
let timer = null

const goBack = () => {
  const pages = getCurrentPages()
  if (pages.length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/index/index' })
}

const goLogin = () => {
  const pages = getCurrentPages()
  if (pages.length > 1) uni.navigateBack()
  else uni.redirectTo({ url: '/pages/login/index' })
}

const showDoc = (name) => toast(`${name}（演示内容）`)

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

const submit = async () => {
  if (!nickname.value.trim()) {
    toast('请输入昵称')
    return
  }
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    toast('请输入正确的手机号')
    return
  }
  if (code.value !== '1234') {
    toast('验证码不正确（演示验证码 1234）')
    return
  }
  if (password.value.length < 6) {
    toast('密码至少 6 位')
    return
  }
  if (!agreed.value) {
    toast('请先阅读并同意用户协议')
    return
  }
  try {
    await user.register({
      nickname: nickname.value.trim(),
      phone: phone.value,
      password: password.value,
      inviteCode: inviteCode.value.trim().toUpperCase()
    })
    toast('注册成功')
    setTimeout(() => uni.reLaunch({ url: '/pages/user/index' }), 500)
  } catch (e) {
    /* 错误提示已在请求层统一处理 */
  }
}

onLoad((options) => {
  const code = options?.code || options?.inviteCode || ''
  if (code) inviteCode.value = String(code).toUpperCase()
})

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
  padding: 20rpx 6rpx 40rpx;
}
.brand {
  display: block;
  font-size: 40rpx;
  letter-spacing: 6rpx;
  color: var(--muted);
}
.title {
  display: block;
  margin-top: 30rpx;
  font-size: 50rpx;
  letter-spacing: 2rpx;
  line-height: 1.3;
}
.desc {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: var(--muted);
}
.card {
  padding: 12rpx 32rpx 30rpx;
  border-radius: 32rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
}
.field {
  display: flex;
  align-items: center;
  height: 106rpx;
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
  padding: 30rpx 0 10rpx;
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
  margin-top: 22rpx;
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
.bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding-top: 46rpx;
}
.bottom-text {
  font-size: 21rpx;
  color: var(--muted);
}
.bottom-link {
  font-size: 21rpx;
  color: var(--green);
}
</style>
