/**
 * 服务端请求封装
 * ------------------------------------------------------------------
 * - 统一拼接服务端地址、携带登录 token、解包 { code, message, data }
 * - 服务端返回的 /img/xxx 会自动补成完整地址，其余（/static/xxx）沿用包内资源
 */
import { toast } from '@/utils/feedback'

const BASE_URL = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8200'
const API_PREFIX = '/api/v1'
const TOKEN_KEY = 'sy_token_v1'

export const getToken = () => uni.getStorageSync(TOKEN_KEY) || ''

export const setToken = (token) => {
  if (token) uni.setStorageSync(TOKEN_KEY, token)
  else uni.removeStorageSync(TOKEN_KEY)
}

const resolveImage = (value) =>
  typeof value === 'string' && (value.startsWith('/img/') || value.startsWith('/uploads/'))
    ? `${BASE_URL}${value}`
    : value

/** 递归处理接口数据里的图片路径 */
const mapImages = (payload) => {
  if (Array.isArray(payload)) return payload.map(mapImages)
  if (payload && typeof payload === 'object') {
    return Object.fromEntries(Object.entries(payload).map(([key, value]) => [key, mapImages(value)]))
  }
  return resolveImage(payload)
}

export const request = (method, path, data, options = {}) =>
  new Promise((resolve, reject) => {
    const token = getToken()
    uni.request({
      url: `${BASE_URL}${API_PREFIX}${path}`,
      method,
      data,
      timeout: 15000,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      success: (res) => {
        const body = res.data || {}
        if (body.code === 0) {
          resolve(mapImages(body.data))
          return
        }
        if (body.code === 401) setToken('')
        if (!options.silent) toast(body.message || '请求失败')
        reject(new Error(body.message || '请求失败'))
      },
      fail: (error) => {
        if (!options.silent) toast('网络连接失败，请确认服务端已启动')
        reject(error)
      }
    })
  })

export const get = (path, data, options) => request('GET', path, data, options)
export const post = (path, data, options) => request('POST', path, data, options)
export const patch = (path, data, options) => request('PATCH', path, data, options)
export const del = (path, data, options) => request('DELETE', path, data, options)

/** 上传图片，返回 { url: 服务端相对路径, full: 可直接展示的完整地址 } */
export const upload = (filePath) =>
  new Promise((resolve, reject) => {
    const token = getToken()
    uni.uploadFile({
      url: `${BASE_URL}${API_PREFIX}/mall/uploads`,
      filePath,
      name: 'file',
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success: (res) => {
        let body = {}
        try {
          body = JSON.parse(res.data || '{}')
        } catch (error) {
          body = {}
        }
        if (body.code === 0 && body.data && body.data.url) {
          resolve({ url: body.data.url, full: resolveImage(body.data.url) })
          return
        }
        if (body.code === 401) setToken('')
        toast(body.message || '上传失败')
        reject(new Error(body.message || '上传失败'))
      },
      fail: (error) => {
        toast('上传失败，请检查网络')
        reject(error)
      }
    })
  })
