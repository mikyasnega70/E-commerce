/** Order helpers aligned with backend store-order filtering (items by store). */

export function orderHasStoreItems(order, storeId) {
  return order.items?.some(item => item.storeId === storeId) ?? false
}

export function getOrdersForStore(orders, storeId) {
  return orders.filter(o => orderHasStoreItems(o, storeId))
}

export function getStoreLineItems(order, storeId) {
  return (order.items || []).filter(item => item.storeId === storeId)
}

export function getStoreOrderRevenue(order, storeId) {
  return getStoreLineItems(order, storeId).reduce((sum, i) => sum + i.price * i.qty, 0)
}

export function getOrdersForBuyer(orders, user) {
  if (!user) return []
  return orders.filter(
    o => o.buyerId === user.id || o.buyerEmail === user.email
  )
}

export function findOrderById(orders, orderId) {
  return orders.find(o => String(o.id) === String(orderId))
}

export function canViewOrder(order, user, myStoreIds = []) {
  if (!order || !user) return false
  if (order.buyerId === user.id || order.buyerEmail === user.email) return true
  return order.items?.some(item => myStoreIds.includes(item.storeId)) ?? false
}
