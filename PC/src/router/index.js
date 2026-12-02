import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMallStore } from '@/stores/mall'
import { findNav } from '@/config/nav'

const AdminLayout = () => import('@/components/layout/AdminLayout.vue')

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true, title: '登录' }
  },
  {
    path: '/',
    component: AdminLayout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '工作台' }
      },
      {
        path: 'goods',
        name: 'goods',
        component: () => import('@/views/GoodsView.vue'),
        meta: { title: '商品管理' }
      },
      {
        path: 'categories',
        name: 'categories',
        component: () => import('@/views/CategoriesView.vue'),
        meta: { title: '分类管理' }
      },
      {
        path: 'orders',
        name: 'orders',
        component: () => import('@/views/OrdersView.vue'),
        meta: { title: '订单管理' }
      },
      {
        path: 'members',
        name: 'members',
        component: () => import('@/views/MembersView.vue'),
        meta: { title: '会员管理' }
      },
      {
        path: 'marketing/coupons',
        name: 'coupons',
        component: () => import('@/views/CouponsView.vue'),
        meta: { title: '优惠券' }
      },
      {
        path: 'marketing/promotion',
        name: 'promotion',
        component: () => import('@/views/PromotionView.vue'),
        meta: { title: '推广分销' }
      },
      {
        path: 'content',
        name: 'content',
        component: () => import('@/views/ContentView.vue'),
        meta: { title: '首页装修' }
      },
      {
        path: 'reviews',
        name: 'reviews',
        component: () => import('@/views/ReviewsView.vue'),
        meta: { title: '评价管理' }
      },
      {
        path: 'settings',
        name: 'settings',
        component: () => import('@/views/SettingsView.vue'),
        meta: { title: '系统设置' }
      }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!to.meta.public && !auth.isLogin) {
    return { name: 'login', query: to.fullPath === '/' ? {} : { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.isLogin) return { name: 'dashboard' }
  // 已登录用户进入受保护页面时，确保后台数据已加载（刷新场景）
  if (auth.isLogin && !to.meta.public) {
    await useMallStore().init().catch(() => {})
  }
  return true
})

router.afterEach((to) => {
  const nav = findNav(to.name)
  document.title = `${nav?.label || to.meta.title || '中台'} · 拾野 SHIYE`
})

export default router
