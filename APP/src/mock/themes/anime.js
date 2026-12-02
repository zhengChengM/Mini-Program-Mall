import { categories as baseCategories, goods as baseGoods } from '../goods'
import { orderStatusMap } from '../orders'
import { makeOrder } from '../shared'

const T = '/static/themes/anime'

const overrides = {
  g001: {
    name: '樱花侧把壶',
    subtitle: '手作粗陶 · 一壶两杯 · 春日限定',
    price: 258,
    originPrice: 318,
    sold: 2130,
    tags: ['樱花限定', '软萌'],
    specs: [
      { name: '樱花粉 · 一壶两杯', stock: 52 },
      { name: '奶油白 · 一壶两杯', stock: 34 }
    ],
    intro: [
      '圆滚滚的壶身，像把春天捏进了陶土里。',
      '侧把更好握，泡一杯热茶，慢慢过一个下午。'
    ]
  },
  g002: {
    name: '云朵冷萃瓶',
    subtitle: '胖乎乎的玻璃瓶 · 500ml',
    price: 188,
    originPrice: 238,
    sold: 1680,
    tags: ['新品'],
    specs: [
      { name: '透明 · 单只', stock: 80 },
      { name: '透明 · 双只', stock: 40 }
    ],
    intro: ['瓶身圆圆的，握在手里刚刚好。', '睡前投茶，第二天带着一整瓶清甜出门。']
  },
  g003: {
    name: '草莓奶油蜡烛',
    subtitle: '甜甜的奶油香 · 约 45 小时',
    price: 158,
    originPrice: 188,
    sold: 3260,
    tags: ['人气'],
    specs: [
      { name: '草莓奶油 · 180g', stock: 40 },
      { name: '白桃乌龙 · 180g', stock: 24 }
    ],
    intro: ['点起来的瞬间，房间像变成甜品店。', '大豆蜡与棉芯，燃烧安静不呛鼻。']
  },
  g004: {
    name: '雨后森林香薰',
    subtitle: '藤条扩香 · 150ml · 清新绿意',
    price: 128,
    originPrice: 0,
    sold: 1180,
    tags: ['清新'],
    specs: [
      { name: '雨后森林 · 150ml', stock: 60 },
      { name: '无花果叶 · 150ml', stock: 38 }
    ],
    intro: ['像雨停后走进小森林，空气是湿湿的绿。', '不用点火，玄关和书桌都适合。']
  },
  g005: {
    name: '慵懒云朵抱枕',
    subtitle: '水洗亚麻 · 45×45 · 可拆洗',
    price: 119,
    originPrice: 149,
    sold: 980,
    tags: ['软乎乎'],
    specs: [
      { name: '奶白 · 45×45', stock: 90 },
      { name: '雾蓝 · 45×45', stock: 60 }
    ],
    intro: ['抱起来软软的，适合窝在沙发追番。', '隐形拉链，外套可以拆下来洗。']
  },
  g006: {
    name: '藤编小篮子',
    subtitle: '手工编织 · 收纳篮 · 大容量',
    price: 149,
    originPrice: 189,
    sold: 860,
    tags: ['杂货'],
    specs: [
      { name: '中号 · 原藤色', stock: 40 },
      { name: '大号 · 原藤色', stock: 32 }
    ],
    intro: ['装零食、装杂志、装毛线，都很合适。', '手工编织，每一个都有一点点不一样。']
  },
  g007: {
    name: '放学后咖啡礼盒',
    subtitle: '冷萃咖啡 · 10 片 · 附玻璃杯',
    price: 89,
    originPrice: 119,
    sold: 4120,
    tags: ['送礼'],
    specs: [
      { name: '经典拼配 · 10 片', stock: 120 },
      { name: '花香日晒 · 10 片', stock: 80 }
    ],
    intro: ['像放学路上的第一口冰咖啡。', '礼盒里有冷萃杯，拆开就能喝。']
  },
  g008: {
    name: '原木小托盘',
    subtitle: '整木挖制 · 食品级木蜡油',
    price: 109,
    originPrice: 0,
    sold: 720,
    tags: ['木质'],
    specs: [
      { name: '小号 · 30cm', stock: 50 },
      { name: '大号 · 40cm', stock: 38 }
    ],
    intro: ['端一杯牛奶和两块饼干，刚刚好。', '整块木头挖出来，纹理每块都不一样。']
  },
  g009: {
    name: '圆滚滚保温杯',
    subtitle: '316 不锈钢 · 420ml · 仅 240g',
    price: 99,
    originPrice: 139,
    sold: 2680,
    tags: ['随身'],
    specs: [
      { name: '奶黄 · 420ml', stock: 70 },
      { name: '薄荷 · 420ml', stock: 60 }
    ],
    intro: ['圆润的杯身，放进小包也不占地方。', '316 内胆，装奶茶也不串味。']
  },
  g010: {
    name: '软糯羊绒围巾',
    subtitle: '100% 羊绒 · 180×30 · 三色可选',
    price: 398,
    originPrice: 498,
    sold: 640,
    tags: ['主理人推荐'],
    specs: [
      { name: '奶杏 · 180×30', stock: 20 },
      { name: '雾蓝 · 180×30', stock: 15 },
      { name: '浅粉 · 180×30', stock: 10 }
    ],
    intro: ['软软的，围上像被轻轻抱住。', '轻到几乎没有重量，却挡得住清晨的风。']
  },
  g011: {
    name: '奶油手冲壶',
    subtitle: '细口控流 · 600ml · 304 不锈钢',
    price: 229,
    originPrice: 279,
    sold: 820,
    tags: ['咖啡'],
    specs: [
      { name: '奶油白 · 600ml', stock: 35 },
      { name: '薄荷绿 · 600ml', stock: 20 }
    ],
    intro: ['细长壶嘴，水流稳稳的，新手也不慌。', '哑光奶油色，放在桌上就很好看。']
  },
  g012: {
    name: '帆布小书包',
    subtitle: '16 安帆布 · 通勤托特 · 内部分区',
    price: 149,
    originPrice: 189,
    sold: 1760,
    tags: ['出门'],
    specs: [
      { name: '奶白 · 标准', stock: 100 },
      { name: '雾蓝 · 标准', stock: 60 }
    ],
    intro: ['装得下电脑、便当和一整天的零碎。', '内部分区很能装，找东西不用翻半天。']
  },
  g013: {
    name: '马卡龙餐盘',
    subtitle: '竹纤维 · 四件套 · 可进洗碗机',
    price: 129,
    originPrice: 159,
    sold: 560,
    tags: ['餐桌'],
    specs: [
      { name: '马卡龙四色 · 4 件', stock: 60 },
      { name: '奶油四色 · 4 件', stock: 32 }
    ],
    intro: ['四个软软的颜色，吃饭心情会变好。', '轻巧耐摔，洗碗机也能直接放。']
  },
  g014: {
    name: '桂花乌龙茶',
    subtitle: '秋天限定 · 50g · 窨制三次',
    price: 68,
    originPrice: 0,
    sold: 5240,
    tags: ['当季'],
    specs: [
      { name: '罐装 · 50g', stock: 160 },
      { name: '礼盒 · 100g', stock: 80 }
    ],
    intro: ['一打开罐子，整个房间都是桂花香。', '冷泡热泡都好喝，办公室常备一罐。']
  }
}

export const goods = baseGoods.map((item) => ({ ...item, ...overrides[item.id] }))
export const getGoodsById = (id) => goods.find((item) => item.id === id)

const categoryNames = {
  all: '全部',
  tea: '茶饮',
  scent: '香气',
  object: '杂货',
  textile: '软物',
  outdoor: '出门',
  food: '零食'
}

export const categories = baseCategories.map((item) => ({
  ...item,
  name: categoryNames[item.id] || item.name
}))

export const homeData = {
  heroes: [
    {
      id: 'h1',
      eyebrow: 'SHIMAN · 春日上新',
      title: '今天的可爱\n请签收',
      desc: '软乎乎的小物，把心情调成粉色',
      cta: '去逛可爱小物',
      image: `${T}/hero-1.jpg`,
      goodsId: 'g001'
    },
    {
      id: 'h2',
      eyebrow: 'NEW · 草莓季',
      title: '甜一点\n也没关系',
      desc: '草莓奶油香气，今天开始营业',
      cta: '看看草莓季',
      image: `${T}/hero-2.jpg`,
      goodsId: 'g003'
    }
  ],
  notes: ['包邮到家', '7 天无忧', '送贴纸'],
  featuredTitle: '本周心动',
  featuredDesc: '可爱到犯规的三件',
  featured: ['g003', 'g010', 'g007'],
  talentsTitle: '心动推荐',
  talentsDesc: '他们正在用的小可爱',
  editorial: {
    eyebrow: 'SPECIAL · 春日茶会',
    title: '和喜欢的东西\n待在一起',
    desc: '一杯茶、一块小饼干，就是一个下午。',
    image: `${T}/editorial.jpg`,
    cta: '进入春日茶会',
    categoryId: 'tea'
  },
  talents: [
    {
      id: 't1',
      name: '小野',
      role: '手帐博主',
      avatar: `${T}/talent-1.jpg`,
      quote: '可爱的东西会自己发光。',
      desc: '每天记录一点点开心，手帐贴满小票和贴纸。',
      goodsId: 'g001'
    },
    {
      id: 't2',
      name: '阿柚',
      role: '咖啡店员',
      avatar: `${T}/talent-2.jpg`,
      quote: '每天一杯，快乐续费。',
      desc: '在街角咖啡店上班，最擅长做冰拿铁。',
      goodsId: 'g007'
    },
    {
      id: 't3',
      name: '苏苏',
      role: '香氛收藏家',
      avatar: `${T}/talent-3.jpg`,
      quote: '闻到甜味，心情就软了。',
      desc: '书架上摆满蜡烛，按季节轮换着点。',
      goodsId: 'g003'
    }
  ],
  story: {
    eyebrow: 'OUR STORY · 关于拾漫',
    title: '把小小的开心\n装进日常',
    desc: '我们收集那些让人忍不住笑一下的小物，不需要很贵，也不用很隆重，只要每天看到它的时候，心情会变好一点。',
    image: `${T}/story.jpg`,
    points: ['与独立手作人合作', '小批量制作，包装可回收', '每单附赠随机贴纸']
  },
  gift: {
    eyebrow: 'GIFT · 送礼清单',
    title: '把可爱\n打包送出去',
    desc: '免费包装 · 手写卡片 · 指定日期送达',
    image: `${T}/gift.jpg`,
    goodsId: 'g007',
    cta: '挑一份礼物'
  }
}

const comments = [
  {
    id: 'a1',
    goodsId: 'g001',
    user: '小**野',
    avatarTone: '#FFD6E4',
    level: 'Lv.4 小可爱',
    rating: 5,
    spec: '樱花粉 · 一壶两杯',
    content: '壶比图片还可爱，粉粉的但一点都不俗，泡茶的时候心情超好。',
    date: '2026-10-12',
    likes: 86
  },
  {
    id: 'a2',
    goodsId: 'g001',
    user: '柚**',
    avatarTone: '#D6E8FF',
    level: 'Lv.2 小可爱',
    rating: 5,
    spec: '奶油白 · 一壶两杯',
    content: '送朋友的，她拆开就尖叫了。包装也很用心，还送了贴纸。',
    date: '2026-10-05',
    likes: 54
  },
  {
    id: 'a3',
    goodsId: 'g003',
    user: '苏**',
    avatarTone: '#FFE6C7',
    level: 'Lv.5 小可爱',
    rating: 5,
    spec: '草莓奶油 · 180g',
    content: '真的是草莓奶油的味道，甜甜的但不腻，晚上点着很治愈。',
    date: '2026-10-08',
    likes: 102
  },
  {
    id: 'a4',
    goodsId: 'g010',
    user: '奶**',
    avatarTone: '#FFDCE8',
    level: 'Lv.3 小可爱',
    rating: 5,
    spec: '奶杏 · 180×30',
    content: '软到不行，围上就不想摘了，颜色也很显白。',
    date: '2026-10-02',
    likes: 47
  },
  {
    id: 'a5',
    goodsId: 'g007',
    user: '阿**',
    avatarTone: '#D9EBDD',
    level: 'Lv.2 小可爱',
    rating: 5,
    spec: '经典拼配 · 10 片',
    content: '礼盒小小一个但很有仪式感，冷萃杯也很可爱。',
    date: '2026-09-27',
    likes: 31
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
    title: '新朋友券',
    amount: 15,
    min: 0,
    scope: '全场通用',
    expire: '2026-12-31',
    tag: '新朋友'
  },
  {
    id: 'cp2',
    title: '满 199 减 20',
    amount: 20,
    min: 199,
    scope: '全场通用',
    expire: '2026-11-30',
    tag: '心动'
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
    title: '樱花季大额券',
    amount: 60,
    min: 399,
    scope: '全场通用',
    expire: '2026-12-15',
    tag: '限定'
  }
]

const baseOrders = [
  {
    id: 'o1',
    no: 'SM202610120018',
    status: 'unpaid',
    createTime: '2026-10-12 20:18',
    items: [['g001', 1]]
  },
  {
    id: 'o2',
    no: 'SM202610100042',
    status: 'unshipped',
    createTime: '2026-10-10 09:32',
    items: [['g007', 2]]
  },
  {
    id: 'o3',
    no: 'SM202610080067',
    status: 'shipped',
    createTime: '2026-10-08 14:05',
    items: [['g010', 1, 0]],
    express: { company: '顺丰速运', no: 'SF9876543210123' }
  },
  {
    id: 'o4',
    no: 'SM202609280031',
    status: 'unrated',
    createTime: '2026-09-28 11:20',
    items: [
      ['g003', 1],
      ['g014', 2]
    ]
  },
  {
    id: 'o5',
    no: 'SM202609150009',
    status: 'completed',
    createTime: '2026-09-15 16:40',
    items: [['g008', 1]]
  }
]

export const orders = baseOrders.map((order) => makeOrder(getGoodsById, order))

export const wallet = {
  balance: 268.4,
  points: 2180,
  couponCount: 4,
  transactions: [
    { id: 'w1', type: 'income', title: '可爱合伙人佣金', time: '2026-10-12 10:24', amount: 18.6 },
    { id: 'w2', type: 'expense', title: '订单 SM202609280031', time: '2026-09-28 11:20', amount: -294 },
    { id: 'w3', type: 'income', title: '退款到账', time: '2026-09-20 15:02', amount: 119 },
    { id: 'w4', type: 'income', title: '充值', time: '2026-09-10 09:18', amount: 500 },
    { id: 'w5', type: 'expense', title: '订单 SM202609150009', time: '2026-09-15 16:40', amount: -109 }
  ]
}

export const promotion = {
  inviteCode: 'SHIMAN',
  level: '可爱合伙人',
  eyebrow: 'SHIMAN · 可爱合伙人',
  titleLines: ['邀请好友', '一起可爱'],
  stats: {
    team: 16,
    monthCommission: 198.6,
    totalCommission: 960.4,
    pending: 36.8
  },
  records: [
    { id: 'p1', name: '小**', action: '邀请好友下单', time: '2026-10-11', amount: 28.8 },
    { id: 'p2', name: '阿**', action: '好友复购', time: '2026-10-06', amount: 12.4 },
    { id: 'p3', name: '苏**', action: '邀请好友下单', time: '2026-09-29', amount: 24.0 }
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
