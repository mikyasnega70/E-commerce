import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Package, Search, ArrowLeft, Share2, Copy, Check,
  Star, ShoppingBag, Shield, Truck, RefreshCw, ChevronDown, ShoppingCart
} from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'
import ProductCard from '../components/ProductCard.jsx'
import OrderModal from '../components/OrderModal.jsx'

/* ── Copy / Share button ── */
function ShareButton({ store }) {
  const [copied, setCopied] = useState(false)
  const url = window.location.href

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: store.name, text: store.description, url })
    } else {
      navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/30 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all"
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {copied ? 'Link Copied!' : 'Share Store'}
    </button>
  )
}

/* ── Star display ── */
function Stars({ value, size = 14 }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(value) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
        />
      ))}
    </span>
  )
}

/* ── Skeleton loader ── */
function StoreSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-72 bg-gray-200 w-full" />
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-4">
        <div className="h-4 bg-gray-200 rounded w-1/4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="rounded-xl overflow-hidden">
              <div className="h-44 bg-gray-200" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Store() {
  const { storeId } = useParams()
  const { stores, loadStore, getReviews, user, placeOrder, myStores } = useStore()
  const toast = useToast()
  const [store, setStore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [sort, setSort] = useState('default')
  const [showAllDesc, setShowAllDesc] = useState(false)
  const [showOrderModal, setShowOrderModal] = useState(false)

  useEffect(() => {
    let cancelled = false
    const id = parseInt(storeId, 10)
    const cached = stores.find(s => s.id === id)
    if (cached?.products) { setStore(cached); setLoading(false); return }
    ;(async () => {
      try {
        const data = await loadStore(id)
        if (!cancelled) setStore(data)
      } catch {
        if (!cancelled) setStore(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [storeId, stores, loadStore])

  if (loading) return <StoreSkeleton />

  if (!store) {
    return (
      <div className="text-center py-20">
        <Package size={48} className="mx-auto mb-4 text-gray-200" />
        <p className="text-gray-500 font-medium">Store not found</p>
        <Link to="/" className="text-primary mt-3 inline-block text-sm hover:underline">← Back to Home</Link>
      </div>
    )
  }

  const allReviews = store.products.flatMap(p => getReviews ? getReviews(p.id) : [])
  const avgRating = allReviews.length
    ? allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
    : 0

  const productCategories = ['All', ...new Set(store.products.map(p => p.category).filter(Boolean))]

  let filtered = store.products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = activeCategory === 'All' || p.category === activeCategory
    return matchSearch && matchCat
  })

  if (sort === 'price_asc') filtered = [...filtered].sort((a, b) => a.price - b.price)
  if (sort === 'price_desc') filtered = [...filtered].sort((a, b) => b.price - a.price)
  if (sort === 'name') filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name))

  const longDesc = store.description && store.description.length > 120
  const displayDesc = longDesc && !showAllDesc
    ? store.description.slice(0, 120) + '…'
    : store.description

  return (
    <>
    <div className="bg-white min-h-screen">

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <img
          src={store.banner || `https://placehold.co/1400x500/5C6AC4/ffffff?text=${encodeURIComponent(store.name)}`}
          alt={store.name}
          className="w-full h-full object-cover"
        />
        {/* layered gradient for depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Back */}
        <Link
          to="/"
          className="absolute top-5 left-5 flex items-center gap-1.5 text-white/80 hover:text-white text-sm bg-black/30 hover:bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg transition-all"
        >
          <ArrowLeft size={14} /> All Stores
        </Link>

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 px-6 md:px-12 pb-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              {/* Category pill */}
              <span className="inline-block bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full mb-3 border border-white/20">
                {store.category}
              </span>

              <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight mb-2 drop-shadow-sm">
                {store.name}
              </h1>

              {/* Rating + stats */}
              <div className="flex flex-wrap items-center gap-3 mt-2">
                {avgRating > 0 && (
                  <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                    <Stars value={avgRating} size={13} />
                    <span className="text-white text-xs font-medium">{avgRating.toFixed(1)}</span>
                    <span className="text-white/60 text-xs">({allReviews.length})</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-lg text-white/80 text-xs">
                  <Package size={12} />
                  {store.products.length} products
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <button
                onClick={() => {
                  const isOwner = myStores.some(s => s.id === store.id)
                  if (isOwner) { toast('You cannot order from your own store', 'error'); return }
                  if (!user) { toast('Sign in to place an order', 'error'); return }
                  setShowOrderModal(true)
                }}
                className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all"
              >
                <ShoppingCart size={15} /> Place Order
              </button>
              <ShareButton store={store} />
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          TRUST BADGES
      ══════════════════════════════════════ */}
      <div className="border-b bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 divide-x divide-gray-200">
            {[
              { icon: <Truck size={16} className="text-primary" />, label: 'Free Shipping', sub: 'On all orders' },
              { icon: <Shield size={16} className="text-green-500" />, label: 'Secure Checkout', sub: 'SSL encrypted' },
              { icon: <RefreshCw size={16} className="text-accent" />, label: 'Easy Returns', sub: '30-day policy' },
            ].map((b, i) => (
              <div key={i} className="flex items-center justify-center gap-2.5 py-3 px-4">
                <div className="hidden sm:block">{b.icon}</div>
                <div>
                  <p className="text-xs font-semibold text-gray-700">{b.label}</p>
                  <p className="text-xs text-gray-400 hidden sm:block">{b.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          ABOUT + PRODUCTS
      ══════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* About strip */}
        {store.description && (
          <div className="mb-8 p-5 bg-primary/5 border border-primary/10 rounded-2xl flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <ShoppingBag size={18} className="text-primary" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-0.5">About {store.name}</p>
              <p className="text-sm text-gray-500 leading-relaxed">
                {displayDesc}
                {longDesc && (
                  <button
                    onClick={() => setShowAllDesc(v => !v)}
                    className="ml-1 text-primary hover:underline text-xs font-medium"
                  >
                    {showAllDesc ? 'Show less' : 'Read more'}
                  </button>
                )}
              </p>
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6 items-start sm:items-center justify-between">
          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-gray-50"
            />
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-gray-400">Sort:</span>
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="default">Featured</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>

        {/* Category pills */}
        {productCategories.length > 1 && (
          <div className="flex gap-2 flex-wrap mb-6">
            {productCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat
                    ? 'bg-primary text-white shadow-sm shadow-primary/30'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Results count */}
        <p className="text-xs text-gray-400 mb-4">
          {filtered.length} product{filtered.length !== 1 ? 's' : ''}
          {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
          {search ? ` matching "${search}"` : ''}
        </p>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Package size={48} className="mx-auto mb-3 opacity-20" />
            <p className="font-medium">No products found</p>
            <button onClick={() => { setSearch(''); setActiveCategory('All') }} className="text-primary text-sm mt-2 hover:underline">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(p => (
              <ProductCard key={p.id} product={p} storeId={store.id} />
            ))}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════
          STORE FOOTER
      ══════════════════════════════════════ */}
      <div className="mt-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">{store.name}</h2>
              <p className="text-gray-400 text-sm max-w-md">{store.description}</p>
              {avgRating > 0 && (
                <div className="flex items-center gap-2 mt-3">
                  <Stars value={avgRating} size={14} />
                  <span className="text-gray-400 text-sm">{avgRating.toFixed(1)} average from {allReviews.length} reviews</span>
                </div>
              )}
            </div>
            <div className="flex flex-col items-center md:items-end gap-3">
              <ShareButton store={store} />
              <p className="text-xs text-gray-500">
                Powered by{' '}
                <Link to="/" className="text-primary hover:underline">ShopHub</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    {showOrderModal && store && (
      <OrderModal
        store={store}
        user={user}
        onClose={() => setShowOrderModal(false)}
        onSubmit={async (payload) => {
          try {
            await placeOrder(payload)
            setShowOrderModal(false)
            toast('Order placed successfully!')
          } catch (err) {
            toast(err.message || 'Could not place order', 'error')
          }
        }}
      />
    )}
    </>
  )
}
