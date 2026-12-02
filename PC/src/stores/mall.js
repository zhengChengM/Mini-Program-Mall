import { defineStore } from 'pinia'
import adminApi from '@/api'
import { fmtDate } from '@/utils/format'

/**
 * PC 中后台数据中心
 * ------------------------------------------------------------------
 * 数据统一由 Python 服务端提供，store 只缓存与本地派生计算，不再落 localStorage。
 * 视图层消费方式与原 Mock 版保持一致（getters / action 签名不变）。
 */

const CHART_COLORS = ['#1f3a2e', '#2c5344', '#b65c3f', '#c7a469', '#8c8a7f', '#d9cbb4']

const dayKey = (offset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return fmtDate(d)
}

const isPaid = (order) => !['unpaid', 'refunded'].includes(order.status)
const orderDay = (order) => String(order.createTime).slice(0, 10)

/** 首页装修结构的兜底，避免服务端数据不完整时页面渲染报错 */
const DEFAULT_CONTENT = {
  heroes: [],
  notes: [],
  featuredTitle: '本周精选',
  featuredDesc: '',
  featured: [],
  talentsTitle: '达人推荐',
  talentsDesc: '',
  editorial: { eyebrow: '', title: '', desc: '', image: '', cta: '', categoryId: '' },
  talents: [],
  story: { eyebrow: '', title: '', desc: '', image: '', points: [] },
  gift: { eyebrow: '', title: '', desc: '', image: '', cta: '', goodsId: '' },
  updatedAt: ''
}

const normalizeContent = (content) => {
  const merged = { ...DEFAULT_CONTENT, ...(content || {}) }
  merged.heroes = merged.heroes || []
  merged.notes = merged.notes || []
  merged.featured = merged.featured || []
  merged.talents = merged.talents || []
  merged.editorial = { ...DEFAULT_CONTENT.editorial, ...(merged.editorial || {}) }
  merged.story = { ...DEFAULT_CONTENT.story, ...(merged.story || {}) }
  merged.gift = { ...DEFAULT_CONTENT.gift, ...(merged.gift || {}) }
  return merged
}

export const useMallStore = defineStore('mall', {
  state: () => ({
    goods: [],
    categories: [],
    orders: [],
    members: [],
    coupons: [],
    reviews: [],
    content: normalizeContent(),
    settings: {},
    demoDay: fmtDate(new Date()),
    loading: false,
    loaded: false
  }),

  getters: {
    categoryMap: (state) =>
      state.categories.reduce((map, item) => ({ ...map, [item.id]: item }), {}),
    goodsMap: (state) => state.goods.reduce((map, item) => ({ ...map, [item.id]: item }), {}),

    pendingShip: (state) => state.orders.filter((order) => order.status === 'unshipped').length,
    refunding: (state) => state.orders.filter((order) => order.status === 'refund').length,
    pendingReviews: (state) =>
      state.reviews.filter((item) => item.status === 'pending').length,
    lowStockGoods: (state) =>
      state.goods.filter(
        (item) => item.status === 'on' && item.stock <= (state.settings?.notice?.lowStockValue || 60)
      ),
    onSaleGoods: (state) => state.goods.filter((item) => item.status === 'on').length,

    metrics: (state) => {
      const today = dayKey(0)
      const yesterday = dayKey(-1)
      const todayList = state.orders.filter((order) => orderDay(order) === today)
      const yesterdayList = state.orders.filter((order) => orderDay(order) === yesterday)
      const revenueOf = (list) =>
        list.filter(isPaid).reduce((sum, order) => sum + Number(order.total || 0), 0)
      const revenue = revenueOf(todayList)
      const prevRevenue = revenueOf(yesterdayList)
      const paidCount = todayList.filter(isPaid).length
      const prevPaidCount = yesterdayList.filter(isPaid).length
      const pct = (current, prev) => {
        if (!prev) return current ? 100 : 0
        return Number((((current - prev) / prev) * 100).toFixed(1))
      }
      const newMembers = state.members.filter((item) => item.joinedAt === today).length
      const prevNewMembers = state.members.filter((item) => item.joinedAt === yesterday).length
      return {
        revenue,
        orders: todayList.length,
        paidCount,
        avg: paidCount ? Number((revenue / paidCount).toFixed(2)) : 0,
        newMembers,
        revenuePct: pct(revenue, prevRevenue),
        ordersPct: pct(todayList.length, yesterdayList.length),
        avgPct: pct(
          paidCount ? revenue / paidCount : 0,
          prevPaidCount ? prevRevenue / prevPaidCount : 0
        ),
        membersPct: pct(newMembers, prevNewMembers)
      }
    },

    salesSeries: (state) => (days = 14) => {
      const list = []
      for (let i = days - 1; i >= 0; i -= 1) {
        const key = dayKey(-i)
        const dayOrders = state.orders.filter((order) => orderDay(order) === key)
        list.push({
          date: key,
          label: key.slice(5).replace('-', '/'),
          revenue: dayOrders.filter(isPaid).reduce((sum, order) => sum + Number(order.total || 0), 0),
          orders: dayOrders.length
        })
      }
      return list
    },

    categoryShare: (state) => {
      const limit = dayKey(-30)
      const tallies = {}
      state.orders
        .filter((order) => isPaid(order) && orderDay(order) >= limit)
        .forEach((order) => {
          order.items.forEach((item) => {
            const good = state.goods.find((row) => row.id === item.goodsId)
            if (!good) return
            tallies[good.category] = (tallies[good.category] || 0) + item.price * item.qty
          })
        })
      const total = Object.values(tallies).reduce((sum, value) => sum + value, 0) || 1
      return state.categories
        .map((category, index) => ({
          key: category.id,
          name: category.name,
          value: Math.round(tallies[category.id] || 0),
          color: CHART_COLORS[index % CHART_COLORS.length]
        }))
        .filter((item) => item.value > 0)
        .sort((a, b) => b.value - a.value)
        .map((item) => ({ ...item, pct: Number(((item.value / total) * 100).toFixed(1)) }))
    },

    topGoods: (state) =>
      state.goods
        .slice()
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 5),

    recentOrders: (state) =>
      state.orders
        .slice()
        .sort((a, b) => b.createTime.localeCompare(a.createTime))
        .slice(0, 7)
  },

  actions: {
    /** 从服务端一次性拉取全量后台数据 */
    async init() {
      if (this.loaded) return
      this.loading = true
      try {
        const data = await adminApi.bootstrap()
        this.goods = data.goods || []
        this.categories = data.categories || []
        this.orders = data.orders || []
        this.members = data.members || []
        this.coupons = data.coupons || []
        this.reviews = data.reviews || []
        this.content = normalizeContent(data.content)
        this.settings = data.settings || {}
        this.demoDay = data.demoDay || fmtDate(new Date())
        this.loaded = true
      } finally {
        this.loading = false
      }
    },

    /** 兼容旧调用：数据已由服务端持久化，本地无需再写 localStorage */
    persist() {},

    async resetDemo() {
      await adminApi.resetDemo()
      await this.init()
    },

    /* ---------------- 商品 ---------------- */
    async saveGoods(payload) {
      const saved = await adminApi.saveGoods(payload)
      const index = this.goods.findIndex((item) => item.id === saved.id)
      if (index > -1) this.goods.splice(index, 1, saved)
      else this.goods.unshift(saved)
    },

    async setGoodsStatus(ids, status) {
      await adminApi.setGoodsStatus({ ids, status })
      const set = new Set(ids)
      this.goods.forEach((item) => {
        if (set.has(item.id)) item.status = status
      })
    },

    async removeGoods(ids) {
      await adminApi.removeGoods(ids)
      const set = new Set(ids)
      this.goods = this.goods.filter((item) => !set.has(item.id))
    },

    /* ---------------- 分类 ---------------- */
    async saveCategory(payload) {
      const saved = await adminApi.saveCategory(payload)
      const index = this.categories.findIndex((item) => item.id === saved.id)
      if (index > -1) this.categories.splice(index, 1, saved)
      else this.categories.push(saved)
    },

    async removeCategory(id) {
      try {
        await adminApi.removeCategory(id)
        this.categories = this.categories.filter((item) => item.id !== id)
        return { ok: true }
      } catch (error) {
        return { ok: false, message: error.message }
      }
    },

    async moveCategory(id, direction) {
      await adminApi.moveCategory(id, direction)
      const list = this.categories.slice().sort((a, b) => a.sort - b.sort)
      const index = list.findIndex((item) => item.id === id)
      const target = index + (direction === 'up' ? -1 : 1)
      if (index < 0 || target < 0 || target >= list.length) return
      const sort = list[index].sort
      list[index].sort = list[target].sort
      list[target].sort = sort
      this.categories = list
    },

    /* ---------------- 订单 ---------------- */
    async shipOrder(id, { company, no, note = '' }) {
      const updated = await adminApi.shipOrder(id, { company, no, note })
      const order = this.orders.find((item) => item.id === id)
      if (order) Object.assign(order, updated)
    },

    async appendExpressNode(id, text) {
      const updated = await adminApi.appendExpressNode(id, text)
      const order = this.orders.find((item) => item.id === id)
      if (order) Object.assign(order, updated)
    },

    async approveRefund(id) {
      const updated = await adminApi.approveRefund(id)
      const order = this.orders.find((item) => item.id === id)
      if (order) Object.assign(order, updated)
    },

    async rejectRefund(id) {
      const updated = await adminApi.rejectRefund(id)
      const order = this.orders.find((item) => item.id === id)
      if (order) Object.assign(order, updated)
    },

    /* ---------------- 优惠券 ---------------- */
    async saveCoupon(payload) {
      const saved = await adminApi.saveCoupon(payload)
      const index = this.coupons.findIndex((item) => item.id === saved.id)
      if (index > -1) this.coupons.splice(index, 1, saved)
      else this.coupons.unshift(saved)
    },

    async toggleCoupon(id) {
      const saved = await adminApi.toggleCoupon(id)
      const coupon = this.coupons.find((item) => item.id === id)
      if (coupon) Object.assign(coupon, saved)
    },

    async removeCoupon(id) {
      await adminApi.removeCoupon(id)
      this.coupons = this.coupons.filter((item) => item.id !== id)
    },

    /* ---------------- 评价 ---------------- */
    async replyReview(id, text) {
      const saved = await adminApi.replyReview(id, text)
      const review = this.reviews.find((item) => item.id === id)
      if (review) Object.assign(review, saved)
    },

    async setReviewStatus(id, status) {
      const saved = await adminApi.setReviewStatus(id, status)
      const review = this.reviews.find((item) => item.id === id)
      if (review) Object.assign(review, saved)
    },

    async removeReview(id) {
      await adminApi.removeReview(id)
      this.reviews = this.reviews.filter((item) => item.id !== id)
    },

    /* ---------------- 内容 / 设置 ---------------- */
    async saveContent(payload) {
      const saved = await adminApi.saveContent(payload)
      this.content = normalizeContent(saved)
    },

    async saveSettings(patch) {
      const saved = await adminApi.saveSettings(patch)
      this.settings = saved
    }
  }
})
