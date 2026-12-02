import { categories as baseCategories, goods as baseGoods } from '../goods'
import { orderStatusMap } from '../orders'
import { makeOrder } from '../shared'

const T = '/static/themes/studio'

const overrides = {
  g001: {
    name: 'SIDE-HANDLE 01',
    subtitle: '哑光陶壶 · 一壶两杯 · STUDIO 限定',
    price: 299,
    originPrice: 359,
    sold: 842,
    tags: ['NO.01', '限定'],
    specs: [
      { name: '燕麦白 / 套装', stock: 52 },
      { name: '岩灰 / 套装', stock: 34 }
    ],
    intro: [
      '手工拉坯，哑光釉面，器壁保留旋纹。',
      '侧把结构让出汤更稳，是每天都会用到的器物。'
    ]
  },
  g002: {
    name: 'COLD BREW 02',
    subtitle: '高硼硅冷萃瓶 · 500ml',
    price: 219,
    originPrice: 269,
    sold: 726,
    tags: ['NEW'],
    specs: [
      { name: '500ml / 单只', stock: 80 },
      { name: '500ml / 双只', stock: 40 }
    ],
    intro: ['厚壁高硼硅玻璃，耐冷耐热。', '细密滤网，久泡不涩，适合一次做一整天的冷萃。']
  },
  g003: {
    name: 'BIRCH CANDLE 03',
    subtitle: '木质调香氛蜡烛 · 45 小时',
    price: 189,
    originPrice: 229,
    sold: 1520,
    tags: ['NO.03'],
    specs: [
      { name: '白桦林 / 180g', stock: 40 },
      { name: '苔藓 / 180g', stock: 24 }
    ],
    intro: ['冷冽木质调，收在温热的琥珀里。', '大豆蜡与棉芯，燃烧安静，不打扰专注。']
  },
  g004: {
    name: 'MOSS DIFFUSER 04',
    subtitle: '藤条扩香 · 150ml · 静谧绿意',
    price: 159,
    originPrice: 0,
    sold: 610,
    tags: ['QUIET'],
    specs: [
      { name: '苔藓 / 150ml', stock: 60 },
      { name: '无花果 / 150ml', stock: 38 }
    ],
    intro: ['像走进雨后的林地，湿泥、青苔与松针。', '无火扩香，适合玄关与工作台。']
  },
  g005: {
    name: 'LINEN CUSHION 05',
    subtitle: '水洗亚麻 · 45×45 · 可拆洗',
    price: 149,
    originPrice: 179,
    sold: 480,
    tags: ['TEXTILE'],
    specs: [
      { name: '燕麦 / 45×45', stock: 90 },
      { name: '苔绿 / 45×45', stock: 60 }
    ],
    intro: ['越用越软的水洗亚麻，褶皱本身就是质感。', '隐形拉链，内芯可拆洗。']
  },
  g006: {
    name: 'RATTAN BASKET 06',
    subtitle: '手工藤编 · 收纳篮 · 大容量',
    price: 179,
    originPrice: 219,
    sold: 532,
    tags: ['OBJECT'],
    specs: [
      { name: '中号 / 原藤色', stock: 40 },
      { name: '大号 / 原藤色', stock: 32 }
    ],
    intro: ['老匠人手工编织，藤条柔韧，承重稳定。', '沙发边收杂志，餐桌上是水果的家。']
  },
  g007: {
    name: 'COFFEE SET 07',
    subtitle: '冷萃咖啡礼盒 · 10 片 · 附玻璃杯',
    price: 109,
    originPrice: 139,
    sold: 2680,
    tags: ['GIFT'],
    specs: [
      { name: '经典拼配 / 10 片', stock: 120 },
      { name: '花香日晒 / 10 片', stock: 80 }
    ],
    intro: ['云南小粒与埃塞拼配，冷萃后是柑橘与黑巧。', '礼盒含玻璃冷萃杯，拆开就能喝。']
  },
  g008: {
    name: 'PINE TRAY 08',
    subtitle: '整木托盘 · 食品级木蜡油',
    price: 139,
    originPrice: 0,
    sold: 420,
    tags: ['WOOD'],
    specs: [
      { name: '小号 / 30cm', stock: 50 },
      { name: '大号 / 40cm', stock: 38 }
    ],
    intro: ['整块松木挖制，保留天然木纹与结疤。', '食品级木蜡油养护，端茶、放面包都合适。']
  },
  g009: {
    name: 'THERMO 09',
    subtitle: '316 不锈钢 · 420ml · 仅 240g',
    price: 119,
    originPrice: 159,
    sold: 1640,
    tags: ['LIGHT'],
    specs: [
      { name: '苔绿 / 420ml', stock: 70 },
      { name: '砂白 / 420ml', stock: 60 }
    ],
    intro: ['一杯两用，旋盖即饮。', '316 内胆，装茶装咖啡都不串味。']
  },
  g010: {
    name: 'CASHMERE 10',
    subtitle: '100% 羊绒 · 180×30 · 三色可选',
    price: 429,
    originPrice: 529,
    sold: 310,
    tags: ['ICON'],
    specs: [
      { name: '暖砂 / 180×30', stock: 20 },
      { name: '雾灰 / 180×30', stock: 15 },
      { name: '松绿 / 180×30', stock: 10 }
    ],
    intro: ['阿拉善羊绒，细度 15.5μm，贴颈不扎。', '轻到几乎没有重量，却足够抵御清晨的风。']
  },
  g011: {
    name: 'KETTLE 11',
    subtitle: '细口手冲壶 · 600ml · 304 不锈钢',
    price: 259,
    originPrice: 309,
    sold: 520,
    tags: ['COFFEE'],
    specs: [
      { name: '岩灰 / 600ml', stock: 35 },
      { name: '砂白 / 600ml', stock: 20 }
    ],
    intro: ['鹅颈细口出水稳定，新手也能画出均匀的圈。', '哑光喷涂握把，湿手也不打滑。']
  },
  g012: {
    name: 'CANVAS TOTE 12',
    subtitle: '16 安帆布 · 通勤托特 · 内部分区',
    price: 179,
    originPrice: 219,
    sold: 1180,
    tags: ['DAILY'],
    specs: [
      { name: '原色 / 标准', stock: 100 },
      { name: '墨绿 / 标准', stock: 60 }
    ],
    intro: ['16 安加厚帆布，装得下 14 寸电脑和一整天的零碎。', '内置三个分区，钥匙和耳机不再沉底。']
  },
  g013: {
    name: 'BAMBOO PLATES 13',
    subtitle: '竹纤维餐盘 · 四件套 · 可进洗碗机',
    price: 159,
    originPrice: 189,
    sold: 360,
    tags: ['HOME'],
    specs: [
      { name: '暖砂四色 / 4 件', stock: 60 },
      { name: '苔绿四色 / 4 件', stock: 32 }
    ],
    intro: ['竹纤维复合材质，轻巧耐摔。', '四色一套，日常与待客都体面。']
  },
  g014: {
    name: 'OOLONG 14',
    subtitle: '桂花乌龙 · 50g · 窨制三次',
    price: 79,
    originPrice: 0,
    sold: 3020,
    tags: ['SEASON'],
    specs: [
      { name: '罐装 / 50g', stock: 160 },
      { name: '礼盒 / 100g', stock: 80 }
    ],
    intro: ['秋天限定的香气，桂花窨制三次。', '冷泡热泡都好喝，办公室常备一罐。']
  }
}

export const goods = baseGoods.map((item) => ({ ...item, ...overrides[item.id] }))
export const getGoodsById = (id) => goods.find((item) => item.id === id)

const categoryNames = {
  all: '全部',
  tea: '茶室',
  scent: '香氛',
  object: '器物',
  textile: '织物',
  outdoor: '出行',
  food: '礼赠'
}

export const categories = baseCategories.map((item) => ({
  ...item,
  name: categoryNames[item.id] || item.name
}))

export const homeData = {
  heroes: [
    {
      id: 'h1',
      eyebrow: 'SHIPAI · OBJECTS',
      title: '把日常\n做成作品',
      desc: '从器物到织物，为生活做一点减法',
      cta: '浏览本季目录',
      image: `${T}/hero-1.jpg`,
      goodsId: 'g001'
    },
    {
      id: 'h2',
      eyebrow: 'NEW DROP · 002',
      title: '黑色\n是最耐看的颜色',
      desc: '拾拍限定色系，数量有限',
      cta: '查看新作',
      image: `${T}/hero-2.jpg`,
      goodsId: 'g010'
    }
  ],
  notes: ['顺丰包邮', '7 天退换', '原创设计'],
  featuredTitle: 'EDITOR’S PICK',
  featuredDesc: '本期主理人精选',
  featured: ['g001', 'g010', 'g003'],
  talentsTitle: 'DESIGNER’S PICK',
  talentsDesc: '设计师正在用的物件',
  editorial: {
    eyebrow: 'EDITORIAL · 空间与器物',
    title: '留白，\n是一种设计',
    desc: '当物件足够克制，空间才开始说话。',
    image: `${T}/editorial.jpg`,
    cta: '进入器物专题',
    categoryId: 'object'
  },
  talents: [
    {
      id: 't1',
      name: 'Mori',
      role: '空间设计师',
      avatar: `${T}/talent-1.jpg`,
      quote: '物件越少，日常越清楚。',
      desc: '为小型住宅做减法设计，习惯先删掉，再留下。',
      goodsId: 'g008'
    },
    {
      id: 't2',
      name: 'Lin',
      role: '独立买手',
      avatar: `${T}/talent-2.jpg`,
      quote: '只留下会每天用到的东西。',
      desc: '每季只带三件回国，其余都留在样品间。',
      goodsId: 'g001'
    },
    {
      id: 't3',
      name: 'Su',
      role: '香氛设计师',
      avatar: `${T}/talent-3.jpg`,
      quote: '气味是空间的第二层结构。',
      desc: '用木质与苔藓，为房间做一面看不见的墙。',
      goodsId: 'g004'
    }
  ],
  story: {
    eyebrow: 'OUR STUDIO · 关于拾拍',
    title: '不追逐潮流，\n只做耐看的日常',
    desc: '拾拍与独立设计师、手作工坊长期合作，用克制的线条与耐用的材料，做可以陪你很多年的物件。',
    image: `${T}/story.jpg`,
    points: ['与 20 位设计师长期合作', '小批量生产，不做过度包装', '每一件都可追溯来处']
  },
  gift: {
    eyebrow: 'GIFT EDIT · 礼赠',
    title: '把设计，\n送进别人的日常',
    desc: '免费礼盒包装 · 定制卡片 · 指定日期送达',
    image: `${T}/gift.jpg`,
    goodsId: 'g007',
    cta: '挑一份礼物'
  }
}

const comments = [
  {
    id: 's1',
    goodsId: 'g001',
    user: 'M**o',
    avatarTone: '#D8D8D0',
    level: 'Lv.4 MEMBER',
    rating: 5,
    spec: '燕麦白 / 套装',
    content: '线条很克制，放在桌上不抢视线，但每次用都会注意到它。',
    date: '2026-10-12',
    likes: 32
  },
  {
    id: 's2',
    goodsId: 'g001',
    user: 'L**n',
    avatarTone: '#C9CEC4',
    level: 'Lv.6 MEMBER',
    rating: 5,
    spec: '岩灰 / 套装',
    content: '第二套了，一套自用一套送人。包装很干净，没有多余的东西。',
    date: '2026-10-03',
    likes: 18
  },
  {
    id: 's3',
    goodsId: 'g003',
    user: 'S**u',
    avatarTone: '#D6CFC2',
    level: 'Lv.3 MEMBER',
    rating: 5,
    spec: '白桦林 / 180g',
    content: '不是甜香，是很干净的木头味，工作时间点着刚好。',
    date: '2026-10-08',
    likes: 44
  },
  {
    id: 's4',
    goodsId: 'g010',
    user: 'K**i',
    avatarTone: '#CFC9BB',
    level: 'Lv.5 MEMBER',
    rating: 5,
    spec: '雾灰 / 180×30',
    content: '质感和版型都很稳，灰得很高级，冬天基本不离身。',
    date: '2026-10-01',
    likes: 26
  },
  {
    id: 's5',
    goodsId: 'g007',
    user: 'A**n',
    avatarTone: '#E0D8C8',
    level: 'Lv.2 MEMBER',
    rating: 5,
    spec: '经典拼配 / 10 片',
    content: '礼盒设计很克制，适合送客户，咖啡本身也够稳定。',
    date: '2026-09-26',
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
    title: '拾拍新客券',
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
    tag: 'SHIPAI'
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
    title: '会员专享券',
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
    no: 'SP202610120018',
    status: 'unpaid',
    createTime: '2026-10-12 20:18',
    items: [['g001', 1]]
  },
  {
    id: 'o2',
    no: 'SP202610100042',
    status: 'unshipped',
    createTime: '2026-10-10 09:32',
    items: [['g007', 2]]
  },
  {
    id: 'o3',
    no: 'SP202610080067',
    status: 'shipped',
    createTime: '2026-10-08 14:05',
    items: [['g010', 1, 1]],
    express: { company: '顺丰速运', no: 'SF1234567890123' }
  },
  {
    id: 'o4',
    no: 'SP202609280031',
    status: 'unrated',
    createTime: '2026-09-28 11:20',
    items: [
      ['g003', 1],
      ['g014', 2]
    ]
  },
  {
    id: 'o5',
    no: 'SP202609150009',
    status: 'completed',
    createTime: '2026-09-15 16:40',
    items: [['g008', 1]]
  }
]

export const orders = baseOrders.map((order) => makeOrder(getGoodsById, order))

export const wallet = {
  balance: 520.8,
  points: 860,
  couponCount: 4,
  transactions: [
    { id: 'w1', type: 'income', title: '拾拍推广佣金', time: '2026-10-12 10:24', amount: 42.6 },
    { id: 'w2', type: 'expense', title: '订单 SP202609280031', time: '2026-09-28 11:20', amount: -347 },
    { id: 'w3', type: 'income', title: '退款到账', time: '2026-09-20 15:02', amount: 159 },
    { id: 'w4', type: 'income', title: '充值', time: '2026-09-10 09:18', amount: 800 },
    { id: 'w5', type: 'expense', title: '订单 SP202609150009', time: '2026-09-15 16:40', amount: -139 }
  ]
}

export const promotion = {
  inviteCode: 'SHIPAI02',
  level: 'SHIPAI PARTNER',
  eyebrow: 'SHIPAI · PARTNER',
  titleLines: ['邀请好友', '一起做减法'],
  stats: {
    team: 8,
    monthCommission: 412.8,
    totalCommission: 1860.2,
    pending: 88.4
  },
  records: [
    { id: 'p1', name: 'M**', action: '邀请好友下单', time: '2026-10-11', amount: 60.0 },
    { id: 'p2', name: 'L**', action: '好友复购', time: '2026-10-06', amount: 24.8 },
    { id: 'p3', name: 'S**', action: '邀请好友下单', time: '2026-09-29', amount: 42.0 }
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
