import { categories as baseCategories, goods as baseGoods } from '../goods'
import { orderStatusMap } from '../orders'
import { makeOrder } from '../shared'

const T = '/static/themes/scifi'

const overrides = {
  g001: {
    name: '侧把能量壶 01',
    subtitle: '粗陶 · 一壶两杯 · SEQ.01',
    price: 329,
    originPrice: 399,
    sold: 1268,
    tags: ['SEQ.01', '限量'],
    specs: [
      { name: '燕麦白 / 套装', stock: 52 },
      { name: '岩灰 / 套装', stock: 34 }
    ],
    intro: ['拉坯成型，还原烧制，器壁保留手工旋纹。', '为日常补水流程设计的恒温结构，握持稳定。']
  },
  g002: {
    name: '冷萃仓 02',
    subtitle: '高硼硅 · 500ml · 低温萃取',
    price: 229,
    originPrice: 279,
    sold: 986,
    tags: ['SEQ.02'],
    specs: [
      { name: '透明 / 单只', stock: 80 },
      { name: '透明 / 双只', stock: 40 }
    ],
    intro: ['耐热玻璃仓体，冷热兼容。', '细密滤网，长时间萃取不涩口。']
  },
  g003: {
    name: '白桦信号蜡烛 03',
    subtitle: '木质调 · 45 小时 · 夜间模式',
    price: 199,
    originPrice: 239,
    sold: 2140,
    tags: ['人气'],
    specs: [
      { name: '白桦林 / 180g', stock: 40 },
      { name: '苔藓 / 180g', stock: 24 }
    ],
    intro: ['冷冽木质信号，在夜里缓慢释放。', '纯大豆蜡与棉芯，燃烧稳定，不干扰专注。']
  },
  g004: {
    name: '苔藓扩散器 04',
    subtitle: '藤条扩香 · 150ml · 静默运行',
    price: 169,
    originPrice: 0,
    sold: 742,
    tags: ['LOW']
  },
  g005: {
    name: '亚麻缓冲垫 05',
    subtitle: '水洗亚麻 · 45×45 · 可拆洗',
    price: 159,
    originPrice: 189,
    sold: 534,
    tags: ['TEXTILE']
  },
  g006: {
    name: '藤编存储舱 06',
    subtitle: '手工编织 · 大容量 · 天然藤',
    price: 189,
    originPrice: 229,
    sold: 618,
    tags: ['OBJECT']
  },
  g007: {
    name: '咖啡补给盒 07',
    subtitle: '冷萃咖啡 · 10 片 · 附玻璃杯',
    price: 119,
    originPrice: 149,
    sold: 3080,
    tags: ['补给']
  },
  g008: {
    name: '松木操作台 08',
    subtitle: '整木 · 30cm · 食品级',
    price: 149,
    originPrice: 0,
    sold: 429,
    tags: ['WOOD']
  },
  g009: {
    name: '随行保温舱 09',
    subtitle: '316 不锈钢 · 420ml · 240g',
    price: 129,
    originPrice: 169,
    sold: 1860,
    tags: ['装备']
  },
  g010: {
    name: '羊绒护甲 10',
    subtitle: '100% 羊绒 · 180×30 · 三色',
    price: 459,
    originPrice: 559,
    sold: 328,
    tags: ['SEQ.10'],
    specs: [
      { name: '暖砂 / 180×30', stock: 20 },
      { name: '雾灰 / 180×30', stock: 15 },
      { name: '松绿 / 180×30', stock: 10 }
    ],
    intro: ['阿拉善羊绒，细度 15.5μm。', '轻量保暖层，适合长时间户外与通勤。']
  },
  g011: {
    name: '手冲引擎 11',
    subtitle: '细口控流 · 600ml · 304',
    price: 269,
    originPrice: 319,
    sold: 512,
    tags: ['COFFEE']
  },
  g012: {
    name: '帆布装载包 12',
    subtitle: '16 安帆布 · 通勤 · 分区',
    price: 189,
    originPrice: 229,
    sold: 1276,
    tags: ['装备']
  },
  g013: {
    name: '竹纤餐盘组 13',
    subtitle: '四件套 · 轻量 · 可机洗',
    price: 169,
    originPrice: 199,
    sold: 386,
    tags: ['HOME']
  },
  g014: {
    name: '桂花乌龙补给 14',
    subtitle: '50g · 三次窨制 · 当季',
    price: 89,
    originPrice: 0,
    sold: 3540,
    tags: ['补给']
  }
}

export const goods = baseGoods.map((item) => ({ ...item, ...overrides[item.id] }))
export const getGoodsById = (id) => goods.find((item) => item.id === id)

const categoryNames = {
  all: '全部',
  tea: '能量',
  scent: '气味',
  object: '器域',
  textile: '纤维',
  outdoor: '装备',
  food: '补给'
}

export const categories = baseCategories.map((item) => ({
  ...item,
  name: categoryNames[item.id] || item.name
}))

export const homeData = {
  heroes: [
    {
      id: 'h1',
      eyebrow: 'SHIGUANG · NEO 2026',
      title: '接入\n新的日常',
      desc: '为下一代生活设计的器物与能量',
      cta: '进入序列',
      image: `${T}/hero-1.jpg`,
      goodsId: 'g001'
    },
    {
      id: 'h2',
      eyebrow: 'SEQUENCE 002 · ONLINE',
      title: '夜间模式\n正在加载',
      desc: '限定色系，全球同步上线',
      cta: '查看序列 002',
      image: `${T}/hero-2.jpg`,
      goodsId: 'g010'
    }
  ],
  notes: ['全球同步', '序列限定', '终端质保'],
  featuredTitle: 'SELECTED SEQUENCE',
  featuredDesc: '本期推荐序列',
  featured: ['g001', 'g010', 'g003'],
  talentsTitle: 'LAB MEMBERS',
  talentsDesc: '实验室成员正在使用',
  editorial: {
    eyebrow: 'TRANSMISSION · 夜间频道',
    title: '在断电之后\n重新连接',
    desc: '当城市安静下来，器物开始发光。',
    image: `${T}/editorial.jpg`,
    cta: '进入夜间频道',
    categoryId: 'object'
  },
  talents: [
    {
      id: 't1',
      name: 'Dr. Lin',
      role: '材料工程师',
      avatar: `${T}/talent-1.jpg`,
      quote: '材料的极限，就是日常的边界。',
      desc: '在实验室里测试第 47 种陶土配方。',
      goodsId: 'g008'
    },
    {
      id: 't2',
      name: 'Kai',
      role: '产品设计师',
      avatar: `${T}/talent-2.jpg`,
      quote: '把复杂藏起来，只留下直觉。',
      desc: '负责拾光器物线的结构与交互。',
      goodsId: 'g001'
    },
    {
      id: 't3',
      name: 'Nia',
      role: '气味工程师',
      avatar: `${T}/talent-3.jpg`,
      quote: '气味是最轻的界面。',
      desc: '用分子级配方还原雨后的林地。',
      goodsId: 'g004'
    }
  ],
  story: {
    eyebrow: 'OUR LAB · 关于拾光',
    title: '为日常\n做一次系统升级',
    desc: '拾光实验室与材料团队、手作工坊联合研发，用可迭代的结构和耐久的材料，重做那些每天都在用的小物件。',
    image: `${T}/story.jpg`,
    points: ['与 12 个实验室联合研发', '小批量试产，长期迭代', '每一件都有独立序列号']
  },
  gift: {
    eyebrow: 'TRANSFER · 补给',
    title: '把光，\n送给下一个人',
    desc: '定制包装 · 序列卡片 · 指定日期投递',
    image: `${T}/gift.jpg`,
    goodsId: 'g007',
    cta: '发送补给'
  }
}

const comments = [
  {
    id: 'sf1',
    goodsId: 'g001',
    user: 'K**i',
    avatarTone: '#123047',
    level: 'Lv.4 先锋员',
    rating: 5,
    spec: '燕麦白 / 套装',
    content: '结构比想象中稳，出汤干净利落，放在工作台上像一件设备。',
    date: '2026-10-12',
    likes: 58
  },
  {
    id: 'sf2',
    goodsId: 'g001',
    user: 'L**n',
    avatarTone: '#0F2A3C',
    level: 'Lv.6 先锋员',
    rating: 5,
    spec: '岩灰 / 套装',
    content: '第二套。序列号刻在底部，细节很克制。',
    date: '2026-10-05',
    likes: 41
  },
  {
    id: 'sf3',
    goodsId: 'g003',
    user: 'N**a',
    avatarTone: '#13293D',
    level: 'Lv.3 见习员',
    rating: 5,
    spec: '白桦林 / 180g',
    content: '夜间模式的香味很干净，工作时点着不会抢注意力。',
    date: '2026-10-08',
    likes: 66
  },
  {
    id: 'sf4',
    goodsId: 'g010',
    user: 'M**o',
    avatarTone: '#0E2434',
    level: 'Lv.5 先锋员',
    rating: 5,
    spec: '雾灰 / 180×30',
    content: '轻，但挡风。灰色在夜里有一点金属感。',
    date: '2026-10-01',
    likes: 29
  },
  {
    id: 'sf5',
    goodsId: 'g007',
    user: 'A**n',
    avatarTone: '#102B3E',
    level: 'Lv.2 见习员',
    rating: 5,
    spec: '经典拼配 / 10 片',
    content: '补给盒设计得像装备箱，冷萃杯很好用。',
    date: '2026-09-26',
    likes: 18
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
    title: '新用户补给',
    amount: 20,
    min: 0,
    scope: '全场通用',
    expire: '2026-12-31',
    tag: 'NEW'
  },
  {
    id: 'cp2',
    title: '满 299 减 40',
    amount: 40,
    min: 299,
    scope: '全场通用',
    expire: '2026-11-30',
    tag: 'SEQUENCE'
  },
  {
    id: 'cp3',
    title: '满 499 减 80',
    amount: 80,
    min: 499,
    scope: '全场通用',
    expire: '2026-11-30',
    tag: ''
  },
  {
    id: 'cp4',
    title: '序列成员券',
    amount: 30,
    min: 199,
    scope: '全场通用',
    expire: '2026-12-15',
    tag: 'MEMBER'
  }
]

const baseOrders = [
  {
    id: 'o1',
    no: 'SG202610120018',
    status: 'unpaid',
    createTime: '2026-10-12 20:18',
    items: [['g001', 1]]
  },
  {
    id: 'o2',
    no: 'SG202610100042',
    status: 'unshipped',
    createTime: '2026-10-10 09:32',
    items: [['g007', 2]]
  },
  {
    id: 'o3',
    no: 'SG202610080067',
    status: 'shipped',
    createTime: '2026-10-08 14:05',
    items: [['g010', 1, 1]],
    express: { company: '顺丰速运', no: 'SF2234567890123' }
  },
  {
    id: 'o4',
    no: 'SG202609280031',
    status: 'unrated',
    createTime: '2026-09-28 11:20',
    items: [
      ['g003', 1],
      ['g014', 2]
    ]
  },
  {
    id: 'o5',
    no: 'SG202609150009',
    status: 'completed',
    createTime: '2026-09-15 16:40',
    items: [['g008', 1]]
  }
]

export const orders = baseOrders.map((order) => makeOrder(getGoodsById, order))

export const wallet = {
  balance: 680.4,
  points: 3200,
  couponCount: 4,
  transactions: [
    { id: 'w1', type: 'income', title: '拾光推广佣金', time: '2026-10-12 10:24', amount: 52.8 },
    { id: 'w2', type: 'expense', title: '订单 SG202609280031', time: '2026-09-28 11:20', amount: -377 },
    { id: 'w3', type: 'income', title: '退款到账', time: '2026-09-20 15:02', amount: 169 },
    { id: 'w4', type: 'income', title: '充值', time: '2026-09-10 09:18', amount: 1000 },
    { id: 'w5', type: 'expense', title: '订单 SG202609150009', time: '2026-09-15 16:40', amount: -149 }
  ]
}

export const promotion = {
  inviteCode: 'SHIGUANG',
  level: 'SHIGUANG PARTNER',
  eyebrow: 'SHIGUANG · PARTNER',
  titleLines: ['邀请好友', '一起接入'],
  stats: {
    team: 21,
    monthCommission: 366.8,
    totalCommission: 2140.6,
    pending: 92.4
  },
  records: [
    { id: 'p1', name: 'K**', action: '邀请好友下单', time: '2026-10-11', amount: 52.0 },
    { id: 'p2', name: 'L**', action: '好友复购', time: '2026-10-06', amount: 26.4 },
    { id: 'p3', name: 'N**', action: '邀请好友下单', time: '2026-09-29', amount: 45.6 }
  ],
  steps: ['复制邀请链接或序列码', '好友通过你的链接完成首单', '佣金自动结算至钱包']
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
