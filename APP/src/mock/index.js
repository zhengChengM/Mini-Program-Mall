import theme from '@/theme'
import shiye from './themes/shiye'
import studio from './themes/studio'
import anime from './themes/anime'
import scifi from './themes/scifi'
import minimal from './themes/minimal'

/**
 * 按当前主题输出对应的 Mock 数据。
 * 新增主题时：在 themes/ 下补一份数据，并在这里注册即可。
 */
const datasets = { shiye, studio, anime, scifi, minimal }
const active = datasets[theme.key] || shiye

export const categories = active.categories
export const goods = active.goods
export const getGoodsById = active.getGoodsById
export const homeData = active.homeData
export const getCommentsByGoods = active.getCommentsByGoods
export const coupons = active.coupons
export const orders = active.orders
export const wallet = active.wallet
export const promotion = active.promotion
export const orderStatusMap = active.orderStatusMap

export default active
