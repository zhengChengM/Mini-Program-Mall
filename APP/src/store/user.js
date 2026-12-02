import { defineStore } from 'pinia'
import { api } from '@/api'
import { getToken, setToken } from '@/api/request'

const USER_KEY = 'sy_user_v1'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    profile: null,
    favorites: [],
    favoriteGoods: []
  }),

  getters: {
    isLogin: (state) => !!state.token,
    nickname: (state) => state.profile?.nickname || '未登录',
    favoriteCount: (state) => state.favorites.length
  },

  actions: {
    init() {
      const cache = uni.getStorageSync(USER_KEY)
      if (cache) {
        this.profile = cache.profile || null
        this.favorites = cache.favorites || []
      }
      this.token = getToken()
      if (!this.token) return
      // 已登录则同步服务端的最新资料与收藏
      Promise.all([api.getProfile(), api.getFavorites()])
        .then(([profile, goods]) => {
          this.profile = profile
          this.favoriteGoods = goods
          this.favorites = goods.map((item) => item.id)
          this.persist()
        })
        .catch(() => {})
    },

    persist() {
      uni.setStorageSync(USER_KEY, {
        profile: this.profile,
        favorites: this.favorites
      })
    },

    applySession(session) {
      this.token = session.token
      this.profile = session.profile
      setToken(session.token)
      this.persist()
      this.loadFavorites()
      return this.profile
    },

    loadFavorites() {
      if (!this.token) return Promise.resolve([])
      return api
        .getFavorites()
        .then((goods) => {
          this.favoriteGoods = goods
          this.favorites = goods.map((item) => item.id)
          this.persist()
          return goods
        })
        .catch(() => [])
    },

    /** 第三方登录：weixin / alipay / toutiao */
    loginWithProvider(provider) {
      return api.loginByProvider(provider).then((session) => this.applySession(session))
    },

    loginByPhone(phone) {
      return api.login(phone, '1234').then((session) => this.applySession(session))
    },

    loginByEmail(email, password = '123456') {
      return api.login(email, password).then((session) => this.applySession(session))
    },

    register({ nickname, phone, email, password, inviteCode }) {
      return api
        .register({ nickname, phone, email, password: password || '123456', inviteCode })
        .then((session) => {
          this.favorites = []
          this.favoriteGoods = []
          return this.applySession(session)
        })
    },

    updateProfile(patch) {
      if (!this.profile) return Promise.resolve(null)
      return api.updateProfile(patch).then((profile) => {
        this.profile = profile
        this.persist()
        return profile
      })
    },

    isFavorite(id) {
      return this.favorites.includes(id)
    },

    toggleFavorite(id) {
      if (!this.isLogin) return Promise.resolve(false)
      return api.toggleFavorite(id).then((res) => {
        if (res.favorited) {
          if (!this.favorites.includes(id)) this.favorites.unshift(id)
        } else {
          this.favorites = this.favorites.filter((item) => item !== id)
          this.favoriteGoods = this.favoriteGoods.filter((item) => item.id !== id)
        }
        this.persist()
        this.loadFavorites()
        return res.favorited
      })
    },

    removeFavorite(id) {
      if (!this.isFavorite(id)) return Promise.resolve(false)
      return this.toggleFavorite(id)
    },

    logout() {
      api.logout().catch(() => {})
      this.token = ''
      this.profile = null
      this.favorites = []
      this.favoriteGoods = []
      setToken('')
      uni.removeStorageSync(USER_KEY)
    },

    /** 账号注销：服务端删除账号后清理本地状态（购物车由设置页统一清空） */
    async cancelAccount() {
      await api.deleteAccount()
      this.logout()
    }
  }
})
