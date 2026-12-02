import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    collapsed: typeof window !== 'undefined' ? window.innerWidth < 1280 : false,
    mobileOpen: false,
    toasts: [],
    seq: 0,
    confirmState: null
  }),

  actions: {
    toggleSidebar() {
      this.collapsed = !this.collapsed
    },

    toggleMobile() {
      this.mobileOpen = !this.mobileOpen
    },

    closeMobile() {
      this.mobileOpen = false
    },

    toast(message, type = 'success') {
      const id = ++this.seq
      this.toasts.push({ id, message, type })
      setTimeout(() => this.dismiss(id), 2800)
    },

    dismiss(id) {
      this.toasts = this.toasts.filter((item) => item.id !== id)
    },

    /** 全局确认弹窗，返回 Promise<boolean> */
    confirm({
      title = '确认操作',
      message = '',
      detail = '',
      confirmText = '确认',
      cancelText = '取消',
      danger = false
    } = {}) {
      return new Promise((resolve) => {
        this.confirmState = {
          title,
          message,
          detail,
          confirmText,
          cancelText,
          danger,
          resolve
        }
      })
    },

    resolveConfirm(value) {
      this.confirmState?.resolve?.(value)
      this.confirmState = null
    }
  }
})
