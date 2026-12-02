export const navGroups = [
  {
    group: '概览',
    items: [{ name: 'dashboard', path: '/dashboard', label: '工作台', icon: 'dashboard' }]
  },
  {
    group: '商品',
    items: [
      { name: 'goods', path: '/goods', label: '商品管理', icon: 'goods' },
      { name: 'categories', path: '/categories', label: '分类管理', icon: 'category' },
      { name: 'reviews', path: '/reviews', label: '评价管理', icon: 'review', badge: 'pendingReviews' }
    ]
  },
  {
    group: '交易',
    items: [
      { name: 'orders', path: '/orders', label: '订单管理', icon: 'order', badge: 'pendingShip' },
      { name: 'members', path: '/members', label: '会员管理', icon: 'member' }
    ]
  },
  {
    group: '营销',
    items: [
      { name: 'coupons', path: '/marketing/coupons', label: '优惠券', icon: 'coupon' },
      { name: 'promotion', path: '/marketing/promotion', label: '推广分销', icon: 'promotion' }
    ]
  },
  {
    group: '内容',
    items: [{ name: 'content', path: '/content', label: '首页装修', icon: 'content' }]
  },
  {
    group: '系统',
    items: [{ name: 'settings', path: '/settings', label: '系统设置', icon: 'settings' }]
  }
]

export const navFlat = navGroups.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.group }))
)

export const findNav = (name) => navFlat.find((item) => item.name === name)
