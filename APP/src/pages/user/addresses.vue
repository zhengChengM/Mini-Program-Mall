<template>
  <view class="page-body addresses" :class="theme.className">
    <view v-if="!list.length && !loading" class="empty">
      <text class="empty-glyph serif">址</text>
      <text class="empty-title">还没有收货地址</text>
      <text class="empty-desc">添加常用地址，下单时可直接选择</text>
    </view>

    <view v-for="item in list" :key="item.id" class="addr-card" @tap="pick(item)">
      <view class="addr-head">
        <text class="addr-name">{{ item.receiver }}</text>
        <text class="addr-phone">{{ item.phone }}</text>
        <text v-if="item.isDefault" class="badge">默认</text>
        <text class="tag">{{ item.tag || '家' }}</text>
      </view>
      <text class="addr-detail">{{ item.region }} {{ item.detail }}</text>
      <view class="addr-actions">
        <text
          v-if="!item.isDefault"
          class="action"
          @tap.stop="setDefault(item)"
        >
          设为默认
        </text>
        <text class="action" @tap.stop="edit(item)">编辑</text>
        <text class="action action--danger" @tap.stop="remove(item)">删除</text>
      </view>
    </view>

    <view class="footer">
      <view class="btn btn--primary" @tap="add">新增收货地址</view>
      <text v-if="selectMode" class="foot-note">点击地址即可用于本次下单</text>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useUserStore } from '@/store/user'
import { toast, confirmDialog } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const user = useUserStore()
const list = ref([])
const loading = ref(false)
const selectMode = ref(false)
const firstShow = ref(true)

const load = async () => {
  loading.value = true
  try {
    list.value = await api.getAddresses()
  } finally {
    loading.value = false
  }
}

const pick = (item) => {
  if (!selectMode.value) return
  uni.setStorageSync('mall:selectedAddress', item)
  uni.navigateBack()
}

const add = () => {
  uni.navigateTo({ url: '/pages/user/address-edit' })
}

const edit = (item) => {
  uni.navigateTo({ url: `/pages/user/address-edit?id=${item.id}` })
}

const setDefault = async (item) => {
  try {
    await api.setDefaultAddress(item.id)
    toast('已设为默认地址')
    load()
  } catch (e) {
    /* 错误提示已统一处理 */
  }
}

const remove = async (item) => {
  const ok = await confirmDialog({
    title: '删除地址',
    message: `确定删除「${item.receiver}」的收货地址吗？`,
    confirmText: '删除',
    danger: true
  })
  if (!ok) return
  try {
    await api.deleteAddress(item.id)
    toast('地址已删除')
    load()
  } catch (e) {
    /* 错误提示已统一处理 */
  }
}

onLoad((options) => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  selectMode.value = options?.select === '1'
})

onShow(() => {
  if (firstShow.value) {
    firstShow.value = false
    if (!user.isLogin) return
  }
  load()
})
</script>

<style lang="scss" scoped>
.addresses {
  min-height: 100vh;
  padding: 24rpx 32rpx 220rpx;
  box-sizing: border-box;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 160rpx 0 60rpx;
}
.empty-glyph {
  font-size: 96rpx;
  color: rgba(31, 58, 46, 0.16);
}
.empty-title {
  margin-top: 24rpx;
  font-size: 30rpx;
  color: var(--ink);
}
.empty-desc {
  margin-top: 12rpx;
  font-size: 23rpx;
  color: var(--muted);
}

.addr-card {
  margin-bottom: 20rpx;
  padding: 28rpx 28rpx 6rpx;
  background: var(--card);
}
.addr-head {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-wrap: wrap;
}
.addr-name {
  font-size: 30rpx;
  color: var(--ink);
}
.addr-phone {
  font-size: 24rpx;
  color: var(--muted);
}
.badge {
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  background: rgba(31, 58, 46, 0.1);
  font-size: 19rpx;
  color: var(--green);
}
.tag {
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  border: 1rpx solid var(--line);
  font-size: 19rpx;
  color: var(--muted);
}
.addr-detail {
  display: block;
  margin-top: 12rpx;
  font-size: 25rpx;
  line-height: 1.7;
  color: var(--ink-2);
}
.addr-actions {
  display: flex;
  justify-content: flex-end;
  gap: 32rpx;
  margin-top: 18rpx;
  padding: 14rpx 0 16rpx;
  border-top: 1rpx solid var(--line);
}
.action {
  font-size: 23rpx;
  color: var(--ink-2);

  &--danger {
    color: var(--clay);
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
.foot-note {
  display: block;
  margin-top: 12rpx;
  text-align: center;
  font-size: 20rpx;
  color: var(--muted);
}
</style>
