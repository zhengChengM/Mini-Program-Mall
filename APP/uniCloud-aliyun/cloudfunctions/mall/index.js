'use strict'

/**
 * 拾野商城统一数据云函数（uniCloud 阿里云版）
 * 前端通过 /src/api/index.js 切换 USE_MOCK = false 后调用本云函数。
 * 集合：mall-goods / mall-comments / mall-coupons / mall-orders / mall-users / mall-home
 */
const db = uniCloud.database()
const dbCmd = db.command

const ok = (data) => ({ code: 0, data })

exports.main = async (event) => {
  const { action, ...params } = event || {}

  switch (action) {
    case 'mall-get-home': {
      const [home, goods] = await Promise.all([
        db.collection('mall-home').limit(1).get(),
        db.collection('mall-goods').where({ onSale: true }).orderBy('sold', 'desc').limit(3).get()
      ])
      return ok({ ...(home.data[0] || {}), spots: goods.data })
    }

    case 'mall-get-categories':
      return ok((await db.collection('mall-goods').field({ category: true }).get()).data)

    case 'mall-get-goods': {
      const { keyword = '', category = 'all', sort = 'default', minPrice = 0, maxPrice = 0 } = params
      let query = { onSale: true }
      if (category !== 'all') query.category = category
      if (minPrice || maxPrice) {
        query.price = maxPrice
          ? dbCmd.gte(minPrice).and(dbCmd.lte(maxPrice))
          : dbCmd.gte(minPrice)
      }
      if (keyword) query.name = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      const order = {
        sales: ['sold', 'desc'],
        priceAsc: ['price', 'asc'],
        priceDesc: ['price', 'desc'],
        new: ['created_at', 'desc']
      }[sort]
      let ref = db.collection('mall-goods').where(query)
      if (order) ref = ref.orderBy(order[0], order[1])
      return ok((await ref.get()).data)
    }

    case 'mall-get-goods-detail':
      return ok((await db.collection('mall-goods').doc(params.id).get()).data[0])

    case 'mall-get-comments':
      return ok((await db.collection('mall-comments').where({ goodsId: params.goodsId }).limit(20).get()).data)

    case 'mall-get-coupons':
      return ok((await db.collection('mall-coupons').where({ active: true }).get()).data)

    case 'mall-get-orders': {
      const query = { user_id: params.uid }
      if (params.status && params.status !== 'all') query.status = params.status
      return ok((await db.collection('mall-orders').where(query).orderBy('created_at', 'desc').get()).data)
    }

    case 'mall-get-wallet': {
      const user = (await db.collection('mall-users').doc(params.uid).get()).data[0] || {}
      const transactions = (await db.collection('mall-wallet-logs').where({ user_id: params.uid }).orderBy('created_at', 'desc').limit(20).get()).data
      return ok({
        balance: user.balance || 0,
        points: user.points || 0,
        couponCount: user.couponCount || 0,
        transactions
      })
    }

    case 'mall-get-promotion': {
      const user = (await db.collection('mall-users').doc(params.uid).get()).data[0] || {}
      return ok({
        inviteCode: user.invite_code || '',
        stats: user.promotion_stats || { team: 0, monthCommission: 0, totalCommission: 0, pending: 0 },
        records: [],
        steps: ['复制邀请链接或海报', '好友通过你的链接完成首单', '佣金自动结算至钱包']
      })
    }

    default:
      return { code: 404, message: `未知的 action: ${action}` }
  }
}
