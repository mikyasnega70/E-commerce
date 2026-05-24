import { apiRequest } from './client.js'
import {
  mapOrderFromApi,
  buildProductStoreMap,
  buildProductImageMap,
  enrichOrderWithCartImages,
} from './mappers.js'
import { getProduct } from './products.js'

async function fillMissingProductImages(orders, stores, myStores) {
  const imageMap = buildProductImageMap(stores, myStores)
  const missing = new Set()

  for (const order of orders) {
    for (const item of order.items) {
      if (!item.image && item.product_id) {
        missing.add(item.product_id)
      }
    }
  }

  await Promise.all(
    [...missing].map(async productId => {
      if (imageMap.has(productId)) return
      try {
        const product = await getProduct(productId)
        if (product.image) imageMap.set(productId, product.image)
      } catch {
        /* product may have been removed */
      }
    })
  )

  return orders.map(order => ({
    ...order,
    items: order.items.map(item => ({
      ...item,
      image: item.image || imageMap.get(item.product_id) || '',
    })),
  }))
}

function orderMaps(stores, myStores) {
  return {
    productStoreMap: buildProductStoreMap(stores, myStores),
    productImageMap: buildProductImageMap(stores, myStores),
  }
}

export async function placeOrder(payload, { user, stores, myStores }) {
  const maps = orderMaps(stores, myStores)
  const data = await apiRequest('/api/orders/', {
    method: 'POST',
    body: JSON.stringify({
      items: payload.items.map(i => ({ product_id: i.id, qty: i.qty })),
      shipping_name: payload.shipping.name,
      shipping_address: payload.shipping.address,
      shipping_city: payload.shipping.city,
      shipping_zip: payload.shipping.zip,
      card_last4: payload.cardLast4,
    }),
  })
  const order = mapOrderFromApi(data, { user, ...maps })
  return enrichOrderWithCartImages(order, payload.items)
}

export async function getMyOrders({ user, stores, myStores }) {
  const maps = orderMaps(stores, myStores)
  const data = await apiRequest('/api/orders/me')
  const orders = data.map(o => mapOrderFromApi(o, { user, ...maps }))
  return fillMissingProductImages(orders, stores, myStores)
}

export async function getStoreOrders(storeId, { stores, myStores }) {
  const maps = orderMaps(stores, myStores)
  const data = await apiRequest(`/api/orders/store/${storeId}`)
  const orders = data.map(o => mapOrderFromApi(o, { ...maps }))
  return fillMissingProductImages(orders, stores, myStores)
}

export async function getOrder(orderId, { user, stores, myStores }) {
  const maps = orderMaps(stores, myStores)
  const data = await apiRequest(`/api/orders/${orderId}`)
  const order = mapOrderFromApi(data, { user, ...maps })
  const [enriched] = await fillMissingProductImages([order], stores, myStores)
  return enriched
}

export async function updateOrderStatus(orderId, status, { user, stores, myStores }) {
  const maps = orderMaps(stores, myStores)
  const data = await apiRequest(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
  const order = mapOrderFromApi(data, { user, ...maps })
  const [enriched] = await fillMissingProductImages([order], stores, myStores)
  return enriched
}
