import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import * as authApi from '../api/auth.js'
import * as storesApi from '../api/stores.js'
import * as productsApi from '../api/products.js'
import * as reviewsApi from '../api/reviews.js'
import * as uploadsApi from '../api/uploads.js'
import * as ordersApi from '../api/orders.js'
import { getTokens, clearTokens } from '../api/client.js'
import { useToast } from '../components/Toast.jsx'

// Store orders helpers (inline — no buyer order utils needed)
import { apiRequest } from '../api/client.js'
import { mapOrderFromApi, buildProductStoreMap, buildProductImageMap } from '../api/mappers.js'

async function fetchStoreOrdersApi(storeId, { stores, myStores }) {
  const productStoreMap = buildProductStoreMap(stores, myStores)
  const productImageMap = buildProductImageMap(stores, myStores)
  const data = await apiRequest(`/api/orders/store/${storeId}`)
  return data.map(o => mapOrderFromApi(o, { productStoreMap, productImageMap }))
}

async function patchOrderStatus(orderId, status, { stores, myStores }) {
  const productStoreMap = buildProductStoreMap(stores, myStores)
  const productImageMap = buildProductImageMap(stores, myStores)
  const data = await apiRequest(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
  return mapOrderFromApi(data, { productStoreMap, productImageMap })
}

const StoreContext = createContext()

function load(key, fallback) {
  try {
    const val = localStorage.getItem(key)
    return val ? JSON.parse(val) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const toast = useToast()
  const [stores, setStores] = useState([])
  const [myStores, setMyStores] = useState([])
  const [user, setUser] = useState(null)
  const [storeOrders, setStoreOrders] = useState({})
  const [myOrders, setMyOrders] = useState([])
  const [reviewsCache, setReviewsCache] = useState({})
  const [loading, setLoading] = useState(true)
  const [authLoading, setAuthLoading] = useState(true)

  const refreshStores = useCallback(async () => {
    const list = await storesApi.listStores()
    setStores(list)
    return list
  }, [])

  const refreshMyStores = useCallback(async () => {
    if (!getTokens().access) { setMyStores([]); return [] }
    const list = await storesApi.getMyStores()
    setMyStores(list)
    return list
  }, [])

  // Bootstrap
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await refreshStores()
        if (getTokens().access) {
          const me = await authApi.fetchMe()
          const mine = await storesApi.getMyStores()
          if (!cancelled) { setUser(me); setMyStores(mine) }
        }
      } catch {
        if (!cancelled) { clearTokens(); setUser(null) }
      } finally {
        if (!cancelled) { setAuthLoading(false); setLoading(false) }
      }
    })()
    return () => { cancelled = true }
  }, [refreshStores])

  useEffect(() => {
    if (!user) { setMyStores([]); setStoreOrders({}); setMyOrders([]) }
  }, [user])

  // --- Stores ---
  const createStore = async storeData => {
    const created = await storesApi.createStore(storeData)
    await refreshStores()
    await refreshMyStores()
    return created
  }

  const updateStore = async (storeId, data) => {
    await storesApi.updateStore(storeId, data)
    await refreshStores()
    await refreshMyStores()
  }

  const deleteStore = async storeId => {
    await storesApi.deleteStore(storeId)
    setStoreOrders(prev => { const next = { ...prev }; delete next[storeId]; return next })
    await refreshStores()
    await refreshMyStores()
  }

  const loadStore = useCallback(async storeId => {
    const store = await storesApi.getStore(storeId)
    setStores(prev => {
      const idx = prev.findIndex(s => s.id === storeId)
      if (idx >= 0) { const next = [...prev]; next[idx] = store; return next }
      return [...prev, store]
    })
    return store
  }, [])

  // --- Products ---
  const addProduct = async (storeId, product) => {
    await productsApi.createProduct(storeId, product)
    await refreshStores()
    await refreshMyStores()
  }

  const updateProduct = async (storeId, productId, data) => {
    await productsApi.updateProduct(productId, data)
    await refreshStores()
    await refreshMyStores()
  }

  const deleteProduct = async (storeId, productId) => {
    await productsApi.deleteProduct(productId)
    await refreshStores()
    await refreshMyStores()
  }

  // --- Store Orders (seller only) ---
  const refreshStoreOrders = useCallback(async storeId => {
    if (!storeId || !getTokens().access) return []
    const list = await fetchStoreOrdersApi(storeId, { stores, myStores })
    setStoreOrders(prev => ({ ...prev, [storeId]: list }))
    return list
  }, [stores, myStores])

  const getStoreOrders = storeId => storeOrders[storeId] || []

  const updateOrderStatus = useCallback(async (orderId, status) => {
    const updated = await patchOrderStatus(orderId, status, { stores, myStores })
    setStoreOrders(prev => {
      const next = { ...prev }
      for (const sid of Object.keys(next)) {
        next[sid] = next[sid].map(o => (o.id === updated.id ? updated : o))
      }
      return next
    })
    return updated
  }, [stores, myStores])

  // --- Buyer Orders ---
  const refreshMyOrders = useCallback(async () => {
    if (!getTokens().access) return []
    const list = await ordersApi.getMyOrders()
    setMyOrders(list)
    return list
  }, [])

  const placeOrder = useCallback(async (payload) => {
    const order = await ordersApi.placeOrder(payload)
    setMyOrders(prev => [order, ...prev])
    await refreshStores()
    await refreshMyStores()
    return order
  }, [refreshStores, refreshMyStores])

  const cancelMyOrder = useCallback(async (orderId) => {
    const updated = await ordersApi.cancelOrder(orderId)
    // Remove from buyer's list entirely
    setMyOrders(prev => prev.filter(o => o.id !== updated.id))
    // Also remove from any seller storeOrders cache
    setStoreOrders(prev => {
      const next = { ...prev }
      for (const sid of Object.keys(next)) {
        next[sid] = next[sid].filter(o => o.id !== updated.id)
      }
      return next
    })
    return updated
  }, [])

  // --- Reviews ---
  const fetchReviews = useCallback(async productId => {
    const list = await reviewsApi.getProductReviews(productId)
    setReviewsCache(prev => ({ ...prev, [productId]: list }))
    return list
  }, [])

  const addReview = async (productId, review) => {
    const created = await reviewsApi.addProductReview(productId, review)
    setReviewsCache(prev => ({ ...prev, [productId]: [created, ...(prev[productId] || [])] }))
    await refreshStores()
    return created
  }

  const getReviews = productId => reviewsCache[productId] || []

  // --- Auth ---
  const login = async ({ email, password }) => {
    const profile = await authApi.login({ email, password })
    setUser(profile)
    await refreshStores()
    await refreshMyStores()
    return profile
  }

  const register = async ({ name, email, password }) => {
    const profile = await authApi.register({ name, email, password })
    setUser(profile)
    await refreshStores()
    await refreshMyStores()
    return profile
  }

  const logout = async () => {
    await authApi.logoutApi()
    setUser(null)
    setMyStores([])
    setStoreOrders({})
  }

  const uploadImage = file => uploadsApi.uploadImage(file)
  const searchProducts = params => productsApi.searchProducts(params)

  const updateProfile = useCallback(async ({ name, currentPassword, newPassword }) => {
    const profile = await authApi.updateProfile({ name, currentPassword, newPassword })
    setUser(profile)
    return profile
  }, [])

  return (
    <StoreContext.Provider
      value={{
        stores,
        myStores,
        user,
        loading,
        authLoading,
        createStore,
        updateStore,
        deleteStore,
        loadStore,
        addProduct,
        updateProduct,
        deleteProduct,
        addReview,
        getReviews,
        fetchReviews,
        login,
        register,
        logout,
        uploadImage,
        searchProducts,
        refreshStores,
        refreshMyStores,
        refreshStoreOrders,
        getStoreOrders,
        updateOrderStatus,
        myOrders,
        refreshMyOrders,
        placeOrder,
        cancelMyOrder,
        updateProfile,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)
