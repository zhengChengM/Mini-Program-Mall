const BASE_URL = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8200'
const API_PREFIX = '/api/v1'
const AUTH_KEY = 'shiye_admin_auth_v1'

const readToken = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null')?.token || ''
  } catch (e) {
    return ''
  }
}

export const request = async (method, path, body) => {
  const token = readToken()
  const response = await fetch(`${BASE_URL}${API_PREFIX}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  })
  const payload = await response.json().catch(() => ({}))
  if (payload.code === 0) return payload.data
  throw new Error(payload.message || '请求失败')
}

export const get = (path) => request('GET', path)
export const post = (path, body) => request('POST', path, body)
export const put = (path, body) => request('PUT', path, body)
export const del = (path) => request('DELETE', path)

export { BASE_URL }
