import { del, get, post, put } from './http'

/** PC 中后台接口，字段与 Mock 版保持一致，视图层无需感知数据来源 */
export const adminApi = {
  login: (account, password) => post('/admin/auth/login', { account, password }),
  me: () => get('/admin/auth/me'),

  bootstrap: () => get('/admin/bootstrap'),
  dashboard: () => get('/admin/dashboard'),
  resetDemo: () => post('/admin/reset-demo'),

  saveGoods: (payload) => post('/admin/goods', payload),
  setGoodsStatus: ({ ids, status }) => post('/admin/goods/status', { ids, status }),
  removeGoods: (ids) => del(`/admin/goods?ids=${ids.join(',')}`),

  saveCategory: (payload) => post('/admin/categories', payload),
  removeCategory: (id) => del(`/admin/categories/${id}`),
  moveCategory: (id, direction) => post(`/admin/categories/${id}/move?direction=${direction}`),

  shipOrder: (id, payload) => post(`/admin/orders/${id}/ship`, payload),
  appendExpressNode: (id, text) => post(`/admin/orders/${id}/express/nodes`, { text }),
  approveRefund: (id) => post(`/admin/orders/${id}/refund/approve`),
  rejectRefund: (id) => post(`/admin/orders/${id}/refund/reject`),

  getMember: (id) => get(`/admin/members/${id}`),

  saveCoupon: (payload) => post('/admin/coupons', payload),
  toggleCoupon: (id) => post(`/admin/coupons/${id}/toggle`),
  removeCoupon: (id) => del(`/admin/coupons/${id}`),
  getCouponClaims: (id) => get(`/admin/coupons/${id}/claims`),

  promotion: () => get('/admin/promotion'),
  settlePromotion: () => post('/admin/promotion/settle'),

  analytics: () => get('/admin/analytics'),
  auditLogs: (limit = 100) => get(`/admin/audit-logs?limit=${limit}`),

  replyReview: (id, reply) => post(`/admin/reviews/${id}/reply`, { reply }),
  setReviewStatus: (id, status) => post(`/admin/reviews/${id}/status`, { status }),
  removeReview: (id) => del(`/admin/reviews/${id}`),

  saveContent: (payload) => put('/admin/content', payload),
  saveSettings: (payload) => put('/admin/settings', payload)
}

export default adminApi
