import React, { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { SearchX, SlidersHorizontal } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'

const sortOptions = [
  { label: 'Relevance', value: 'relevance' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Most Reviewed', value: 'reviews' },
]

export default function Search() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const { stores, searchProducts } = useStore()
  const [sort, setSort] = useState('relevance')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  const storeNameById = Object.fromEntries(stores.map(s => [s.id, s.name]))

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        let products = await searchProducts({
          q,
          category: categoryFilter !== 'All' ? categoryFilter : undefined,
          sort: sort !== 'reviews' ? sort : undefined,
        })
        if (sort === 'reviews') {
          products = [...products].sort((a, b) => (b.review_count || 0) - (a.review_count || 0))
        }
        const enriched = products.map(p => ({
          ...p,
          storeName: storeNameById[p.storeId] || 'Store',
        }))
        if (!cancelled) setResults(enriched)
      } catch {
        if (!cancelled) setResults([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [q, sort, categoryFilter, searchProducts, stores])

  const allCategories = ['All', ...new Set(results.map(p => p.category).filter(Boolean))]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{q ? `Results for "${q}"` : 'All Products'}</h1>
        <p className="text-gray-400 text-sm mt-1">
          {loading ? 'Searching...' : `${results.length} product${results.length !== 1 ? 's' : ''} found`}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {allCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                categoryFilter === cat ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <SlidersHorizontal size={15} className="text-gray-400" />
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading products...</div>
      ) : results.length === 0 ? (
        <div className="text-center py-20">
          <SearchX size={52} className="mx-auto mb-4 text-gray-200" />
          <h2 className="text-xl font-semibold mb-2">No products found</h2>
          <p className="text-gray-400 mb-6">Try a different keyword or browse all stores.</p>
          <Link to="/" className="btn-primary">Browse Stores</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {results.map(p => (
            <div key={p.id}>
              <ProductCard product={p} storeId={p.storeId} />
              <p className="text-xs text-gray-400 mt-1 px-1">
                from <Link to={`/store/${p.storeId}`} className="hover:text-primary transition-colors">{p.storeName}</Link>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
