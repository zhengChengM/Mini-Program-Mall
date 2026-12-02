import { categories as baseCategories, goods as baseGoods } from '../goods'
import { orderStatusMap } from '../orders'
import { makeOrder } from '../shared'

const T = '/static/themes/minimal'

const overrides = {
  g001: {
    name: '侧把壶 · 白',
    subtitle: '哑光陶 · 一壶两杯',
    price: 268,
    originPrice: 328,
    sold: 1268,
    tags: ['常备'],
    specs: [
      { name: '白 / 套装', stock: 52 },
      { name: '灰 / 套装', stock: 34 }
    ],
    intro: ['哑光釉面，器壁保留手工旋纹。', '侧把出汤稳定，适合每天使用。']
  },
  g002: {
    name: '冷萃瓶 · 透明',
    subtitle: '高硼硅 · 500ml',
    price: 198,
    originPrice: 258,
    sold: 986,
    tags: ['常备']
  },
  g003: {
    name: '香薰蜡烛 · 木质',
    subtitle: '大豆蜡 · 45 小时',
    price: 168,
    originPrice: 198,
    sold: 2140,
    tags: ['常备']
  },
  g004: {
    name: '无火香薰 · 苔藓',
    subtitle: '藤条扩香 · 150ml',
    price: 138,
    originPrice: 0,
    sold: 742,
    tags: ['常备']
  },
  g005: {
    name: '亚麻抱枕 · 燕麦',
    subtitle: '水洗亚麻 · 45×45',
    price: 129,
    originPrice: 159,
    sold: 534,
    tags: ['常备']
  },
  g006: {
    name: '藤编篮 · 原色',
    subtitle: '手工编织 · 大容量',
    price: 159,
    originPrice: 199,
    sold: 618,
    tags: ['收纳']
  },
  g007: {
    name: '咖啡礼盒 · 经典',
    subtitle: '冷萃 · 10 片 · 附杯',
    price: 89,
    originPrice: 119,
    sold: 3080,
    tags: ['礼赠']
  },
  g008: {
    name: '木托盘 · 小号',
    subtitle: '整木 · 30cm',
    price: 119,
    originPrice: 0,
    sold: 429,
    tags: ['木作']
  },
  g009: {
    name: '保温杯 · 420ml',
    subtitle: '316 不锈钢 · 轻量',
    price: 99,
    originPrice: 139,
    sold: 1860,
    tags: ['随身']
  },
  g010: {
    name: '羊绒围巾 · 驼',
    subtitle: '100% 羊绒 · 180×30',
    price: 398,
    originPrice: 498,
    sold: 328,
    tags: ['主理人推荐'],
    specs: [
      { name: '驼 / 180×30', stock: 20 },
      { name: '灰 / 180×30', stock: 15 }
    ],
    intro: ['阿拉善羊绒，细度 15.5μm。', '轻、软、保暖，适合通勤与出行。']
  },
  g011: {
    name: '手冲壶 · 600ml',
    subtitle: '细口控流 · 304 不锈钢',
    price: 239,
    originPrice: 289,
    sold: 512,
    tags: ['咖啡']
  },
  g012: {
    name: '帆布托特 · 原色',
    subtitle: '16 安帆布 · 通勤',
    price: 159,
    originPrice: 199,
    sold: 1276,
    tags: ['通勤']
  },
  g013: {
    name: '餐盘 · 四件',
    subtitle: '竹纤维 · 可机洗',
    price: 139,
    originPrice: 169,
    sold: 386,
    tags: ['餐桌']
  },
  g014: {
    name: '桂花乌龙 · 50g',
    subtitle: '三次窨制 · 当季',
    price: 68,
    originPrice: 0,
    sold: 3540,
    tags: ['当季']
  }
}

export const goods = baseGoods.map((item) => ({ ...item, ...overrides[item.id] }))
export const getGoodsById = (id) => goods.find((item) => item.id === id)

const categoryNames = {
  all: '全部',
  tea: '茶',
  scent: '香',
  object: '器',
  textile: '织',
  outdoor: '行',
  food: '食'
}

export const categories = baseCategories.map((item) => ({
  ...item,
  name: categoryNames[item.id] || item.name
}))

export const homeData = {
  heroes: [
    {
      id: 'h1',
      eyebrow: 'SHIJIAN · 2026',
      title: '少一点\n刚刚好',
      desc: '只留下每天都会用到的东西',
      cta: '浏览本季',
      image: `${T}/hero-1.jpg`,
      goodsId: 'g001'
    },
    {
      id: 'h2',
      eyebrow: 'NEW SEASON',
      title: '留白\n也是余量',
      desc: '新一季常备之物，已经不多了',
      cta: '查看新一季',
      image: `${T}/hero-2.jpg`,
      goodsId: 'g010'
    }
  ],
  notes: ['顺丰包邮', '7 天退换', '常年供应'],
  featuredTitle: 'SELECTED',
  featuredDesc: '三件常备之物',
  featured: ['g001', 'g010', 'g014'],
  talentsTitle: 'PEOPLE',
  talentsDesc: '他们正在用',
  editorial: {
    eyebrow: 'EDITORIAL · 留白',
    title: '留白\n也是一种收纳',
    desc: '空间留出来，生活才装得下。',
    image: `${T}/editorial.jpg`,
    cta: '进入专题',
    categoryId: 'object'
  },
  talents: [
    {
      id: 't1',
      name: '陈简',
      role: '产品设计师',
      avatar: `${T}/talent-1.jpg`,
      quote: '少一点，才看得清楚。',
      desc: '做减法设计，习惯把不必要的部分先删掉。',
      goodsId: 'g008'
    },
    {
      id: 't2',
      name: '林一',
      role: '空间买手',
      avatar: `${T}/talent-2.jpg`,
      quote: '只买会一直用下去的东西。',
      desc: '每年只添置三件器物，其余都留给空间。',
      goodsId: 'g001'
    },
    {
      id: 't3',
      name: '苏白',
      role: '香氛顾问',
      avatar: `${T}/talent-3.jpg`,
      quote: '气味不需要太用力。',
      desc: '偏爱干净的木质感，喜欢留一点空白。',
      goodsId: 'g004'
    }
  ],
  story: {
    eyebrow: 'OUR STORY · 关于拾简',
    title: '只做\n每天都用得上的东西',
    desc: '拾简与长期主义的手作工坊合作，去掉多余的装饰，只保留材质、比例和耐用度，让物件安静地留在日常里。',
    image: `${T}/story.jpg`,
    points: ['与 18 位手作人合作', '不做过度包装', '每件都可长期维修']
  },
  gift: {
    eyebrow: 'GIFT · 礼赠',
    title: '简单一点\n也体面',
    desc: '素色包装 · 手写卡片 · 指定日期送达',
    image: `${T}/gift.jpg`,
    goodsId: 'g007',
    cta: '挑一份礼物'
  }
}

const comments = [
  {
    id: 'm1',
    goodsId: 'g001',
    user: '陈**',
    avatarTone: '#E6E4DC',
    level: 'Lv.3',
    rating: 5,
    spec: '白 / 套装',
    content: '很安静的一把壶，放在桌上不抢视线，用起来很顺手。',
    date: '2026-10-12',
    likes: 24
  },
  {
    id: 'm2',
    goodsId: 'g001',
    user: '林**',
    avatarTone: '#DDDAD0',
    level: 'Lv.5',
    rating: 5,
    spec: '灰 / 套装',
    content: '釉面细腻，包装也很克制，没有多余的东西。',
    date: '2026-10-03',
    likes: 16
  },
  {
    id: 'm3',
    goodsId: 'g003',
    user: '苏**',
    avatarTone: '#E2DED4',
    level: 'Lv.4',
    rating: 5,
    spec: '白桦林 / 180g',
    content: '木质调很干净，工作时间点着刚好，不会太甜。',
    date: '2026-10-08',
    likes: 31
  },
  {
    id: 'm4',
    goodsId: 'g010',
    user: '周**',
    avatarTone: '#E8E2D6',
    level: 'Lv.2',
    rating: 5,
    spec: '驼 / 180×30',
    content: '颜色很耐看，软但不塌，冬天基本每天在用。',
    date: '2026-10-01',
    likes: 12
  }
]

export const getCommentsByGoods = (goodsId) => {
  const list = comments.filter((item) => item.goodsId === goodsId)
  if (list.length) return list
  return comments.slice(0, 3).map((item, index) => ({ ...item, id: `${goodsId}-${index}` }))
}

export const coupons = [
  {
    id: 'cp1',
    title: '新客礼',
    amount: 15,
    min: 0,
    scope: '全场通用',
    expire: '2026-12-31',
    tag: 'NEW'
  },
  {
    id: 'cp2',
    title: '满 199 减 20',
    amount: 20,
    min: 199,
    scope: '全场通用',
    expire: '2026-11-30',
    tag: ''
  },
  {
    id: 'cp3',
    title: '满 299 减 35',
    amount: 35,
    min: 299,
    scope: '全场通用',
    expire: '2026-11-30',
    tag: ''
  },
  {
    id: 'cp4',
    title: '会员券',
    amount: 30,
    min: 399,
    scope: '全场通用',
    expire: '2026-12-15',
    tag: 'MEMBER'
  }
]

const baseOrders = [
  {
    id: 'o1',
    no: 'SJ202610120018',
    status: 'unpaid',
    createTime: '2026-10-12 20:18',
    items: [['g001', 1]]
  },
  {
    id: 'o2',
    no: 'SJ202610100042',
    status: 'unshipped',
    createTime: '2026-10-10 09:32',
    items: [['g007', 2]]
  },
  {
    id: 'o3',
    no: 'SJ202610080067',
    status: 'shipped',
    createTime: '2026-10-08 14:05',
    items: [['g010', 1, 0]],
    express: { company: '顺丰速运', no: 'SF3234567890123' }
  },
  {
    id: 'o4',
    no: 'SJ202609280031',
    status: 'unrated',
    createTime: '2026-09-28 11:20',
    items: [
      ['g003', 1],
      ['g014', 2]
    ]
  },
  {
    id: 'o5',
    no: 'SJ202609150009',
    status: 'completed',
    createTime: '2026-09-15 16:40',
    items: [['g008', 1]]
  }
]

export const orders = baseOrders.map((order) => makeOrder(getGoodsById, order))

export const wallet = {
  balance: 312.6,
  points: 1420,
  couponCount: 4,
  transactions: [
    { id: 'w1', type: 'income', title: '拾简推广佣金', time: '2026-10-12 10:24', amount: 18.4 },
    { id: 'w2', type: 'expense', title: '订单 SJ202609280031', time: '2026-09-28 11:20', amount: -304 },
    { id: 'w3', type: 'income', title: '退款到账', time: '2026-09-20 15:02', amount: 129 },
    { id: 'w4', type: 'income', title: '充值', time: '2026-09-10 09:18', amount: 500 },
    { id: 'w5', type: 'expense', title: '订单 SJ202609150009', time: '2026-09-15 16:40', amount: -119 }
  ]
}

export const promotion = {
  inviteCode: 'SHIJIAN',
  level: 'SHIJIAN PARTNER',
  eyebrow: 'SHIJIAN · PARTNER',
  titleLines: ['邀请好友', '一起留白'],
  stats: {
    team: 6,
    monthCommission: 126.4,
    totalCommission: 620.8,
    pending: 24.6
  },
  records: [
    { id: 'p1', name: '陈**', action: '邀请好友下单', time: '2026-10-11', amount: 18.0 },
    { id: 'p2', name: '林**', action: '好友复购', time: '2026-10-06', amount: 9.6 },
    { id: 'p3', name: '苏**', action: '邀请好友下单', time: '2026-09-29', amount: 14.4 }
  ],
  steps: ['复制邀请链接或海报', '好友通过你的链接完成首单', '佣金自动结算至钱包']
}

export default {
  categories,
  goods,
  getGoodsById,
  homeData,
  getCommentsByGoods,
  coupons,
  orders,
  wallet,
  promotion,
  orderStatusMap
}
