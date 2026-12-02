import { defineStore } from 'pinia'
import theme from '@/theme'
import { api } from '@/api'
import { getGoodsById } from '@/mock'
import { toast } from '@/utils/feedback'
import { useUserStore } from './user'

/** 购物车按主题隔离，切换风格后自动使用该主题的商品与规格 */
const CART_KEY = `sy_cart_v1_${theme.key}`

const buildItem = (goodsId, qty, specIndex = 0) => {
  const goods = getGoodsById(goodsId)
  return {
    goodsId,
    name: goods.name,
    cover: goods.cover,
    spec: goods.specs[specIndex].name,
    price: goods.price,
    stock: goods.stock,
    qty,
    selected: true
  }
}

/** 未登录时的本地演示购物车 */
const SEED = [buildItem('g001', 1), buildItem('g003', 1), buildItem('g014', 2)]

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    couponId: '',
    coupons: []
  }),

  getters: {
    count: (state) => state.items.reduce((sum, item) => sum + item.qty, 0),
    selectedItems: (state) => state.items.filter((item) => item.selected),
    isAllSelected: (state) => state.items.length > 0 && state.items.every((item) => item.selected),
    selectedCount() {
      return this.selectedItems.reduce((sum, item) => sum + item.qty, 0)
    },
    subtotal() {
      return this.selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0)
    },
    availableCoupons() {
      return this.coupons.filter((coupon) => this.subtotal >= coupon.min)
    },
    currentCoupon: (state) => state.coupons.find((coupon) => coupon.id === state.couponId) || null,
    discount() {
      const coupon = this.currentCoupon
      if (!coupon || this.subtotal < coupon.min) return 0
      return coupon.amount
    },
    totalPrice() {
      return Math.max(this.subtotal - this.discount, 0)
    }
  },

  actions: {
    init() {
      const cache = uni.getStorageSync(CART_KEY)
      this.items = cache?.items || JSON.parse(JSON.stringify(SEED))
      this.couponId = cache?.couponId || ''
      this.refreshCoupons()
      if (useUserStore().isLogin) this.sync()
    },

    /** 只加载当前会员已领取且未使用的优惠券 */
    refreshCoupons() {
      if (!useUserStore().isLogin) {
        this.coupons = []
        this.couponId = ''
        return Promise.resolve([])
      }
      return api
        .getMyCoupons('unused')
        .then((coupons) => {
          this.coupons = coupons || []
          if (this.couponId && !this.coupons.some((item) => item.id === this.couponId)) {
            this.couponId = ''
          }
          return this.coupons
        })
        .catch(() => [])
    },

    /** 从服务端拉取购物车 */
    sync() {
      return api
        .getCart()
        .then((items) => {
          if (items.length) {
            this.items = items
            this.persist()
          }
          return items
        })
        .catch(() => [])
    },

    persist() {
      uni.setStorageSync(CART_KEY, { items: this.items, couponId: this.couponId })
    },

    add(goods, spec, qty = 1) {
      const exist = this.items.find((item) => item.goodsId === goods.id && item.spec === spec)
      if (exist) {
        exist.qty = Math.min(exist.qty + qty, exist.stock)
        exist.selected = true
      } else {
        this.items.unshift({
          goodsId: goods.id,
          name: goods.name,
          cover: goods.cover,
          spec,
          price: goods.price,
          stock: goods.stock,
          qty,
          selected: true
        })
      }
      this.persist()
      if (useUserStore().isLogin) api.addToCart({ goodsId: goods.id, spec, qty }).catch(() => {})
    },

    updateQty(index, delta) {
      const item = this.items[index]
      if (!item) return
      this.setQty(index, item.qty + delta)
    },

    setQty(index, value) {
      const item = this.items[index]
      if (!item) return
      const next = Number(value) || 1
      if (next < 1) return
      if (next > item.stock) {
        toast('已达到库存上限')
        return
      }
      item.qty = next
      this.persist()
      if (useUserStore().isLogin) api.updateCart(item.goodsId, { qty: next }).catch(() => {})
    },

    remove(index) {
      const item = this.items[index]
      this.items.splice(index, 1)
      this.persist()
      if (item && useUserStore().isLogin) {
        api.removeCart(item.goodsId, item.spec).catch(() => {})
      }
    },

    toggle(index) {
      const item = this.items[index]
      if (!item) return
      item.selected = !item.selected
      this.persist()
      if (useUserStore().isLogin) api.updateCart(item.goodsId, { selected: item.selected }).catch(() => {})
    },

    toggleAll(value) {
      this.items.forEach((item) => {
        item.selected = value
      })
      this.persist()
      if (useUserStore().isLogin) {
        this.items.forEach((item) => api.updateCart(item.goodsId, { selected: value }).catch(() => {}))
      }
    },

    selectCoupon(id) {
      this.couponId = id || ''
      this.persist()
    },

    clearSelected() {
      const removed = this.items.filter((item) => item.selected)
      this.items = this.items.filter((item) => !item.selected)
      this.couponId = ''
      this.persist()
      if (useUserStore().isLogin) {
        removed.forEach((item) => api.removeCart(item.goodsId, item.spec).catch(() => {}))
      }
    },

    clearAll() {
      this.items = []
      this.couponId = ''
      this.persist()
      if (useUserStore().isLogin) api.clearCart().catch(() => {})
    }
  }
})
