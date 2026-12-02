import { IMAGES } from './images'

const AVATARS = ['/static/img/talent-1.jpg', '/static/img/talent-2.jpg', '/static/img/talent-3.jpg']

export const homeData = {
  heroes: [
    {
      id: 'h1',
      eyebrow: 'AUTUMN 2026 · 秋日拾野',
      title: '把山野的呼吸\n带回日常',
      desc: '器物、茶事与香氛，来自手艺人的慢作品',
      cta: '逛逛本季精选',
      image: IMAGES.hero,
      goodsId: 'g001'
    },
    {
      id: 'h2',
      eyebrow: 'NEW ARRIVAL · 新作上架',
      title: '一条羊绒\n过整个秋天',
      desc: '阿拉善羊绒，轻若无物，暖得刚好',
      cta: '看看这条围巾',
      image: IMAGES.heroAlt,
      goodsId: 'g010'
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
    image: IMAGES.editorial,
    cta: '进入茶事专场',
    categoryId: 'tea'
  },
  talents: [
    {
      id: 't1',
      name: '阿野',
      role: '山野茶人',
      avatar: AVATARS[0],
      quote: '把一盏茶，喝成一座山。',
      desc: '在武夷山做了九年茶，习惯用手感受温度。',
      goodsId: 'g001'
    },
    {
      id: 't2',
      name: '林见',
      role: '器物买手',
      avatar: AVATARS[1],
      quote: '好的器物，会陪你把日子过慢。',
      desc: '每年走访十来个窑口，只带回用得顺手的那几只。',
      goodsId: 'g008'
    },
    {
      id: 't3',
      name: '苏禾',
      role: '香氛调香师',
      avatar: AVATARS[2],
      quote: '气味是记忆最轻的入口。',
      desc: '偏爱木质与苔藓，调香笔记里写满了雨后的山。',
      goodsId: 'g003'
    }
  ],
  story: {
    eyebrow: 'OUR STORY · 关于拾野',
    title: '拾野，拾起被城市\n忽略的自然',
    desc: '我们走进山野与工坊，寻找那些被时间打磨过的器物。它们不喧哗，却能在每天的使用里，慢慢把你安顿下来。',
    image: IMAGES.story,
    points: ['源头直采，与 32 位手艺人长期合作', '小批量制作，不做过度包装', '每一件都可追溯它的来处']
  },
  gift: {
    eyebrow: 'GIFT · 送礼指南',
    title: '把心意，包进秋天里',
    desc: '免费礼盒包装 · 手写贺卡 · 指定日期送达',
    image: IMAGES.gift,
    goodsId: 'g007',
    cta: '挑一份礼物'
  }
}
