import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Package, Search, ArrowLeft } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'

export default function Store() {
  const { storeId } = useParams()
  const { stores, loadStore } = useStore()
  const [store, setStore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    let cancelled = false
    const id = parseInt(storeId, 10)
    const cached = stores.find(s => s.id === id)
    if (cached?.products) {
      setStore(cached)
      setLoading(false)
      return
    }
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

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading store...</div>
  }

  if (!store) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400">Store not found</p>
        <Link to="/" className="text-primary mt-3 inline-block">Back to Home</Link>
      </div>
    )
  }

  const productCategories = ['All', ...new Set(store.products.map(p => p.category).filter(Boolean))]

  const filtered = store.products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = activeCategory === 'All' || p.category === activeCategory
    return matchSearch && matchCat
  })

  return (
    <div>
      <div className="relative h-48 md:h-64 overflow-hidden">
        <img src={store.banner || 'https://placehold.co/1200x400?text=Store'} alt={store.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <Link to="/" className="flex items-center gap-1 text-sm text-white/70 hover:text-white mb-2 w-fit">
            <ArrowLeft size={14} /> All Stores
          </Link>
          <h1 className="text-3xl font-bold">{store.name}</h1>
          <p className="text-white/80 mt-1">{store.description}</p>
          <div className="flex items-center gap-4 mt-2 text-sm text-white/70">
            <span className="bg-white/20 px-2 py-0.5 rounded-full">{store.category}</span>
            <span className="flex items-center gap-1"><Package size={14} /> {store.products.length} products</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {productCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === cat ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Package size={48} className="mx-auto mb-3 opacity-30" />
            <p>No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(p => (
              <ProductCard key={p.id} product={p} storeId={store.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
