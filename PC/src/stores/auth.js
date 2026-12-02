import { defineStore } from 'pinia'
import adminApi from '@/api'
import { useMallStore } from './mall'

const KEY = 'shiye_admin_auth_v1'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: '',
    user: null
  }),

  getters: {
    isLogin: (state) => Boolean(state.token),
    displayName: (state) => state.user?.name || '管理员'
  },

  actions: {
    init() {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
        if (saved?.token) {
          this.token = saved.token
          this.user = saved.user
        }
      } catch (e) {
        localStorage.removeItem(KEY)
      }
    },

    async login({ account, password }) {
      const name = String(account || '').trim()
      if (!name || !password) return { ok: false, message: '请输入账号与密码' }
      try {
        const data = await adminApi.login(name, password)
        this.token = data.token
        this.user = data.user
        localStorage.setItem(KEY, JSON.stringify({ token: this.token, user: this.user }))
        return { ok: true }
      } catch (error) {
        return { ok: false, message: error.message }
      }
    },

    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem(KEY)
      // 清除后台数据缓存，下次登录重新拉取
      useMallStore().$reset()
    }
  }
})
