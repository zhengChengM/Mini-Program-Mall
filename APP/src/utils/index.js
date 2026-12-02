import { toast } from './feedback'

export { toast, confirmDialog, promptDialog, actionSheet, showLoading, hideLoading } from './feedback'

export const formatPrice = (value) => {
  const number = Number(value) || 0
  return Number.isInteger(number) ? String(number) : number.toFixed(2)
}

export const maskPhone = (phone = '') => (phone.length === 11 ? `${phone.slice(0, 3)}****${phone.slice(-4)}` : phone)

export const copyText = (text, tip = '已复制') => {
  uni.setClipboardData({
    data: String(text),
    success: () => toast(tip)
  })
}

export const statusBarHeight = () => {
  try {
    return uni.getSystemInfoSync().statusBarHeight || 20
  } catch (e) {
    return 20
  }
}

/**
 * 小程序端右上角胶囊占位（px），避免自定义导航内容被胶囊遮挡。
 * H5 / App 返回 0。
 */
export const capsuleGap = () => {
  try {
    const rect = uni.getMenuButtonBoundingClientRect && uni.getMenuButtonBoundingClientRect()
    if (rect && rect.width) return Math.ceil(uni.getSystemInfoSync().windowWidth - rect.left + 8)
  } catch (e) {
    return 0
  }
  return 0
}
