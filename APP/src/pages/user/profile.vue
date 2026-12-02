<template>
  <view class="page-body profile" :class="theme.className" v-if="user.isLogin">
    <view class="avatar-section" @tap="changeAvatar">
      <image class="avatar" :src="form.avatar" mode="aspectFill" />
      <view class="avatar-tip">更换头像</view>
      <text class="avatar-hint">点击更换 · 支持 JPG / PNG</text>
    </view>

    <view class="card">
      <view class="row">
        <text class="label">昵称</text>
        <input v-model="form.nickname" class="input" maxlength="16" placeholder="请输入昵称" placeholder-class="ph" />
      </view>
      <view class="row" @tap="chooseGender">
        <text class="label">性别</text>
        <text class="value">{{ form.gender }}</text>
        <view class="ic ic--chevron" />
      </view>
      <view class="row" @tap="birthdayVisible = true">
        <text class="label">生日</text>
        <text class="value" :class="{ placeholder: !form.birthday }">
          {{ form.birthday || '请选择' }}
        </text>
        <view class="ic ic--chevron" />
      </view>
      <view class="row">
        <text class="label">手机号</text>
        <input v-model="form.phone" class="input" type="number" maxlength="11" placeholder="未绑定" placeholder-class="ph" />
      </view>
      <view class="row">
        <text class="label">邮箱</text>
        <input v-model="form.email" class="input" type="text" placeholder="未绑定" placeholder-class="ph" />
      </view>
    </view>

    <view class="card bio-card">
      <text class="label">个人简介</text>
      <textarea
        v-model="form.bio"
        class="textarea"
        maxlength="60"
        placeholder="写一句关于你的话"
        placeholder-class="ph"
      />
      <text class="counter">{{ (form.bio || '').length }}/60</text>
    </view>

    <view class="card info">
      <view class="info-row">
        <text class="info-label">会员等级</text>
        <text class="info-value">{{ user.profile.level }}</text>
      </view>
      <view class="info-row">
        <text class="info-label">注册时间</text>
        <text class="info-value">{{ user.profile.joinDate }}</text>
      </view>
      <view class="info-row">
        <text class="info-label">用户 ID</text>
        <text class="info-value">{{ user.profile.id }}</text>
      </view>
    </view>

    <view class="btn btn--primary save" @tap="save">保存修改</view>
    <AppDatePicker v-model="birthdayVisible" :value="form.birthday" @confirm="onBirthdayPick" />
    <AppFeedback />
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { toast, actionSheet } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()

const form = reactive({
  avatar: '',
  nickname: '',
  gender: '保密',
  birthday: '',
  phone: '',
  email: '',
  bio: ''
})
const birthdayVisible = ref(false)

const fill = () => {
  if (!user.profile) return
  Object.assign(form, {
    avatar: user.profile.avatar,
    nickname: user.profile.nickname,
    gender: user.profile.gender || '保密',
    birthday: user.profile.birthday || '',
    phone: user.profile.phone || '',
    email: user.profile.email || '',
    bio: user.profile.bio || ''
  })
}

const changeAvatar = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    success: (res) => {
      form.avatar = res.tempFilePaths[0]
      toast('头像已更新，记得保存')
    }
  })
}

const chooseGender = async () => {
  const index = await actionSheet({
    title: '选择性别',
    items: ['保密', '女', '男']
  })
  if (index < 0) return
  form.gender = ['保密', '女', '男'][index]
}

const onBirthdayPick = (value) => {
  form.birthday = value
}

const save = async () => {
  if (!form.nickname.trim()) {
    toast('昵称不能为空')
    return
  }
  if (form.phone && !/^1[3-9]\d{9}$/.test(form.phone)) {
    toast('手机号格式不正确')
    return
  }
  if (form.email && !/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(form.email)) {
    toast('邮箱格式不正确')
    return
  }
  try {
    await user.updateProfile({ ...form, nickname: form.nickname.trim() })
    toast('已保存')
    setTimeout(() => uni.navigateBack(), 500)
  } catch (e) {
    /* 错误提示已统一处理 */
  }
}

onShow(() => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  fill()
})
</script>

<style lang="scss" scoped>
.profile {
  padding: 20rpx 32rpx 60rpx;
}
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0 40rpx;
}
.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background: #e3dacb;
  border: 3rpx solid #fffdf6;
}
.avatar-tip {
  margin-top: 16rpx;
  font-size: 22rpx;
  color: var(--green);
}
.avatar-hint {
  margin-top: 6rpx;
  font-size: 18rpx;
  color: var(--muted);
}
.card {
  padding: 4rpx 28rpx;
  border-radius: 26rpx;
  background: var(--card);
  border: 1rpx solid var(--line);
  margin-bottom: 22rpx;
}
.row {
  display: flex;
  align-items: center;
  height: 104rpx;
  border-bottom: 1rpx solid var(--line);

  &:last-child {
    border-bottom: none;
  }
}
.label {
  width: 150rpx;
  font-size: 24rpx;
  color: var(--ink-2);
  flex-shrink: 0;
}
.input {
  flex: 1;
  font-size: 26rpx;
  text-align: right;
  color: var(--ink);
}
.value {
  flex: 1;
  text-align: right;
  font-size: 25rpx;
  color: var(--ink-2);

  &.placeholder {
    color: #b1ada1;
  }
}
.ph {
  color: #b1ada1;
}
.bio-card {
  padding: 28rpx;
  position: relative;
}
.textarea {
  width: 100%;
  height: 140rpx;
  margin-top: 16rpx;
  font-size: 25rpx;
  line-height: 1.7;
  color: var(--ink);
}
.counter {
  position: absolute;
  right: 28rpx;
  bottom: 20rpx;
  font-size: 18rpx;
  color: var(--muted);
}
.info {
  padding: 10rpx 28rpx;
}
.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid var(--line);
  font-size: 22rpx;

  &:last-child {
    border-bottom: none;
  }
}
.info-label {
  color: var(--muted);
}
.info-value {
  color: var(--ink-2);
}
.save {
  margin-top: 36rpx;
}
</style>
