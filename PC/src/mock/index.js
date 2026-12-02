import { fmtDate, fmtDateTime } from '@/utils/format'

/* ============================================================
   拾野中台 · 演示数据
   商品 / 分类 / 内容沿用移动端 shiye 主题，订单与会员按规则生成，
   所有数值均为本地演示数据，不含真实用户信息。
   ============================================================ */

export const categories = [
  { id: 'tea', name: '茶事', en: 'TEA', image: '/img/g001.jpg', desc: '壶、杯与一片叶子的日常', sort: 1, status: 'on' },
  { id: 'scent', name: '香氛', en: 'SCENT', image: '/img/g003.jpg', desc: '木质、苔藓与雨后空气', sort: 2, status: 'on' },
  { id: 'object', name: '器物', en: 'OBJECT', image: '/img/g006.jpg', desc: '手作器物，陪你把日子过慢', sort: 3, status: 'on' },
  { id: 'textile', name: '织物', en: 'TEXTILE', image: '/img/g005.jpg', desc: '亚麻与羊绒的温柔触感', sort: 4, status: 'on' },
  { id: 'outdoor', name: '出行', en: 'OUTDOOR', image: '/img/g012.jpg', desc: '轻装上路，随手带走山野', sort: 5, status: 'on' },
  { id: 'food', name: '食礼', en: 'GIFT', image: '/img/g014.jpg', desc: '可以送人的季节味道', sort: 6, status: 'on' }
]

const rawGoods = [
  {
    id: 'g001',
    name: '粗陶侧把壶',
    en: 'SIDE-HANDLE TEAPOT',
    subtitle: '手作粗陶 · 一壶两杯 · 附赠茶巾',
    category: 'tea',
    price: 268,
    originPrice: 328,
    sold: 1268,
    rating: 4.9,
    reviewCount: 128,
    tags: ['手作', '秋日限定'],
    specs: [
      { name: '燕麦白 · 一壶两杯', stock: 52 },
      { name: '岩灰 · 一壶两杯', stock: 34 }
    ],
    intro: [
      '取山间陶土，拉坯成型后以 1200℃ 还原烧制，器壁保留手工留下的细密旋纹。',
      '侧把设计让出汤更稳，握持时手腕自然下沉，久坐茶席也不觉费力。',
      '每一只壶的釉色深浅略有差异，那是火与土共同写下的签名。'
    ],
    params: [
      { label: '材质', value: '高温粗陶' },
      { label: '容量', value: '约 260ml' },
      { label: '产地', value: '福建 · 德化' },
      { label: '工艺', value: '手工拉坯 / 还原烧' }
    ]
  },
  {
    id: 'g002',
    name: '云岭冷萃茶器',
    en: 'COLD BREW SET',
    subtitle: '高硼硅玻璃 · 冷萃一夜 · 清爽回甘',
    category: 'tea',
    price: 198,
    originPrice: 258,
    sold: 986,
    rating: 4.8,
    reviewCount: 76,
    tags: ['新品'],
    specs: [
      { name: '500ml · 单只', stock: 80 },
      { name: '500ml · 双只装', stock: 40 }
    ],
    intro: ['耐热高硼硅玻璃，冷热皆宜。滤网孔径细密，久泡不涩。', '睡前投茶注水，冰箱静置一夜，第二天带着一整天的清甜出门。'],
    params: [
      { label: '材质', value: '高硼硅玻璃' },
      { label: '容量', value: '500ml' },
      { label: '适用', value: '冷萃 / 热泡' }
    ]
  },
  {
    id: 'g003',
    name: '白桦林香薰蜡烛',
    en: 'BIRCH CANDLE',
    subtitle: '大豆蜡 · 木质调 · 约 45 小时',
    category: 'scent',
    price: 168,
    originPrice: 198,
    sold: 2140,
    rating: 4.9,
    reviewCount: 302,
    tags: ['人气'],
    specs: [
      { name: '白桦林 · 180g', stock: 40 },
      { name: '雨后苔藓 · 180g', stock: 24 }
    ],
    intro: ['前调是初冬白桦的清冷木香，中调浮出一点雪松与鸢尾，尾调收在温热的琥珀里。', '纯大豆蜡与棉质烛芯，燃烧安静，不扰睡眠。'],
    params: [
      { label: '香调', value: '木质调' },
      { label: '净重', value: '180g' },
      { label: '燃烧时长', value: '约 45 小时' }
    ]
  },
  {
    id: 'g004',
    name: '雨后苔藓无火香薰',
    en: 'MOSS DIFFUSER',
    subtitle: '植物精油 · 藤条扩香 · 静谧绿意',
    category: 'scent',
    price: 138,
    originPrice: 0,
    sold: 742,
    rating: 4.7,
    reviewCount: 58,
    tags: ['低饱和'],
    specs: [
      { name: '雨后苔藓 · 150ml', stock: 60 },
      { name: '无花果叶 · 150ml', stock: 38 }
    ],
    intro: ['像走进雨后的林地，空气里有湿泥、青苔和被压低的松针。', '藤条扩香无需明火，适合玄关与书桌。'],
    params: [
      { label: '容量', value: '150ml' },
      { label: '留香', value: '约 8 周' },
      { label: '成分', value: '植物精油' }
    ]
  },
  {
    id: 'g005',
    name: '亚麻织纹抱枕',
    en: 'LINEN CUSHION',
    subtitle: '水洗亚麻 · 手工编织 · 可拆洗',
    category: 'textile',
    price: 129,
    originPrice: 159,
    sold: 534,
    rating: 4.8,
    reviewCount: 41,
    tags: ['亲肤'],
    specs: [
      { name: '燕麦色 · 45×45', stock: 90 },
      { name: '苔绿色 · 45×45', stock: 60 }
    ],
    intro: ['经过水洗的亚麻会越用越软，褶皱里藏着松弛的日常。', '隐形拉链，内芯可拆洗。'],
    params: [
      { label: '材质', value: '100% 亚麻' },
      { label: '尺寸', value: '45 × 45cm' }
    ]
  },
  {
    id: 'g006',
    name: '手编藤编收纳篮',
    en: 'RATTAN BASKET',
    subtitle: '天然藤条 · 手工编织 · 大容量',
    category: 'object',
    price: 159,
    originPrice: 199,
    sold: 618,
    rating: 4.7,
    reviewCount: 66,
    tags: ['收纳'],
    specs: [
      { name: '中号 · 天然藤色', stock: 40 },
      { name: '大号 · 天然藤色', stock: 32 }
    ],
    intro: ['老匠人手工编织，藤条柔韧，承重稳定。', '放在沙发边收杂志，也能在餐桌上做一篮水果的家。'],
    params: [
      { label: '材质', value: '天然藤条' },
      { label: '尺寸', value: '中号 32cm / 大号 40cm' }
    ]
  },
  {
    id: 'g007',
    name: '山野冷萃咖啡礼盒',
    en: 'COLD BREW GIFT',
    subtitle: '中度烘焙 · 挂耳 10 片 · 附玻璃杯',
    category: 'food',
    price: 89,
    originPrice: 119,
    sold: 3080,
    rating: 4.9,
    reviewCount: 412,
    tags: ['送礼'],
    specs: [
      { name: '经典拼配 · 10 片', stock: 120 },
      { name: '花香日晒 · 10 片', stock: 80 }
    ],
    intro: ['云南小粒与埃塞拼配，冷萃后是柑橘与黑巧的平衡。', '礼盒含玻璃冷萃杯一只，拆开就能喝。'],
    params: [
      { label: '烘焙度', value: '中度' },
      { label: '规格', value: '挂耳 10 片 / 盒' },
      { label: '保质期', value: '12 个月' }
    ]
  },
  {
    id: 'g008',
    name: '松木手作托盘',
    en: 'PINE TRAY',
    subtitle: '整木挖制 · 食品级木蜡油',
    category: 'object',
    price: 119,
    originPrice: 0,
    sold: 429,
    rating: 4.8,
    reviewCount: 37,
    tags: ['整木'],
    specs: [
      { name: '小号 · 30cm', stock: 50 },
      { name: '大号 · 40cm', stock: 38 }
    ],
    intro: ['整块松木挖制，保留天然木纹与结疤。', '食品级木蜡油养护，端茶、放面包都合适。'],
    params: [
      { label: '材质', value: '松木' },
      { label: '尺寸', value: '30cm / 40cm' }
    ]
  },
  {
    id: 'g009',
    name: '轻量随行保温杯',
    en: 'THERMO BOTTLE',
    subtitle: '316 不锈钢 · 6 小时保温 · 240g',
    category: 'outdoor',
    price: 99,
    originPrice: 139,
    sold: 1860,
    rating: 4.8,
    reviewCount: 206,
    tags: ['轻量'],
    specs: [
      { name: '苔绿 · 420ml', stock: 70 },
      { name: '砂白 · 420ml', stock: 60 }
    ],
    intro: ['一杯两用，旋盖即饮。杯身仅 240g，通勤和轻徒步都不累手。', '316 不锈钢内胆，装茶装咖啡都不串味。'],
    params: [
      { label: '材质', value: '316 不锈钢' },
      { label: '容量', value: '420ml' },
      { label: '保温', value: '约 6 小时' }
    ]
  },
  {
    id: 'g010',
    name: '云朵羊绒围巾',
    en: 'CASHMERE SCARF',
    subtitle: '100% 羊绒 · 轻若无物 · 三色可选',
    category: 'textile',
    price: 398,
    originPrice: 498,
    sold: 328,
    rating: 5.0,
    reviewCount: 29,
    tags: ['主理人推荐'],
    specs: [
      { name: '暖砂 · 180×30cm', stock: 20 },
      { name: '雾灰 · 180×30cm', stock: 15 },
      { name: '松绿 · 180×30cm', stock: 10 }
    ],
    intro: ['内蒙古阿拉善羊绒，细度 15.5μm，贴颈不扎。', '轻到几乎没有重量，却在风起的清晨给你足够的暖。'],
    params: [
      { label: '材质', value: '100% 山羊绒' },
      { label: '尺寸', value: '180 × 30cm' },
      { label: '克重', value: '约 120g' }
    ]
  },
  {
    id: 'g011',
    name: '岩灰手冲壶',
    en: 'POUR OVER KETTLE',
    subtitle: '细口控流 · 304 不锈钢 · 600ml',
    category: 'object',
    price: 239,
    originPrice: 289,
    sold: 512,
    rating: 4.8,
    reviewCount: 63,
    tags: ['咖啡'],
    specs: [
      { name: '岩灰 · 600ml', stock: 35 },
      { name: '砂白 · 600ml', stock: 20 }
    ],
    intro: ['细长鹅颈出水稳定，新手也能画出均匀的圈。', '哑光喷涂握把，湿手也不打滑。'],
    params: [
      { label: '材质', value: '304 不锈钢' },
      { label: '容量', value: '600ml' },
      { label: '适用', value: '明火 / 电陶炉' }
    ]
  },
  {
    id: 'g012',
    name: '帆布日用托特包',
    en: 'CANVAS TOTE',
    subtitle: '加厚帆布 · 内部分区 · 通勤友好',
    category: 'outdoor',
    price: 159,
    originPrice: 199,
    sold: 1276,
    rating: 4.7,
    reviewCount: 118,
    tags: ['通勤'],
    specs: [
      { name: '原色 · 标准', stock: 100 },
      { name: '墨绿 · 标准', stock: 60 }
    ],
    intro: ['16 安加厚帆布，装得下 14 寸电脑和一整天的零碎。', '内置三个分区，钥匙和耳机不再沉底。'],
    params: [
      { label: '材质', value: '16 安帆布' },
      { label: '尺寸', value: '38 × 34 × 12cm' }
    ]
  },
  {
    id: 'g013',
    name: '竹纤维餐盘四件套',
    en: 'BAMBOO PLATES',
    subtitle: '天然竹纤维 · 轻巧耐摔 · 可进洗碗机',
    category: 'object',
    price: 139,
    originPrice: 169,
    sold: 386,
    rating: 4.6,
    reviewCount: 32,
    tags: ['亲子'],
    specs: [
      { name: '暖砂四色 · 4 件', stock: 60 },
      { name: '苔绿四色 · 4 件', stock: 32 }
    ],
    intro: ['竹纤维与植物淀粉复合，轻巧耐摔，孩子自己端也安心。', '四色一套，日常与待客都体面。'],
    params: [
      { label: '材质', value: '竹纤维复合' },
      { label: '直径', value: '21cm' },
      { label: '适用', value: '洗碗机 / 微波炉' }
    ]
  },
  {
    id: 'g014',
    name: '秋日桂花乌龙',
    en: 'OSMANTHUS OOLONG',
    subtitle: '窨制三次 · 桂花香落水 · 50g',
    category: 'food',
    price: 68,
    originPrice: 0,
    sold: 3540,
    rating: 4.9,
    reviewCount: 486,
    tags: ['当季'],
    specs: [
      { name: '罐装 · 50g', stock: 160 },
      { name: '礼盒 · 100g', stock: 80 }
    ],
    intro: ['秋天限定的香气，用新鲜桂花窨制三次，花香落进茶汤里。', '冷泡热泡都好喝，办公室常备一罐。'],
    params: [
      { label: '品类', value: '乌龙茶' },
      { label: '净含量', value: '50g' },
      { label: '保质期', value: '18 个月' }
    ]
  }
]

const daysAgo = (n, hour = 10) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(hour, 0, 0, 0)
  return d
}

export const goods = rawGoods.map((item, index) => {
  const stock = item.specs.reduce((sum, spec) => sum + spec.stock, 0)
  return {
    ...item,
    id: item.id,
    cover: `/img/${item.id}.jpg`,
    images: [`/img/${item.id}.jpg`, `/img/${item.id}-2.jpg`],
    stock,
    status: item.id === 'g013' ? 'off' : 'on',
    createdAt: fmtDate(daysAgo(90 - index * 5)),
    sales30d: Math.round(item.sold / 12 + ((index * 13) % 26))
  }
})

/* ---------------- 订单 ---------------- */
const CUSTOMERS = [
  { id: 'm01', name: '林清和', phone: '138****2046', level: 'Lv.5 山民', city: '浙江 · 杭州' },
  { id: 'm02', name: '周雨桐', phone: '139****7712', level: 'Lv.3 拾野客', city: '上海 · 徐汇' },
  { id: 'm03', name: '陈见山', phone: '136****3389', level: 'Lv.4 山民', city: '江苏 · 苏州' },
  { id: 'm04', name: '苏禾', phone: '150****6621', level: 'Lv.6 山民', city: '四川 · 成都' },
  { id: 'm05', name: '何一叶', phone: '187****9034', level: 'Lv.2 拾野客', city: '北京 · 朝阳' },
  { id: 'm06', name: 'Mia', phone: '133****1180', level: 'Lv.3 拾野客', city: '广东 · 深圳' },
  { id: 'm07', name: '吴知野', phone: '158****4477', level: 'Lv.4 山民', city: '福建 · 厦门' },
  { id: 'm08', name: '沈栖迟', phone: '186****2298', level: 'Lv.5 山民', city: '云南 · 大理' },
  { id: 'm09', name: '赵晚舟', phone: '135****5560', level: 'Lv.2 拾野客', city: '湖北 · 武汉' },
  { id: 'm10', name: '顾南音', phone: '182****8842', level: 'Lv.3 拾野客', city: '湖南 · 长沙' },
  { id: 'm11', name: '许山', phone: '137****0912', level: 'Lv.1 拾野客', city: '重庆 · 渝中' },
  { id: 'm12', name: '叶知秋', phone: '159****7731', level: 'Lv.6 山民', city: '陕西 · 西安' }
]

const ADDRESS = {
  '浙江 · 杭州': '西湖区 · 龙井路 18 号 云栖小院 3 幢',
  '上海 · 徐汇': '徐汇区 · 武康路 210 号 5 楼',
  '江苏 · 苏州': '姑苏区 · 平江路 66 号 2 进',
  '四川 · 成都': '锦江区 · 玉成街 9 号 1 单元',
  '北京 · 朝阳': '朝阳区 · 将台路 12 号 望京花园 A 座',
  '广东 · 深圳': '南山区 · 华侨城 香山东街 4 号',
  '福建 · 厦门': '思明区 · 沙坡尾 27 号 海风里',
  '云南 · 大理': '大理市 · 才村码头 半山小院',
  '湖北 · 武汉': '武昌区 · 粮道街 55 号',
  '湖南 · 长沙': '开福区 · 潮宗街 11 号',
  '重庆 · 渝中': '渝中区 · 山城巷 20 号',
  '陕西 · 西安': '碑林区 · 顺城巷 8 号'
}

const mulberry32 = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const rand = mulberry32(20261029)
const pick = (list) => list[Math.floor(rand() * list.length)]
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min

const buildOrders = () => {
  const list = []
  const now = new Date()
  const todayOrders = 6
  const total = 44

  for (let i = 0; i < total; i += 1) {
    const customer = pick(CUSTOMERS)
    const isToday = i < todayOrders
    const days = isToday ? 0 : int(1, 27)
    const created = new Date()
    created.setDate(now.getDate() - days)
    const latestHour = isToday ? Math.max(now.getHours() - 1, 1) : int(8, 21)
    created.setHours(latestHour, int(0, 59), 0, 0)
    if (created > now) created.setTime(now.getTime() - int(20, 120) * 60000)

    let status = 'completed'
    if (isToday) {
      status = i < 2 ? 'unpaid' : i < 4 ? 'unshipped' : 'shipped'
    } else if (days <= 2) {
      status = pick(['unshipped', 'shipped', 'shipped'])
    } else if (days <= 7) {
      status = pick(['shipped', 'unrated', 'completed'])
    } else {
      status = pick(['completed', 'completed', 'completed', 'refund', 'unrated'])
    }

    const itemCount = int(1, 3)
    const offset = int(0, goods.length - 1)
    const items = Array.from({ length: itemCount }, (_, k) => {
      const good = goods[(offset + k * 3) % goods.length]
      const spec = good.specs[int(0, good.specs.length - 1)]
      const qty = int(1, 2)
      return {
        goodsId: good.id,
        name: good.name,
        cover: good.cover,
        spec: spec.name,
        price: good.price,
        qty
      }
    })

    const goodsAmount = items.reduce((sum, item) => sum + item.price * item.qty, 0)
    const discount = goodsAmount >= 299 ? 40 : goodsAmount >= 199 ? 20 : 0
    const freight = goodsAmount >= 99 ? 0 : 12
    const totalAmount = goodsAmount - discount + freight
    const seq = String(1000 + i)
    const datePart = fmtDate(created).replace(/-/g, '')

    const timeline = [{ label: '买家下单', time: fmtDateTime(created), done: true }]
    if (status !== 'unpaid') {
      timeline.push({ label: '完成支付', time: fmtDateTime(new Date(created.getTime() + 4 * 60000)), done: true })
    }
    if (['shipped', 'unrated', 'completed', 'refund'].includes(status)) {
      timeline.push({
        label: '商家发货',
        time: fmtDateTime(new Date(created.getTime() + int(6, 30) * 3600000)),
        done: true
      })
    }
    if (['completed', 'unrated', 'refund'].includes(status)) {
      timeline.push({
        label: '确认收货',
        time: fmtDateTime(new Date(created.getTime() + int(36, 72) * 3600000)),
        done: true
      })
    }
    if (status === 'refund') {
      timeline.push({
        label: '申请退款',
        time: fmtDateTime(new Date(created.getTime() + int(40, 80) * 3600000)),
        done: true
      })
    }

    list.push({
      id: `o${String(i + 1).padStart(2, '0')}`,
      no: `SY${datePart}${seq}`,
      status,
      customer: { ...customer },
      items,
      goodsAmount,
      discount,
      freight,
      total: totalAmount,
      payMethod: status === 'unpaid' ? '—' : pick(['微信支付', '微信支付', '支付宝']),
      channel: '微信小程序',
      createTime: fmtDateTime(created),
      address: {
        receiver: customer.name,
        phone: customer.phone,
        region: customer.city,
        detail: ADDRESS[customer.city] || '山野路 1 号'
      },
      express: ['shipped', 'unrated', 'completed', 'refund'].includes(status)
        ? {
            company: pick(['顺丰速运', '京东物流', '中通快递']),
            no: `SF${int(100000000000, 999999999999)}`,
            time: fmtDateTime(new Date(created.getTime() + int(8, 30) * 3600000))
          }
        : null,
      remark: i % 7 === 0 ? '麻烦用礼盒包装，贺卡写「秋天快乐」。' : '',
      refundReason: status === 'refund' ? pick(['尺码 / 规格不合适', '不想要了', '收到商品有破损']) : '',
      timeline
    })
  }
  return list
}

export const orders = buildOrders()

/* ---------------- 会员 ---------------- */
const memberExtra = [
  ['m13', '陆屿', '133****4421', 'Lv.4 山民', '福建 · 福州', ['茶器爱好者']],
  ['m14', '宋时安', '188****6672', 'Lv.2 拾野客', '浙江 · 宁波', ['新客']],
  ['m15', '程野', '177****8890', 'Lv.5 山民', '广东 · 广州', ['高频复购']],
  ['m16', '夏知微', '139****3301', 'Lv.3 拾野客', '江苏 · 南京', []],
  ['m17', '白露', '156****7756', 'Lv.6 山民', '北京 · 海淀', ['香氛收藏']],
  ['m18', '江迟', '131****2264', 'Lv.1 拾野客', '安徽 · 合肥', ['新客']],
  ['m19', '温言', '189****9087', 'Lv.3 拾野客', '山东 · 青岛', []],
  ['m20', '闻舟', '136****5519', 'Lv.4 山民', '天津 · 和平', ['送礼常客']]
]

export const members = [
  ...CUSTOMERS.map((item, index) => ({
    ...item,
    id: item.id,
    ordersCount: [18, 9, 12, 26, 4, 7, 11, 21, 3, 8, 1, 24][index],
    spent: [4820, 1866, 3102, 6280, 892, 1420, 2540, 5180, 598, 1760, 268, 5960][index],
    points: [3200, 1260, 2100, 4800, 460, 980, 1720, 3600, 220, 1120, 68, 4200][index],
    joinedAt: fmtDate(daysAgo([128, 76, 210, 320, 34, 58, 96, 260, 14, 45, 0, 400][index])),
    lastActive: fmtDate(daysAgo([0, 1, 3, 0, 6, 2, 1, 5, 0, 9, 0, 2][index])),
    city: item.city,
    tags: index % 3 === 0 ? ['高频复购'] : index % 4 === 0 ? ['茶器爱好者'] : []
  })),
  ...memberExtra.map(([id, name, phone, level, city, tags], index) => ({
    id,
    name,
    phone,
    level,
    city,
    tags,
    ordersCount: [6, 1, 14, 5, 30, 1, 4, 16][index],
    spent: [1380, 168, 3240, 986, 6840, 89, 720, 2980][index],
    points: [980, 120, 2400, 760, 5200, 40, 540, 2280][index],
    joinedAt: fmtDate(daysAgo([52, 3, 180, 40, 300, 0, 26, 210][index])),
    lastActive: fmtDate(daysAgo([2, 0, 4, 8, 1, 0, 12, 2][index]))
  }))
]

/* ---------------- 优惠券 ---------------- */
export const coupons = [
  {
    id: 'cp1',
    title: '新人见面礼',
    type: 'amount',
    amount: 15,
    min: 0,
    scope: '全场通用',
    tag: '新人专享',
    startAt: '2026-10-01',
    endAt: '2026-12-31',
    status: 'active',
    issued: 1280,
    used: 864,
    limitPerUser: 1
  },
  {
    id: 'cp2',
    title: '秋日满减券',
    type: 'amount',
    amount: 20,
    min: 199,
    scope: '全场通用',
    tag: '秋日限定',
    startAt: '2026-10-08',
    endAt: '2026-11-30',
    status: 'active',
    issued: 2600,
    used: 1174,
    limitPerUser: 2
  },
  {
    id: 'cp3',
    title: '满减优惠券',
    type: 'amount',
    amount: 40,
    min: 299,
    scope: '全场通用',
    tag: '',
    startAt: '2026-09-20',
    endAt: '2026-11-30',
    status: 'active',
    issued: 1800,
    used: 642,
    limitPerUser: 1
  },
  {
    id: 'cp4',
    title: '山野大额券',
    type: 'amount',
    amount: 60,
    min: 499,
    scope: '全场通用',
    tag: '大额',
    startAt: '2026-09-01',
    endAt: '2026-12-15',
    status: 'active',
    issued: 600,
    used: 138,
    limitPerUser: 1
  },
  {
    id: 'cp5',
    title: '茶事专场券',
    type: 'amount',
    amount: 30,
    min: 258,
    scope: '茶事',
    tag: '品类券',
    startAt: '2026-09-10',
    endAt: '2026-10-20',
    status: 'expired',
    issued: 900,
    used: 512,
    limitPerUser: 1
  },
  {
    id: 'cp6',
    title: '会员月度礼',
    type: 'amount',
    amount: 25,
    min: 159,
    scope: '全场通用',
    tag: '会员专享',
    startAt: '2026-11-01',
    endAt: '2026-11-30',
    status: 'paused',
    issued: 0,
    used: 0,
    limitPerUser: 1
  }
]

/* ---------------- 评价 ---------------- */
const reviewSeeds = [
  {
    id: 'c1',
    goodsId: 'g001',
    user: '山**风',
    level: 'Lv.3 拾野客',
    rating: 5,
    spec: '燕麦白 · 一壶两杯',
    content: '壶的握感比想象中更舒服，出水很稳，不会滴到桌面上。釉色比图片更温润，已经成了每天下班后的固定仪式。',
    date: '2026-10-12',
    likes: 46,
    status: 'published',
    reply: '谢谢你把它放进日常，愿每一壶茶都刚好温。'
  },
  {
    id: 'c2',
    goodsId: 'g001',
    user: '林**见',
    level: 'Lv.5 山民',
    rating: 5,
    spec: '岩灰 · 一壶两杯',
    content: '第二次回购了，这次送给朋友。包装很克制，拆开有被认真对待的感觉。',
    date: '2026-10-05',
    likes: 28,
    status: 'published'
  },
  {
    id: 'c3',
    goodsId: 'g001',
    user: '阿**禾',
    level: 'Lv.2 拾野客',
    rating: 4,
    spec: '燕麦白 · 一壶两杯',
    content: '整体很喜欢，壶嘴比普通款短一点，需要适应两天。保温谈不上，但茶凉得刚好。',
    date: '2026-09-28',
    likes: 12,
    status: 'published'
  },
  {
    id: 'c4',
    goodsId: 'g003',
    user: '陈**雨',
    level: 'Lv.4 山民',
    rating: 5,
    spec: '白桦林 · 180g',
    content: '不是甜腻的香，是很干净的木头味。晚上点半小时，房间像被清洗过一样。',
    date: '2026-10-08',
    likes: 64,
    status: 'published'
  },
  {
    id: 'c5',
    goodsId: 'g010',
    user: '周**',
    level: 'Lv.6 山民',
    rating: 5,
    spec: '暖砂 · 180×30cm',
    content: '轻到以为是拿了一条纱布，但真的挡风。颜色是很高级的砂，配大衣很好看。',
    date: '2026-10-02',
    likes: 37,
    status: 'published'
  },
  {
    id: 'c6',
    goodsId: 'g010',
    user: 'M**a',
    level: 'Lv.3 拾野客',
    rating: 5,
    spec: '雾灰 · 180×30cm',
    content: '给妈妈买的，她说比商场里贵一倍的还软。包装盒里附了保养卡，很贴心。',
    date: '2026-09-25',
    likes: 19,
    status: 'published'
  },
  {
    id: 'c7',
    goodsId: 'g007',
    user: '何**',
    level: 'Lv.2 拾野客',
    rating: 5,
    spec: '经典拼配 · 10 片',
    content: '冷萃一晚上，第二天加冰喝，柑橘味很明显。玻璃杯质感也不错。',
    date: '2026-10-10',
    likes: 22,
    status: 'published',
    reply: '冷萃 8 小时风味最平衡，欢迎试试花香日晒款。'
  },
  {
    id: 'c8',
    goodsId: 'g014',
    user: '苏**禾',
    level: 'Lv.5 山民',
    rating: 5,
    spec: '罐装 · 50g',
    content: '桂花香不是香精味，是很自然的甜。办公室已经放了两罐。',
    date: '2026-10-14',
    likes: 51,
    status: 'published'
  },
  {
    id: 'c9',
    goodsId: 'g009',
    user: '许**山',
    level: 'Lv.1 拾野客',
    rating: 3,
    spec: '苔绿 · 420ml',
    content: '杯子本身很好，但收到时外包装有点压扁，希望物流能再稳一点。',
    date: '2026-10-13',
    likes: 3,
    status: 'pending'
  },
  {
    id: 'c10',
    goodsId: 'g012',
    user: '赵**舟',
    level: 'Lv.2 拾野客',
    rating: 4,
    spec: '原色 · 标准',
    content: '容量够大，分区也合理。帆布略硬，用一周后软了很多。',
    date: '2026-10-11',
    likes: 8,
    status: 'published'
  },
  {
    id: 'c11',
    goodsId: 'g002',
    user: '顾**音',
    level: 'Lv.3 拾野客',
    rating: 5,
    spec: '500ml · 单只',
    content: '冷萃一夜真的不涩，玻璃很通透，洗完不留茶渍。',
    date: '2026-10-09',
    likes: 17,
    status: 'pending'
  },
  {
    id: 'c12',
    goodsId: 'g008',
    user: '沈**迟',
    level: 'Lv.4 山民',
    rating: 5,
    spec: '大号 · 40cm',
    content: '木纹很好看，端着热茶也不烫手。尺寸比想象中大一点。',
    date: '2026-10-06',
    likes: 14,
    status: 'published'
  },
  {
    id: 'c13',
    goodsId: 'g005',
    user: '叶**秋',
    level: 'Lv.6 山民',
    rating: 4,
    spec: '苔绿色 · 45×45',
    content: '颜色很耐看，拉链藏在底部。内芯稍软，靠背会有点塌。',
    date: '2026-10-04',
    likes: 6,
    status: 'hidden'
  },
  {
    id: 'c14',
    goodsId: 'g014',
    user: '温**言',
    level: 'Lv.3 拾野客',
    rating: 5,
    spec: '礼盒 · 100g',
    content: '送长辈很合适，桂花的香气很干净，包装也体面。',
    date: '2026-10-15',
    likes: 9,
    status: 'pending'
  },
  {
    id: 'c15',
    goodsId: 'g011',
    user: '江**迟',
    level: 'Lv.1 拾野客',
    rating: 4,
    spec: '岩灰 · 600ml',
    content: '出水很稳，就是容量对手冲两杯来说略小，其他都满意。',
    date: '2026-10-03',
    likes: 5,
    status: 'published'
  },
  {
    id: 'c16',
    goodsId: 'g006',
    user: '陆**屿',
    level: 'Lv.4 山民',
    rating: 5,
    spec: '大号 · 天然藤色',
    content: '编得很紧实，放杂志和毯子都不变形，家里瞬间整齐了。',
    date: '2026-10-01',
    likes: 11,
    status: 'published'
  }
]

const goodsMap = goods.reduce((map, item) => ({ ...map, [item.id]: item }), {})

export const reviews = reviewSeeds.map((item) => {
  const good = goodsMap[item.goodsId]
  return {
    ...item,
    goodsName: good.name,
    goodsCover: good.cover,
    category: good.category,
    images: item.rating === 5 ? [good.images[1]] : []
  }
})

/* ---------------- 首页内容 ---------------- */
export const content = {
  heroes: [
    {
      id: 'h1',
      eyebrow: 'AUTUMN 2026 · 秋日拾野',
      title: '把山野的呼吸\n带回日常',
      desc: '器物、茶事与香氛，来自手艺人的慢作品',
      cta: '逛逛本季精选',
      image: '/img/hero-1.jpg',
      goodsId: 'g001',
      enabled: true
    },
    {
      id: 'h2',
      eyebrow: 'NEW ARRIVAL · 新作上架',
      title: '一条羊绒\n过整个秋天',
      desc: '阿拉善羊绒，轻若无物，暖得刚好',
      cta: '看看这条围巾',
      image: '/img/hero-2.jpg',
      goodsId: 'g010',
      enabled: true
    }
  ],
  notes: ['顺丰包邮', '手作严选', '7 天无忧退换'],
  featuredTitle: '本周精选',
  featuredDesc: '只挑三件，慢慢看',
  featured: ['g001', 'g010', 'g003'],
  talentsTitle: '达人推荐',
  talentsDesc: '他们正在用的山野好物',
  editorial: {
    eyebrow: 'EDITORIAL · 秋日茶席',
    title: '一盏茶的时间，\n把自己还给自己',
    desc: '粗陶、热水、几片叶子。山野的秋天，从一张安静的茶席开始。',
    image: '/img/editorial.jpg',
    cta: '进入茶事专场',
    categoryId: 'tea'
  },
  talents: [
    {
      id: 't1',
      name: '阿野',
      role: '山野茶人',
      avatar: '/img/talent-1.jpg',
      quote: '把一盏茶，喝成一座山。',
      desc: '在武夷山做了九年茶，习惯用手感受温度。',
      goodsId: 'g001',
      enabled: true
    },
    {
      id: 't2',
      name: '林见',
      role: '器物买手',
      avatar: '/img/talent-2.jpg',
      quote: '好的器物，会陪你把日子过慢。',
      desc: '每年走访十来个窑口，只带回用得顺手的那几只。',
      goodsId: 'g008',
      enabled: true
    },
    {
      id: 't3',
      name: '苏禾',
      role: '香氛调香师',
      avatar: '/img/talent-3.jpg',
      quote: '气味是记忆最轻的入口。',
      desc: '偏爱木质与苔藓，调香笔记里写满了雨后的山。',
      goodsId: 'g003',
      enabled: true
    }
  ],
  story: {
    eyebrow: 'OUR STORY · 关于拾野',
    title: '拾野，拾起被城市\n忽略的自然',
    desc: '我们走进山野与工坊，寻找那些被时间打磨过的器物。它们不喧哗，却能在每天的使用里，慢慢把你安顿下来。',
    image: '/img/story.jpg',
    points: ['源头直采，与 32 位手艺人长期合作', '小批量制作，不做过度包装', '每一件都可追溯它的来处']
  },
  gift: {
    eyebrow: 'GIFT · 送礼指南',
    title: '把心意，包进秋天里',
    desc: '免费礼盒包装 · 手写贺卡 · 指定日期送达',
    image: '/img/gift.jpg',
    goodsId: 'g007',
    cta: '挑一份礼物'
  },
  updatedAt: '2026-10-28 18:20'
}

/* ---------------- 店铺设置 ---------------- */
export const settings = {
  store: {
    name: '拾野',
    en: 'SHIYE',
    slogan: '慢一点，也抵达',
    desc: '山野生活方式品牌，与 32 位手艺人长期合作，小批量制作日常器物。',
    phone: '400-820-1868',
    email: 'hello@shiye.cn',
    address: '浙江省杭州市西湖区龙井路 18 号',
    serviceTime: '周一至周日 09:00 – 21:00'
  },
  shipping: {
    freeThreshold: 99,
    defaultFee: 12,
    companies: ['顺丰速运', '京东物流', '中通快递'],
    defaultCompany: '顺丰速运',
    autoConfirmDays: 10
  },
  notice: {
    newOrder: true,
    refund: true,
    lowStock: true,
    review: false,
    lowStockValue: 60
  },
  accounts: [
    { id: 'a1', name: '主理人', account: 'admin', role: '超级管理员', lastLogin: '2026-10-29 08:42', status: 'active' },
    { id: 'a2', name: '林小满', account: 'lin.xm', role: '运营', lastLogin: '2026-10-28 19:06', status: 'active' },
    { id: 'a3', name: '周野', account: 'zhou.ye', role: '客服', lastLogin: '2026-10-27 14:20', status: 'active' }
  ]
}
