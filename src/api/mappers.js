import { API_BASE } from './config.js'

export function resolveImageUrl(url) {
  if (!url) return ''
  if (url.startsWith('http') || url.startsWith('data:')) return url
  const path = url.startsWith('/') ? url : `/${url}`
  return `${API_BASE}${path}`
}

export function mapProductFromApi(p) {
  return {
    id: p.id,
    storeId: p.store_id,
    name: p.name,
    description: p.description || '',
    price: Number(p.price),
    stock: p.stock,
    image: resolveImageUrl(p.image_url),
    category: p.category,
    avg_rating: p.avg_rating ?? 0,
    review_count: p.review_count ?? 0,
  }
}

export function mapStoreFromApi(s) {
  return {
    id: s.id,
    owner_id: s.owner_id,
    name: s.name,
    description: s.description || '',
    category: s.category,
    banner: resolveImageUrl(s.banner_url),
    products: (s.products || []).map(mapProductFromApi),
  }
}

export function mapReviewFromApi(r) {
  return {
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    author: r.author_name,
    date: r.created_at,
  }
}

export function mapUserFromApi(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    createdAt: u.created_at,
  }
}

export function buildProductStoreMap(stores, myStores = []) {
  const map = new Map()
  for (const store of [...stores, ...myStores]) {
    for (const p of store.products || []) {
      map.set(p.id, store.id)
    }
  }
  return map
}

export function buildProductImageMap(stores, myStores = []) {
  const map = new Map()
  for (const store of [...stores, ...myStores]) {
    for (const p of store.products || []) {
      if (p.image) map.set(p.id, p.image)
    }
  }
  return map
}

export function mapOrderFromApi(o, { user = null, productStoreMap = new Map(), productImageMap = new Map() } = {}) {
  return {
    id: o.id,
    date: o.created_at,
    status: o.status,
    subtotal: Number(o.subtotal),
    tax: Number(o.tax),
    total: Number(o.total),
    cardLast4: o.card_last4,
    buyerId: user?.id,
    buyerName: o.buyer_name || user?.name || '',
    buyerEmail: o.buyer_email || user?.email || '',
    buyerPhone: o.buyer_phone || '',
    shipping: {
      name: o.shipping_name,
      email: o.buyer_email || user?.email || '',
      address: o.shipping_address,
      city: o.shipping_city,
      zip: o.shipping_zip,
    },
    items: (o.items || []).map(item => ({
      id: item.product_id,
      product_id: item.product_id,
      name: item.name_snapshot,
      price: Number(item.price_snapshot),
      qty: item.qty,
      storeId: item.store_id ?? productStoreMap.get(item.product_id) ?? null,
      image: productImageMap.get(item.product_id) || '',
    })),
  }
}

/** Attach images from cart lines when placing a new order. */
export function enrichOrderWithCartImages(order, cartItems = []) {
  return {
    ...order,
    items: order.items.map(item => {
      const fromCart = cartItems.find(c => c.id === item.product_id)
      return {
        ...item,
        image: item.image || fromCart?.image || '',
      }
    }),
  }
}

export function mapStoreToApi(data) {
  return {
    name: data.name,
    description: data.description || null,
    category: data.category || null,
    banner_url: data.banner || null,
  }
}

export function mapProductToApi(data) {
  return {
    name: data.name,
    description: data.description || null,
    price: data.price,
    stock: data.stock,
    image_url: data.image || null,
    category: data.category || null,
  }
}
