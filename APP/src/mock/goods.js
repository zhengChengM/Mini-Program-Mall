export const categories = [
  { id: 'all', name: '全部', en: 'ALL', image: '/static/img/editorial.jpg' },
  { id: 'tea', name: '茶事', en: 'TEA', image: '/static/img/g001.jpg' },
  { id: 'scent', name: '香氛', en: 'SCENT', image: '/static/img/g003.jpg' },
  { id: 'object', name: '器物', en: 'OBJECT', image: '/static/img/g006.jpg' },
  { id: 'textile', name: '织物', en: 'TEXTILE', image: '/static/img/g005.jpg' },
  { id: 'outdoor', name: '出行', en: 'OUTDOOR', image: '/static/img/g012.jpg' },
  { id: 'food', name: '食礼', en: 'GIFT', image: '/static/img/g014.jpg' }
]

export const goods = [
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
    stock: 86,
    tags: ['手作', '秋日限定'],
    cover: '/static/img/g001.jpg',
    images: ['/static/img/g001.jpg', '/static/img/g001-2.jpg'],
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
    stock: 120,
    tags: ['新品'],
    cover: '/static/img/g002.jpg',
    images: ['/static/img/g002.jpg', '/static/img/g002-2.jpg'],
    specs: [
      { name: '500ml · 单只', stock: 80 },
      { name: '500ml · 双只装', stock: 40 }
    ],
    intro: [
      '耐热高硼硅玻璃，冷热皆宜。滤网孔径细密，久泡不涩。',
      '睡前投茶注水，冰箱静置一夜，第二天带着一整天的清甜出门。'
    ],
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
    stock: 64,
    tags: ['人气'],
    cover: '/static/img/g003.jpg',
    images: ['/static/img/g003.jpg', '/static/img/g003-2.jpg'],
    specs: [
      { name: '白桦林 · 180g', stock: 40 },
      { name: '雨后苔藓 · 180g', stock: 24 }
    ],
    intro: [
      '前调是初冬白桦的清冷木香，中调浮出一点雪松与鸢尾，尾调收在温热的琥珀里。',
      '纯大豆蜡与棉质烛芯，燃烧安静，不扰睡眠。'
    ],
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
    stock: 98,
    tags: ['低饱和'],
    cover: '/static/img/g004.jpg',
    images: ['/static/img/g004.jpg', '/static/img/g004-2.jpg'],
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
    stock: 150,
    tags: ['亲肤'],
    cover: '/static/img/g005.jpg',
    images: ['/static/img/g005.jpg', '/static/img/g005-2.jpg'],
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
    stock: 72,
    tags: ['收纳'],
    cover: '/static/img/g006.jpg',
    images: ['/static/img/g006.jpg', '/static/img/g006-2.jpg'],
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
    stock: 200,
    tags: ['送礼'],
    cover: '/static/img/g007.jpg',
    images: ['/static/img/g007.jpg', '/static/img/g007-2.jpg'],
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
    stock: 88,
    tags: ['整木'],
    cover: '/static/img/g008.jpg',
    images: ['/static/img/g008.jpg', '/static/img/g008-2.jpg'],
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
    stock: 130,
    tags: ['轻量'],
    cover: '/static/img/g009.jpg',
    images: ['/static/img/g009.jpg', '/static/img/g009-2.jpg'],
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
    stock: 45,
    tags: ['主理人推荐'],
    cover: '/static/img/g010.jpg',
    images: ['/static/img/g010.jpg', '/static/img/g010-2.jpg'],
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
    stock: 55,
    tags: ['咖啡'],
    cover: '/static/img/g011.jpg',
    images: ['/static/img/g011.jpg', '/static/img/g011-2.jpg'],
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
    stock: 160,
    tags: ['通勤'],
    cover: '/static/img/g012.jpg',
    images: ['/static/img/g012.jpg', '/static/img/g012-2.jpg'],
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
    stock: 92,
    tags: ['亲子'],
    cover: '/static/img/g013.jpg',
    images: ['/static/img/g013.jpg', '/static/img/g013-2.jpg'],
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
    stock: 240,
    tags: ['当季'],
    cover: '/static/img/g014.jpg',
    images: ['/static/img/g014.jpg', '/static/img/g014-2.jpg'],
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

export const getGoodsById = (id) => goods.find((item) => item.id === id)
