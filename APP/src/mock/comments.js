export const comments = [
  {
    id: 'c1',
    goodsId: 'g001',
    user: '山**风',
    avatarTone: '#D9C9B2',
    level: 'Lv.3 拾野客',
    rating: 5,
    spec: '燕麦白 · 一壶两杯',
    content: '壶的握感比想象中更舒服，出水很稳，不会滴到桌面上。釉色比图片更温润，已经成了每天下班后的固定仪式。',
    date: '2026-10-12',
    likes: 46
  },
  {
    id: 'c2',
    goodsId: 'g001',
    user: '林**见',
    avatarTone: '#C9D2C4',
    level: 'Lv.5 山民',
    rating: 5,
    spec: '岩灰 · 一壶两杯',
    content: '第二次回购了，这次送给朋友。包装很克制，拆开有被认真对待的感觉。',
    date: '2026-10-05',
    likes: 28
  },
  {
    id: 'c3',
    goodsId: 'g001',
    user: '阿**禾',
    avatarTone: '#E0CFC0',
    level: 'Lv.2 拾野客',
    rating: 4,
    spec: '燕麦白 · 一壶两杯',
    content: '整体很喜欢，壶嘴比普通款短一点，需要适应两天。保温谈不上，但茶凉得刚好。',
    date: '2026-09-28',
    likes: 12
  },
  {
    id: 'c4',
    goodsId: 'g003',
    user: '陈**雨',
    avatarTone: '#D7CBB6',
    level: 'Lv.4 山民',
    rating: 5,
    spec: '白桦林 · 180g',
    content: '不是甜腻的香，是很干净的木头味。晚上点半小时，房间像被清洗过一样。',
    date: '2026-10-08',
    likes: 64
  },
  {
    id: 'c5',
    goodsId: 'g010',
    user: '周**',
    avatarTone: '#CFC6BB',
    level: 'Lv.6 山民',
    rating: 5,
    spec: '暖砂 · 180×30cm',
    content: '轻到以为是拿了一条纱布，但真的挡风。颜色是很高级的砂，配大衣很好看。',
    date: '2026-10-02',
    likes: 37
  },
  {
    id: 'c6',
    goodsId: 'g010',
    user: 'M**a',
    avatarTone: '#D6D0C0',
    level: 'Lv.3 拾野客',
    rating: 5,
    spec: '雾灰 · 180×30cm',
    content: '给妈妈买的，她说比商场里贵一倍的还软。包装盒里附了保养卡，很贴心。',
    date: '2026-09-25',
    likes: 19
  },
  {
    id: 'c7',
    goodsId: 'g007',
    user: '何**',
    avatarTone: '#DCD3C2',
    level: 'Lv.2 拾野客',
    rating: 5,
    spec: '经典拼配 · 10 片',
    content: '冷萃一晚上，第二天加冰喝，柑橘味很明显。玻璃杯质感也不错。',
    date: '2026-10-10',
    likes: 22
  },
  {
    id: 'c8',
    goodsId: 'g014',
    user: '苏**禾',
    avatarTone: '#E2D6C1',
    level: 'Lv.5 山民',
    rating: 5,
    spec: '罐装 · 50g',
    content: '桂花香不是香精味，是很自然的甜。办公室已经放了两罐。',
    date: '2026-10-14',
    likes: 51
  }
]

export const getCommentsByGoods = (goodsId) => {
  const list = comments.filter((item) => item.goodsId === goodsId)
  if (list.length) return list
  return comments.slice(0, 3).map((item, index) => ({ ...item, id: `${goodsId}-${index}` }))
}
