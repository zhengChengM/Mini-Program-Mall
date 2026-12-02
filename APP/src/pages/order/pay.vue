<template>
  <view class="page-body pay" :class="theme.className">
    <scroll-view scroll-y class="body">
      <view v-if="!isOrderMode" class="card addr-card" @tap="chooseAddress">
        <view v-if="address" class="addr">
          <view class="addr-head">
            <text class="addr-name">{{ address.receiver }}</text>
            <text class="addr-phone">{{ address.phone }}</text>
            <text v-if="address.isDefault" class="badge">默认</text>
          </view>
          <text class="addr-detail">{{ address.region }} {{ address.detail }}</text>
        </view>
        <view v-else class="addr-empty">
          <text class="addr-empty-title">请选择收货地址</text>
          <text class="addr-empty-hint">下单前需要填写收货信息</text>
        </view>
        <view class="ic ic--chevron" />
      </view>

      <view class="card goods-card">
        <view v-for="item in items" :key="item.goodsId + item.spec" class="goods">
          <image class="cover" :src="item.cover" mode="aspectFill" />
          <view class="info">
            <text class="name ellipsis">{{ item.name }}</text>
            <text class="spec ellipsis">{{ item.spec }}</text>
          </view>
          <view class="right">
            <text class="price">¥{{ formatPrice(item.price) }}</text>
            <text class="qty">×{{ item.qty }}</text>
          </view>
        </view>
      </view>

      <view v-if="!isOrderMode" class="card">
        <view class="row" @tap="couponOpen = true">
          <view class="row-left">
            <text class="row-label">优惠券</text>
            <text v-if="currentCoupon" class="row-hint">已减 ¥{{ formatPrice(currentCoupon.amount) }}</text>
          </view>
          <view class="row-value">
            <text class="value-text" :class="{ muted: !currentCoupon }">{{ couponText }}</text>
            <view class="ic ic--chevron" />
          </view>
        </view>

        <view class="row" @tap="togglePoints" :class="{ 'row--disabled': preview.maxPointsDiscount <= 0 }">
          <view class="row-left">
            <text class="row-label">积分抵扣</text>
            <text class="row-hint">{{ pointsHint }}</text>
          </view>
          <view class="switch" :class="{ on: usePoints }">
            <view class="knob" />
          </view>
        </view>
      </view>

      <view class="card">
        <text class="card-title">支付方式</text>
        <view
          v-for="method in payMethods"
          :key="method.key"
          class="pay-row"
          @tap="payMethod = method.key"
        >
          <view class="pay-left">
            <text class="pay-name">{{ method.label }}</text>
            <text class="pay-hint">{{ method.hint }}</text>
          </view>
          <view class="radio" :class="{ on: payMethod === method.key }" />
        </view>
      </view>

      <view class="card">
        <view class="amount-row">
          <text class="amount-label">商品合计</text>
          <text class="amount-value">¥{{ formatPrice(preview.goodsAmount) }}</text>
        </view>
        <view class="amount-row">
          <text class="amount-label">运费</text>
          <text class="amount-value">{{ preview.freight > 0 ? `¥${formatPrice(preview.freight)}` : '包邮' }}</text>
        </view>
        <view v-if="preview.discount > 0" class="amount-row">
          <text class="amount-label">优惠券</text>
          <text class="amount-value minus">-¥{{ formatPrice(preview.discount) }}</text>
        </view>
        <view v-if="pointsDiscount > 0" class="amount-row">
          <text class="amount-label">积分抵扣</text>
          <text class="amount-value minus">-¥{{ formatPrice(pointsDiscount) }}</text>
        </view>
      </view>

      <text class="foot-note">演示环境，支付不会产生真实交易</text>
    </scroll-view>

    <view class="footer">
      <view class="footer-total">
        <text class="label">实付</text>
        <view class="value">
          <text class="unit">¥</text>
          <text class="num">{{ formatPrice(payAmount) }}</text>
        </view>
      </view>
      <view class="btn btn--primary submit" :class="{ 'btn--disabled': submitting }" @tap="submit">
        确认支付
      </view>
    </view>

    <view v-if="couponOpen" class="mask" @tap="couponOpen = false">
      <view class="sheet" @tap.stop>
        <view class="sheet-head">
          <text class="sheet-title">选择优惠券</text>
          <text class="sheet-close" @tap="couponOpen = false">关闭</text>
        </view>
        <scroll-view scroll-y class="sheet-body">
          <view class="coupon-row" :class="{ on: !couponId }" @tap="chooseCoupon('')">
            <text class="coupon-title">不使用优惠券</text>
            <view class="radio" :class="{ on: !couponId }" />
          </view>
          <view
            v-for="coupon in coupons"
            :key="coupon.id"
            class="coupon-row"
            :class="{ on: couponId === coupon.id, disabled: !couponUsable(coupon) }"
            @tap="chooseCoupon(coupon.id)"
          >
            <view class="coupon-info">
              <text class="coupon-title">{{ coupon.title }}</text>
              <text class="coupon-sub">满 ¥{{ formatPrice(coupon.min) }} 可用 · {{ coupon.expire }} 到期</text>
            </view>
            <text class="coupon-amount">-¥{{ formatPrice(coupon.amount) }}</text>
          </view>
          <view v-if="!coupons.length" class="coupon-empty">
            <text>你还没有可用的优惠券</text>
            <text class="coupon-empty-link" @tap.stop="goCouponCenter">去领券中心 ›</text>
          </view>
        </scroll-view>
      </view>
    </view>
    <AppFeedback />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { api } from '@/api'
import { useCartStore } from '@/store/cart'
import { useUserStore } from '@/store/user'
import { formatPrice, toast, showLoading, hideLoading } from '@/utils'
import theme, { applyThemeChrome } from '@/theme'

const cart = useCartStore()
const user = useUserStore()

const items = ref([])
const coupons = ref([])
const couponId = ref('')
const couponOpen = ref(false)
const usePoints = ref(false)
const payMethod = ref('balance')
const submitting = ref(false)
const orderId = ref('')
const fromCart = ref(false)
const address = ref(null)

const isOrderMode = computed(() => Boolean(orderId.value))

const preview = reactive({
  goodsAmount: 0,
  freight: 0,
  discount: 0,
  total: 0,
  points: 0,
  pointsRatio: 10,
  usablePoints: 0,
  maxPointsDiscount: 0,
  pointsMinOrder: 100,
  pointsMaxUsed: 20,
  balance: 0
})

const payMethods = [
  { key: 'balance', label: '余额支付', hint: '使用钱包余额扣款' },
  { key: 'wechat', label: '微信支付', hint: '模拟第三方支付' },
  { key: 'alipay', label: '支付宝', hint: '模拟第三方支付' }
]

const currentCoupon = computed(() => coupons.value.find((item) => item.id === couponId.value) || null)
const couponText = computed(() =>
  currentCoupon.value ? `-¥${formatPrice(currentCoupon.value.amount)}` : '不使用'
)
const pointsDiscount = computed(() => (usePoints.value ? preview.maxPointsDiscount : 0))
const payAmount = computed(() => Math.max(round2(preview.total - pointsDiscount.value), 0))

const pointsHint = computed(() => {
  const minOrder = preview.pointsMinOrder || 100
  if (preview.total < minOrder) {
    return `订单满 ¥${formatPrice(minOrder)} 可用积分抵扣`
  }
  if (preview.maxPointsDiscount <= 0) return '暂无可用积分'
  return `可用 ${preview.usablePoints} 积分，抵 ¥${formatPrice(preview.maxPointsDiscount)}`
})

function round2(value) {
  return Math.round((Number(value) || 0) * 100) / 100
}

const couponUsable = (coupon) => preview.goodsAmount >= Number(coupon.min || 0)

const loadPreview = async () => {
  const data = await api.previewOrder({
    items: items.value.map((item) => ({ goodsId: item.goodsId, spec: item.spec, qty: item.qty })),
    couponId: couponId.value
  })
  Object.assign(preview, data)
  if (!data.couponValid) {
    toast(data.couponMessage || '优惠券不可用')
    couponId.value = ''
    cart.selectCoupon('')
    await loadPreview()
  }
}

const chooseCoupon = (id) => {
  const target = coupons.value.find((item) => item.id === id)
  if (target && !couponUsable(target)) {
    toast('未达到该券使用门槛')
    return
  }
  couponId.value = id
  cart.selectCoupon(id)
  couponOpen.value = false
  loadPreview()
}

const togglePoints = () => {
  if (preview.maxPointsDiscount <= 0) {
    const minOrder = preview.pointsMinOrder || 100
    toast(
      preview.total < minOrder
        ? `订单满 ¥${formatPrice(minOrder)} 可用积分抵扣`
        : '暂无可用积分'
    )
    return
  }
  usePoints.value = !usePoints.value
}

const chooseAddress = () => {
  uni.navigateTo({ url: '/pages/user/addresses?select=1' })
}

const loadCoupons = async () => {
  coupons.value = (await api.getMyCoupons('unused')) || []
}

const goCouponCenter = () => {
  couponOpen.value = false
  uni.navigateTo({ url: '/pages/coupon/index' })
}

const loadAddress = async () => {
  const list = await api.getAddresses()
  if (!list.length) {
    address.value = null
    return
  }
  if (address.value) {
    address.value = list.find((item) => item.id === address.value.id) || null
  }
  if (!address.value) {
    address.value = list.find((item) => item.isDefault) || list[0]
  }
}

const goOrderList = () => {
  // 从订单列表进入的支付页，直接返回即可（列表 onShow 会刷新）
  if (isOrderMode.value) {
    uni.navigateBack({ delta: 1 })
    return
  }
  // 其它入口：先退回上一页，再用 navigateTo 打开订单页。
  // uni-app 会把 redirectTo / reLaunch 到达的页面标记为入口页(isQuit)，导航栏不画返回按钮，
  // 只有 navigateTo 进入的页面才有返回键。
  uni.navigateBack({
    delta: 1,
    success: () => {
      setTimeout(() => uni.navigateTo({ url: '/pages/user/orders' }), 120)
    },
    fail: () => {
      uni.navigateTo({ url: '/pages/user/orders' })
    }
  })
}

const submit = async () => {
  if (submitting.value) return
  if (!isOrderMode.value && !address.value) {
    toast('请先选择收货地址')
    uni.navigateTo({ url: '/pages/user/addresses?select=1' })
    return
  }
  submitting.value = true
  showLoading('正在支付')
  try {
    let id = orderId.value
    if (!id) {
      const order = await api.createOrder({
        items: items.value.map((item) => ({ goodsId: item.goodsId, spec: item.spec, qty: item.qty })),
        couponId: couponId.value,
        addressId: address.value?.id || ''
      })
      id = order.id
    }
    await api.payOrder(id, usePoints.value, payMethod.value)
    if (fromCart.value) cart.clearSelected()
    hideLoading()
    toast('支付成功')
    setTimeout(goOrderList, 600)
  } catch (e) {
    hideLoading()
  } finally {
    submitting.value = false
  }
}

const loadOrder = async (id) => {
  const [order, wallet] = await Promise.all([api.getOrder(id), api.getWallet()])
  items.value = (order.items || []).map((item) => ({
    goodsId: item.goodsId,
    name: item.name,
    cover: item.cover,
    spec: item.spec,
    price: item.price,
    qty: item.qty
  }))
  const ratio = wallet.pointsRatio || 10
  const points = wallet.points || 0
  const minOrder = 100
  const maxUsed = 20
  const usable = order.total >= minOrder ? Math.min(points, maxUsed) : 0
  Object.assign(preview, {
    goodsAmount: order.goodsAmount,
    freight: order.freight,
    discount: order.discount,
    total: order.total,
    points,
    pointsRatio: ratio,
    usablePoints: usable,
    maxPointsDiscount: round2(Math.min(usable / ratio, order.total)),
    pointsMinOrder: minOrder,
    pointsMaxUsed: maxUsed,
    balance: wallet.balance
  })
}

const loadBuyNow = async (goodsId, options) => {
  const detail = await api.getGoodsDetail(goodsId)
  const specs = detail.specs || []
  const index = Number(options?.specIndex) || 0
  const specName = specs[index]?.name ?? specs[0]?.name ?? ''
  items.value = [
    {
      goodsId: detail.id,
      name: detail.name,
      cover: detail.cover,
      spec: specName,
      price: detail.price,
      qty: Number(options?.qty) || 1
    }
  ]
  couponId.value = ''
  coupons.value = await api.getMyCoupons('unused')
  await loadPreview()
}

onLoad(async (options) => {
  applyThemeChrome()
  if (!user.isLogin) {
    uni.redirectTo({ url: '/pages/login/index' })
    return
  }
  const id = options?.orderId || ''
  if (id) {
    orderId.value = id
    await loadOrder(id)
    return
  }
  const buyId = options?.goodsId || ''
  if (buyId) {
    await loadBuyNow(buyId, options)
    return
  }
  fromCart.value = true
  items.value = cart.selectedItems.map((item) => ({
    goodsId: item.goodsId,
    name: item.name,
    cover: item.cover,
    spec: item.spec,
    price: item.price,
    qty: item.qty
  }))
  if (!items.value.length) {
    toast('请先选择商品')
    setTimeout(() => uni.navigateBack(), 500)
    return
  }
  couponId.value = cart.couponId || ''
  coupons.value = await api.getMyCoupons('unused')
  await loadPreview()
})

onShow(() => {
  if (isOrderMode.value) return
  const picked = uni.getStorageSync('mall:selectedAddress')
  if (picked) {
    uni.removeStorageSync('mall:selectedAddress')
    address.value = picked
  } else {
    loadAddress()
  }
  loadCoupons()
})
</script>

<style lang="scss" scoped>
.pay {
  padding-bottom: calc(190rpx + env(safe-area-inset-bottom));
}
.body {
  height: calc(100vh - 190rpx - env(safe-area-inset-bottom));
  padding: 20rpx 32rpx 0;
  box-sizing: border-box;
}
.card {
  margin-bottom: 20rpx;
  padding: 8rpx 28rpx;
  background: var(--card);
}

.addr-card {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 26rpx 28rpx;
}
.addr {
  flex: 1;
  min-width: 0;
}
.addr-head {
  display: flex;
  align-items: center;
  gap: 14rpx;
}
.addr-name {
  font-size: 29rpx;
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
.addr-detail {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: var(--ink-2);
}
.addr-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.addr-empty-title {
  font-size: 27rpx;
  color: var(--ink);
}
.addr-empty-hint {
  font-size: 21rpx;
  color: var(--muted);
}

/* 商品 */
.goods {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 0;

  & + .goods {
    border-top: 1rpx solid var(--line);
  }
}
.cover {
  width: 112rpx;
  height: 112rpx;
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
.right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6rpx;
}
.price {
  font-family: var(--serif);
  font-size: 26rpx;
  color: var(--ink);
}
.qty {
  font-size: 21rpx;
  color: var(--muted);
}

/* 行 */
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 104rpx;
  padding: 16rpx 0;

  & + .row {
    border-top: 1rpx solid var(--line);
  }
}
.row-left {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.row-label {
  font-size: 27rpx;
  color: var(--ink);
}
.row-hint {
  font-size: 20rpx;
  color: var(--muted);
}
.row-value {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.value-text {
  font-size: 25rpx;
  color: var(--clay);

  &.muted {
    color: var(--muted);
  }
}
.row--disabled {
  opacity: 0.5;
}
.switch {
  position: relative;
  width: 84rpx;
  height: 48rpx;
  border-radius: 999rpx;
  background: rgba(29, 34, 28, 0.18);
  flex-shrink: 0;
  transition: background 0.2s;

  &.on {
    background: var(--green);
  }

  .knob {
    position: absolute;
    left: 4rpx;
    top: 4rpx;
    width: 40rpx;
    height: 40rpx;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1rpx 4rpx rgba(0, 0, 0, 0.18);
    transition: transform 0.2s;
  }

  &.on .knob {
    transform: translateX(36rpx);
  }
}

/* 支付方式 */
.card-title {
  display: block;
  padding: 20rpx 0 6rpx;
  font-size: 22rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
}
.pay-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 104rpx;
  padding: 16rpx 0;

  & + .pay-row {
    border-top: 1rpx solid var(--line);
  }
}
.pay-left {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.pay-name {
  font-size: 27rpx;
  color: var(--ink);
}
.pay-hint {
  font-size: 20rpx;
  color: var(--muted);
}
.radio {
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  border: 1rpx solid rgba(29, 34, 28, 0.25);
  position: relative;

  &.on {
    border-color: var(--green);

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 18rpx;
      height: 18rpx;
      border-radius: 50%;
      background: var(--green);
      transform: translate(-50%, -50%);
    }
  }
}

/* 金额 */
.amount-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 0;
  font-size: 24rpx;

  & + .amount-row {
    border-top: 1rpx solid var(--line);
  }
}
.amount-label {
  color: var(--muted);
}
.amount-value {
  color: var(--ink-2);
  font-variant-numeric: tabular-nums;

  &.minus {
    color: var(--clay);
  }
}
.foot-note {
  display: block;
  text-align: center;
  padding: 20rpx 0 40rpx;
  font-size: 20rpx;
  color: var(--muted);
}

/* 底部 */
.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(245, 240, 231, 0.96);
  border-top: 1rpx solid var(--line);
  backdrop-filter: blur(10px);
}
.footer-total {
  flex: 1;
  display: flex;
  align-items: baseline;
  gap: 10rpx;

  .label {
    font-size: 22rpx;
    color: var(--muted);
  }
  .value {
    display: flex;
    align-items: baseline;
    color: var(--clay);
  }
  .unit {
    font-size: 24rpx;
  }
  .num {
    font-family: var(--serif);
    font-size: 46rpx;
    line-height: 1;
  }
}
.submit {
  width: 300rpx;
  height: 84rpx;
}

/* 优惠券弹层 */
.mask {
  position: fixed;
  inset: 0;
  background: rgba(18, 22, 17, 0.45);
  z-index: 20;
  display: flex;
  align-items: flex-end;
}
.sheet {
  width: 100%;
  max-height: 70vh;
  background: var(--paper);
  border-radius: 32rpx 32rpx 0 0;
  padding-bottom: env(safe-area-inset-bottom);
  display: flex;
  flex-direction: column;
}
.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx 32rpx 20rpx;
}
.sheet-title {
  font-family: var(--serif);
  font-size: 32rpx;
  color: var(--ink);
}
.sheet-close {
  font-size: 24rpx;
  color: var(--muted);
}
.sheet-body {
  padding: 0 32rpx 30rpx;
  max-height: calc(70vh - 100rpx);
}
.coupon-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 26rpx 24rpx;
  margin-bottom: 16rpx;
  border-radius: 20rpx;
  border: 1rpx solid var(--line);
  background: var(--card);

  &.on {
    border-color: var(--green);
  }
  &.disabled {
    opacity: 0.45;
  }
}
.coupon-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.coupon-title {
  font-size: 26rpx;
  color: var(--ink);
}
.coupon-sub {
  font-size: 20rpx;
  color: var(--muted);
}
.coupon-amount {
  font-family: var(--serif);
  font-size: 32rpx;
  color: var(--clay);
}
.coupon-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  padding: 60rpx 0;
  text-align: center;
  font-size: 23rpx;
  color: var(--muted);
}
.coupon-empty-link {
  font-size: 23rpx;
  color: var(--clay);
}
</style>
