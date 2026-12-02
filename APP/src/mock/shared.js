/** 订单构造辅助：各主题只声明「买了什么」，商品快照与金额自动生成 */
export const orderItem = (getGoodsById, goodsId, qty, specIndex = 0) => {
  const goods = getGoodsById(goodsId)
  return {
    goodsId,
    name: goods.name,
    cover: goods.cover,
    spec: goods.specs[specIndex].name,
    price: goods.price,
    qty
  }
}

export const makeOrder = (getGoodsById, order) => {
  const items = order.items.map(([goodsId, qty, specIndex]) =>
    orderItem(getGoodsById, goodsId, qty, specIndex)
  )
  return {
    ...order,
    items,
    freight: 0,
    total: items.reduce((sum, item) => sum + item.price * item.qty, 0)
  }
}
