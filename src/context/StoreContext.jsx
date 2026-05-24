import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import * as authApi from '../api/auth.js'
import * as storesApi from '../api/stores.js'
import * as productsApi from '../api/products.js'
import * as ordersApi from '../api/orders.js'
import * as reviewsApi from '../api/reviews.js'
import * as uploadsApi from '../api/uploads.js'
import { getTokens, clearTokens } from '../api/client.js'
import { useToast } from '../components/Toast.jsx'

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
  const [cart, setCart] = useState(() => load('sh_cart', []))
  const [user, setUser] = useState(null)
  const [buyerOrders, setBuyerOrders] = useState([])
  const [storeOrders, setStoreOrders] = useState({})
  const [reviewsCache, setReviewsCache] = useState({})
  const [cartOpen, setCartOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [authLoading, setAuthLoading] = useState(true)

  const refreshStores = useCallback(async () => {
    const list = await storesApi.listStores()
    setStores(list)
    return list
  }, [])

  const refreshMyStores = useCallback(async () => {
    if (!getTokens().access) {
      setMyStores([])
      return []
    }
    const list = await storesApi.getMyStores()
    setMyStores(list)
    return list
  }, [])

  const refreshBuyerOrders = useCallback(async (currentUser = user, catalog = stores, mine = myStores) => {
    if (!currentUser || !getTokens().access) {
      setBuyerOrders([])
      return []
    }
    const list = await ordersApi.getMyOrders({
      user: currentUser,
      stores: catalog,
      myStores: mine,
    })
    setBuyerOrders(list)
    return list
  }, [user, stores, myStores])

  const refreshStoreOrders = useCallback(async (storeId) => {
    if (!storeId || !getTokens().access) return []
    const list = await ordersApi.getStoreOrders(storeId, { stores, myStores })
    setStoreOrders(prev => ({ ...prev, [storeId]: list }))
    return list
  }, [stores, myStores])

  // Bootstrap auth + catalog
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const catalog = await refreshStores()
        if (getTokens().access) {
          const me = await authApi.fetchMe()
          const mine = await storesApi.getMyStores()
          const orders = await ordersApi.getMyOrders({
            user: me,
            stores: catalog,
            myStores: mine,
          })
          if (!cancelled) {
            setUser(me)
            setMyStores(mine)
            setBuyerOrders(orders)
          }
        }
      } catch {
        if (!cancelled) {
          clearTokens()
          setUser(null)
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false)
          setLoading(false)
        }
      }
    })()
    return () => { cancelled = true }
  }, [refreshStores])

  // Clear seller data on logout
  useEffect(() => {
    if (!user) {
      setMyStores([])
      setBuyerOrders([])
      setStoreOrders({})
    }
  }, [user])

  useEffect(() => {
    localStorage.setItem('sh_cart', JSON.stringify(cart))
  }, [cart])

  const addToCart = (product, storeId) => {
    const sid = storeId ?? product.storeId
    const ownsStore = myStores.some(s => Number(s.id) === Number(sid))
    if (ownsStore) {
      toast('You cannot buy from your own store', 'error')
      return false
    }
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id)
      if (existing) {
        return prev.map(i =>
          i.id === product.id ? { ...i, qty: Math.min(i.qty + 1, product.stock) } : i
        )
      }
      return [...prev, { ...product, qty: 1, storeId: sid }]
    })
    setCartOpen(true)
    return true
  }

  const removeFromCart = id => setCart(prev => prev.filter(i => i.id !== id))
  const updateQty = (id, qty) => {
    if (qty < 1) return removeFromCart(id)
    setCart(prev =>
      prev.map(i => (i.id === id ? { ...i, qty: Math.min(qty, i.stock ?? qty) } : i))
    )
  }
  const clearCart = () => setCart([])

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)

  // --- Orders ---
  const placeOrder = async (shipping, payment) => {
    const cardLast4 = (payment.card || '').replace(/\s/g, '').slice(-4) || '0000'
    const cartSnapshot = [...cart]
    const ownsAny = cartSnapshot.some(item =>
      myStores.some(s => Number(s.id) === Number(item.storeId))
    )
    if (ownsAny) {
      toast('You cannot buy from your own store', 'error')
      throw new Error('You cannot buy from your own store')
    }
    const order = await ordersApi.placeOrder(
      {
        items: cartSnapshot,
        shipping,
        cardLast4,
      },
      { user, stores, myStores }
    )
    const catalog = await refreshStores()
    const mine = await refreshMyStores()
    setBuyerOrders(prev => [order, ...prev])
    clearCart()
    await refreshBuyerOrders(user, catalog, mine)
    return order
  }

  const fetchOrderById = async orderId => {
    const cached = buyerOrders.find(o => String(o.id) === String(orderId))
    if (cached) return cached
    for (const list of Object.values(storeOrders)) {
      const found = list.find(o => String(o.id) === String(orderId))
      if (found) return found
    }
    return ordersApi.getOrder(orderId, { user, stores, myStores })
  }

  // Combined orders for legacy components
  const orders = buyerOrders

  // --- Stores (seller) ---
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
    setStoreOrders(prev => {
      const next = { ...prev }
      delete next[storeId]
      return next
    })
    await refreshStores()
    await refreshMyStores()
  }

  const loadStore = useCallback(async storeId => {
    const store = await storesApi.getStore(storeId)
    setStores(prev => {
      const idx = prev.findIndex(s => s.id === storeId)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = store
        return next
      }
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

  // --- Reviews ---
  const fetchReviews = useCallback(async productId => {
    const list = await reviewsApi.getProductReviews(productId)
    setReviewsCache(prev => ({ ...prev, [productId]: list }))
    return list
  }, [])

  const addReview = async (productId, review) => {
    const created = await reviewsApi.addProductReview(productId, review)
    setReviewsCache(prev => ({
      ...prev,
      [productId]: [created, ...(prev[productId] || [])],
    }))
    await refreshStores()
    return created
  }

  const getReviews = productId => reviewsCache[productId] || []

  // --- Auth ---
  const login = async ({ email, password }) => {
    const profile = await authApi.login({ email, password })
    setUser(profile)
    const catalog = await refreshStores()
    await refreshMyStores()
    setBuyerOrders(
      await ordersApi.getMyOrders({
        user: profile,
        stores: catalog,
        myStores: await storesApi.getMyStores(),
      })
    )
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
    setBuyerOrders([])
    setStoreOrders({})
    clearCart()
  }

  const uploadImage = file => uploadsApi.uploadImage(file)

  const searchProducts = params => productsApi.searchProducts(params)

  const getStoreOrders = storeId => storeOrders[storeId] || []

  const updateProfile = useCallback(async ({ name, currentPassword, newPassword }) => {
    const profile = await authApi.updateProfile({ name, currentPassword, newPassword })
    setUser(profile)
    return profile
  }, [])

  const updateOrderStatus = useCallback(
    async (orderId, status) => {
      const updated = await ordersApi.updateOrderStatus(orderId, status, {
        user,
        stores,
        myStores,
      })
      setBuyerOrders(prev => prev.map(o => (o.id === updated.id ? updated : o)))
      setStoreOrders(prev => {
        const next = { ...prev }
        for (const storeId of Object.keys(next)) {
          next[storeId] = next[storeId].map(o => (o.id === updated.id ? updated : o))
        }
        return next
      })
      return updated
    },
    [user, stores, myStores]
  )

  return (
    <StoreContext.Provider
      value={{
        stores,
        myStores,
        cart,
        user,
        orders,
        buyerOrders,
        setBuyerOrders,
        cartOpen,
        cartTotal,
        cartCount,
        loading,
        authLoading,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        placeOrder,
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
        refreshBuyerOrders,
        refreshStoreOrders,
        fetchOrderById,
        getStoreOrders,
        updateProfile,
        updateOrderStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)
