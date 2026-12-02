import { reactive } from 'vue'

/**
 * 全局主题反馈状态
 * ------------------------------------------------------------------
 * 所有弹窗类交互（轻提示 / 确认 / 输入 / 动作面板）统一走这里，
 * 由页面内的 <AppFeedback /> 使用项目主题样式渲染，避免调用原生弹窗。
 */
export const feedbackState = reactive({
  toast: { visible: false, text: '' },
  loading: { visible: false, text: '' },
  dialog: {
    visible: false,
    mode: 'confirm',
    title: '',
    message: '',
    detail: '',
    confirmText: '确认',
    cancelText: '取消',
    danger: false,
    showCancel: true,
    placeholder: '',
    inputType: 'text',
    value: '',
    resolve: null
  },
  sheet: {
    visible: false,
    title: '',
    items: [],
    resolve: null
  }
})

let toastTimer = null

export const showLoading = (text = '处理中') => {
  feedbackState.loading.text = String(text)
  feedbackState.loading.visible = true
}

export const hideLoading = () => {
  feedbackState.loading.visible = false
}

export const toast = (text, duration = 1800) => {
  if (text === undefined || text === null || text === '') return
  feedbackState.toast.text = String(text)
  feedbackState.toast.visible = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    feedbackState.toast.visible = false
  }, duration)
}

const openDialog = (mode, options, resolve) => {
  Object.assign(feedbackState.dialog, {
    visible: true,
    mode,
    title: options.title || '提示',
    message: options.message || '',
    detail: options.detail || '',
    confirmText: options.confirmText || '确认',
    cancelText: options.cancelText || '取消',
    danger: Boolean(options.danger),
    showCancel: options.showCancel !== false,
    placeholder: options.placeholder || '',
    inputType: options.inputType || 'text',
    value: options.value || '',
    resolve
  })
}

export const confirmDialog = (options = {}) =>
  new Promise((resolve) => {
    openDialog('confirm', options, resolve)
  })

export const promptDialog = (options = {}) =>
  new Promise((resolve) => {
    openDialog('prompt', { ...options, showCancel: true }, resolve)
  })

export const actionSheet = ({ title = '', items = [] } = {}) =>
  new Promise((resolve) => {
    Object.assign(feedbackState.sheet, {
      visible: true,
      title,
      items: items.map((item) => String(item)),
      resolve
    })
  })

const closeDialog = (result) => {
  const resolve = feedbackState.dialog.resolve
  feedbackState.dialog.visible = false
  feedbackState.dialog.resolve = null
  if (resolve) resolve(result)
}

export const resolveDialog = (confirmed) => {
  if (!confirmed) {
    closeDialog(false)
    return
  }
  if (feedbackState.dialog.mode === 'prompt') {
    const value = String(feedbackState.dialog.value || '').trim()
    if (!value) {
      toast('请输入内容')
      return
    }
    closeDialog(value)
    return
  }
  closeDialog(true)
}

export const resolveSheet = (index) => {
  const resolve = feedbackState.sheet.resolve
  feedbackState.sheet.visible = false
  feedbackState.sheet.resolve = null
  if (resolve) resolve(index)
}
