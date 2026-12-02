import theme from '@/theme'
import { del, get, patch, post, upload } from './request'

/**
 * 数据访问层（统一出口）
 * ------------------------------------------------------------------
 * 全部接口由 Python 服务端（API 目录）提供，页面与 Store 只依赖这里的方法签名。
 * 需要回退到本地 Mock 时，把 USE_MOCK 置回 true 并恢复 mock 分支即可。
 */
export const USE_MOCK = false

const themeKey = () => theme.key || 'shiye'

/** 订单状态文案，保持同步取值，避免页面额外等待 */
export const ORDER_STATUS_MAP = {
  unpaid: { label: '待付款', desc: '请在 30 分钟内完成支付' },
  unshipped: { label: '待发货', desc: '商家正在为你打包' },
  shipped: { label: '待收货', desc: '包裹正在路上' },
  unrated: { label: '待评价', desc: '说说你的使用感受' },
  refund: { label: '退款中', desc: '退款申请处理中' },
  refunded: { label: '已退款', desc: '款项已退回' },
  completed: { label: '已完成', desc: '感谢你的支持' },
  cancelled: { label: '已取消', desc: '订单已关闭' }
}

export const api = {
  /* ---------------- 商城 ---------------- */
  getHome: () => get('/mall/home', { theme: themeKey() }),
  getCategories: () => get('/mall/categories', { theme: themeKey() }),
  getGoodsList: ({ keyword = '', category = 'all', sort = 'default', minPrice = 0, maxPrice = 0, services = [] } = {}) =>
    get('/mall/goods', {
      theme: themeKey(),
      keyword,
      category,
      sort,
      minPrice,
      maxPrice,
      services: services.join(',')
    }),
  getGoodsDetail: (id) => get(`/mall/goods/${id}`, { theme: themeKey() }),
  getComments: (goodsId) => get(`/mall/goods/${goodsId}/comments`, { theme: themeKey() }),
  getCoupons: () => get('/mall/coupons', { theme: themeKey() }),
  getMyCoupons: (status = 'all') => get('/mall/coupons/mine', { theme: themeKey(), status }),
  claimCoupon: (id) => post(`/mall/coupons/${id}/claim?theme=${themeKey()}`),
  getOrders: (status) => get('/mall/orders', { theme: themeKey(), status: status || 'all' }),
  getOrder: (id) => get(`/mall/orders/${id}`),
  getOrderStatusMap: () => ORDER_STATUS_MAP,
  getWallet: () => get('/mall/wallet', { theme: themeKey() }),
  getPointsOverview: () => get('/mall/points', { theme: themeKey() }),
  getNotifications: () => get('/mall/notifications', { theme: themeKey() }),
  readNotification: (id) => post(`/mall/notifications/${id}/read`),
  readAllNotifications: () => post('/mall/notifications/read-all', { theme: themeKey() }),
  rechargeWallet: (amount) => post(`/mall/wallet/recharge?theme=${themeKey()}`, { amount }),
  withdrawWallet: (amount) => post(`/mall/wallet/withdraw?theme=${themeKey()}`, { amount }),
  exchangePoints: (points) => post(`/mall/wallet/exchange?theme=${themeKey()}`, { points }),
  getPromotion: () => get('/mall/promotion', { theme: themeKey() }),

  /* ---------------- 账户 ---------------- */
  login: (account, password) => post('/auth/login', { account, password }),
  loginByProvider: (provider) => post('/auth/provider', { provider }),
  register: (payload) => post('/auth/register', payload),
  getProfile: () => get('/auth/me'),
  updateProfile: (payload) => patch('/auth/me', payload),
  deleteAccount: () => del('/auth/me'),
  logout: () => post('/auth/logout'),

  /* ---------------- 收货地址 ---------------- */
  getAddresses: () => get('/mall/addresses'),
  saveAddress: (payload) => post('/mall/addresses', payload),
  deleteAddress: (id) => del(`/mall/addresses/${id}`),
  setDefaultAddress: (id) => post(`/mall/addresses/${id}/default`),

  /* ---------------- 交易 ---------------- */
  createOrder: ({ items, addressId, address, remark, couponId }) =>
    post('/mall/orders', { items, addressId, address, remark, couponId, theme: themeKey() }),
  previewOrder: ({ items, couponId }) =>
    post('/mall/orders/preview', { items, couponId, theme: themeKey() }),
  payOrder: (id, usePoints = false, payMethod = 'balance') =>
    post(`/mall/orders/${id}/pay?usePoints=${usePoints ? 'true' : 'false'}&payMethod=${payMethod}`),
  cancelOrder: (id) => post(`/mall/orders/${id}/cancel`),
  confirmOrder: (id) => post(`/mall/orders/${id}/confirm`),
  refundOrder: (id, payload = {}) => post(`/mall/orders/${id}/refund`, payload),
  reviewOrder: (id, payload) => post(`/mall/orders/${id}/review`, payload),
  getOrderReviews: (id) => get(`/mall/orders/${id}/reviews`),
  getReview: (pk) => get(`/mall/reviews/${pk}`),
  followUpReview: (pk, payload) => post(`/mall/reviews/${pk}/follow-up`, payload),
  uploadImage: (filePath) => upload(filePath),

  /* ---------------- 购物车 / 收藏 ---------------- */
  getCart: () => get('/mall/cart', { theme: themeKey() }),
  addToCart: ({ goodsId, spec, qty }) => post(`/mall/cart?theme=${themeKey()}`, { goodsId, spec, qty }),
  updateCart: (goodsId, payload) => patch(`/mall/cart/${goodsId}?theme=${themeKey()}`, payload),
  removeCart: (goodsId, spec = '') =>
    del(`/mall/cart/${goodsId}?theme=${themeKey()}&spec=${encodeURIComponent(spec)}`),
  clearCart: () => del(`/mall/cart?theme=${themeKey()}`),
  getFavorites: () => get('/mall/favorites', { theme: themeKey() }),
  toggleFavorite: (goodsId) => post(`/mall/favorites/${goodsId}?theme=${themeKey()}`)
}

export default api
