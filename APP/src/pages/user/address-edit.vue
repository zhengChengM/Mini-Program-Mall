<template>
  <view class="page-body address-edit" :class="theme.className">
    <view class="card">
      <view class="field">
        <text class="label">收货人</text>
        <input v-model="form.receiver" class="input" placeholder="请输入姓名" placeholder-class="ph" />
      </view>
      <view class="field">
        <text class="label">手机号</text>
        <input v-model="form.phone" class="input" type="number" maxlength="11" placeholder="请输入手机号" placeholder-class="ph" />
      </view>
      <view class="field">
        <text class="label">所在地区</text>
        <input v-model="form.region" class="input" placeholder="如：浙江 · 杭州 · 西湖区" placeholder-class="ph" />
      </view>
      <view class="field field--area">
        <text class="label">详细地址</text>
        <textarea
          v-model="form.detail"
          class="textarea"
          maxlength="120"
          placeholder="街道、门牌号、楼栋等"
          placeholder-class="ph"
        />
      </view>
      <view class="field field--last">
        <text class="label">地址标签</text>
        <view class="tags">
          <text
            v-for="tag in tags"
            :key="tag"
            class="tag-item"
            :class="{ on: form.tag === tag }"
            @tap="form.tag = tag"
          >
            {{ tag }}
          </text>
        </view>
      </view>
    </view>

    <view class="card">
      <view class="row" @tap="form.isDefault = !form.isDefault">
        <view class="row-left">
          <text class="row-label">设为默认地址</text>
          <text class="row-hint">下单时优先使用该地址</text>
        </view>
        <view class="switch" :class="{ on: form.isDefault }">
          <view class="knob" />
        </view>
      </view>
    </view>

    <view class="footer">
      <view class="btn btn--primary" :class="{ 'btn--disabled': saving }" @tap="submit">
        保存地址
      </view>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '@/api'
import { toast } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const tags = ['家', '公司', '学校']
const addressId = ref('')
const saving = ref(false)
const form = reactive({
  receiver: '',
  phone: '',
  region: '',
  detail: '',
  tag: '家',
  isDefault: false
})

const load = async (id) => {
  const list = await api.getAddresses()
  const row = list.find((item) => item.id === id)
  if (!row) {
    toast('地址不存在')
    setTimeout(() => uni.navigateBack(), 500)
    return
  }
  Object.assign(form, {
    receiver: row.receiver,
    phone: row.phone,
    region: row.region,
    detail: row.detail,
    tag: row.tag || '家',
    isDefault: Boolean(row.isDefault)
  })
}

const submit = async () => {
  if (saving.value) return
  if (!form.receiver.trim()) {
    toast('请填写收货人')
    return
  }
  if (form.phone.trim().length < 6) {
    toast('请填写正确的手机号')
    return
  }
  if (!form.detail.trim()) {
    toast('请填写详细地址')
    return
  }
  saving.value = true
  try {
    await api.saveAddress({
      id: addressId.value,
      receiver: form.receiver.trim(),
      phone: form.phone.trim(),
      region: form.region.trim(),
      detail: form.detail.trim(),
      tag: form.tag,
      isDefault: form.isDefault
    })
    toast(addressId.value ? '地址已更新' : '地址已添加')
    setTimeout(() => uni.navigateBack(), 400)
  } catch (e) {
    /* 错误提示已统一处理 */
  } finally {
    saving.value = false
  }
}

onLoad((options) => {
  applyThemeChrome()
  addressId.value = options?.id || ''
  if (addressId.value) load(addressId.value)
})
</script>

<style lang="scss" scoped>
.address-edit {
  min-height: 100vh;
  padding: 20rpx 32rpx 220rpx;
  box-sizing: border-box;
}

.card {
  margin-bottom: 20rpx;
  padding: 0 28rpx;
  background: var(--card);
}

.field {
  display: flex;
  align-items: center;
  min-height: 108rpx;
  border-bottom: 1rpx solid var(--line);

  &--area {
    align-items: flex-start;
    padding: 24rpx 0;
  }

  &--last {
    border-bottom: 0;
  }
}
.label {
  width: 160rpx;
  flex-shrink: 0;
  font-size: 26rpx;
  color: var(--ink-2);
}
.input {
  flex: 1;
  font-size: 28rpx;
  color: var(--ink);
}
.textarea {
  flex: 1;
  height: 130rpx;
  font-size: 27rpx;
  line-height: 1.6;
  color: var(--ink);
}
.ph {
  color: var(--muted);
}

.tags {
  display: flex;
  gap: 16rpx;
}
.tag-item {
  padding: 8rpx 26rpx;
  border-radius: 999rpx;
  border: 1rpx solid var(--line);
  font-size: 23rpx;
  color: var(--ink-2);

  &.on {
    border-color: var(--green);
    background: rgba(31, 58, 46, 0.08);
    color: var(--green);
  }
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 116rpx;
}
.row-left {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.row-label {
  font-size: 26rpx;
  color: var(--ink);
}
.row-hint {
  font-size: 21rpx;
  color: var(--muted);
}
.switch {
  position: relative;
  width: 84rpx;
  height: 46rpx;
  border-radius: 999rpx;
  background: rgba(29, 34, 28, 0.16);
  transition: background 0.2s;

  &.on {
    background: var(--green);
  }
}
.knob {
  position: absolute;
  top: 4rpx;
  left: 4rpx;
  width: 38rpx;
  height: 38rpx;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s;

  .switch.on & {
    transform: translateX(38rpx);
  }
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
