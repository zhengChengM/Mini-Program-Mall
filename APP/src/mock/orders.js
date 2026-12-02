import { getGoodsById } from './goods'

const item = (goodsId, spec, qty) => {
  const goods = getGoodsById(goodsId)
  return {
    goodsId,
    name: goods.name,
    cover: goods.cover,
    spec,
    price: goods.price,
    qty
  }
}

export const orderStatusMap = {
  unpaid: { label: '待付款', desc: '请在 30 分钟内完成支付' },
  unshipped: { label: '待发货', desc: '商家正在为你打包' },
  shipped: { label: '待收货', desc: '包裹正在路上' },
  unrated: { label: '待评价', desc: '说说你的使用感受' },
  refund: { label: '退款中', desc: '退款申请处理中' },
  completed: { label: '已完成', desc: '感谢你的支持' }
}

export const orders = [
  {
    id: 'o1',
    no: 'SY202610120018',
    status: 'unpaid',
    createTime: '2026-10-12 20:18',
    items: [item('g001', '燕麦白 · 一壶两杯', 1)],
    freight: 0,
    total: 268
  },
  {
    id: 'o2',
    no: 'SY202610100042',
    status: 'unshipped',
    createTime: '2026-10-10 09:32',
    items: [item('g007', '经典拼配 · 10 片', 2)],
    freight: 0,
    total: 178
  },
  {
    id: 'o3',
    no: 'SY202610080067',
    status: 'shipped',
    createTime: '2026-10-08 14:05',
    items: [item('g010', '暖砂 · 180×30cm', 1)],
    freight: 0,
    total: 398,
    express: { company: '顺丰速运', no: 'SF1234567890123' }
  },
  {
    id: 'o4',
    no: 'SY202609280031',
    status: 'unrated',
    createTime: '2026-09-28 11:20',
    items: [
      item('g003', '白桦林 · 180g', 1),
      item('g014', '罐装 · 50g', 2)
    ],
    freight: 0,
    total: 304
  },
  {
    id: 'o5',
    no: 'SY202609150009',
    status: 'completed',
    createTime: '2026-09-15 16:40',
    items: [item('g008', '小号 · 30cm', 1)],
    freight: 0,
    total: 119
  }
]

export const wallet = {
  balance: 328.5,
  points: 1260,
  couponCount: 4,
  transactions: [
    { id: 'w1', type: 'income', title: '推广佣金入账', time: '2026-10-12 10:24', amount: 28.6 },
    { id: 'w2', type: 'expense', title: '订单 SY202609280031', time: '2026-09-28 11:20', amount: -304 },
    { id: 'w3', type: 'income', title: '退款到账', time: '2026-09-20 15:02', amount: 129 },
    { id: 'w4', type: 'income', title: '充值', time: '2026-09-10 09:18', amount: 500 },
    { id: 'w5', type: 'expense', title: '订单 SY202609150009', time: '2026-09-15 16:40', amount: -119 }
  ]
}

export const promotion = {
  inviteCode: 'SHIYE8K2',
  level: '山野合伙人',
  eyebrow: 'SHIYE PARTNER · 山野合伙人',
  titleLines: ['邀请好友', '一起拾野'],
  stats: {
    team: 12,
    monthCommission: 286.4,
    totalCommission: 1240.6,
    pending: 64.2
  },
  records: [
    { id: 'p1', name: '林**', action: '邀请好友下单', time: '2026-10-11', amount: 42.8 },
    { id: 'p2', name: '周**', action: '好友复购', time: '2026-10-06', amount: 18.4 },
    { id: 'p3', name: '陈**', action: '邀请好友下单', time: '2026-09-29', amount: 36.0 }
  ],
  steps: ['复制邀请链接或海报', '好友通过你的链接完成首单', '佣金自动结算至钱包']
}
