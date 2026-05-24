import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Search, TrendingUp, Shield, Zap, Store } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import StoreCard from '../components/StoreCard.jsx'
import ProductCard from '../components/ProductCard.jsx'

const categories = ['All', 'Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports']

export default function Home() {
  const { stores, loading } = useStore()
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const location = useLocation()

  useEffect(() => {
    if (location.hash === '#explore-stores') {
      setTimeout(() => {
        document.getElementById('explore-stores')?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    }
  }, [location])

  const filteredStores = stores.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase())
    const matchCat = activeCategory === 'All' || s.category === activeCategory
    return matchSearch && matchCat
  })

  const featuredProducts = stores.flatMap(s => s.products.map(p => ({ ...p, storeId: s.id }))).slice(0, 8)

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-secondary text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
            Build Your Dream<br />Online Store
          </h1>
          <p className="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Create, customize, and launch your store in minutes. Reach millions of customers worldwide.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/dashboard" className="bg-white text-primary font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors">
              Start Selling Free
            </Link>
            <button
              onClick={() => document.getElementById('explore-stores')?.scrollIntoView({ behavior: 'smooth' })}
              className="border border-white text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition-colors"
            >
              Explore Stores
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { icon: <Zap size={32} className="text-primary" />, title: 'Launch in Minutes', desc: 'Set up your store quickly with our intuitive tools.' },
              { icon: <Shield size={32} className="text-accent" />, title: 'Secure Payments', desc: 'Built-in payment processing with fraud protection.' },
              { icon: <TrendingUp size={32} className="text-secondary" />, title: 'Grow Your Sales', desc: 'Analytics and marketing tools to scale your business.' },
            ].map((f, i) => (
              <div key={i} className="p-6">
                <div className="flex justify-center mb-3">{f.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stores */}
      <section id="explore-stores" className="py-12 px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold">Explore Stores</h2>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search stores..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 w-64"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 flex-wrap mb-6">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading stores...</div>
        ) : filteredStores.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Store size={48} className="mx-auto mb-3 opacity-30" />
            <p>No stores found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStores.map(store => <StoreCard key={store.id} store={store} />)}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="py-12 px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold mb-6">Featured Products</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {featuredProducts.map(p => (
            <ProductCard key={p.id} product={p} storeId={p.storeId} />
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-dark text-white py-16 px-4 text-center">
        <h2 className="text-3xl font-bold mb-3">Ready to start selling?</h2>
        <p className="text-gray-400 mb-6">Join thousands of merchants already growing with ShopHub.</p>
        <Link to="/dashboard" className="bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-colors">
          Create Your Store
        </Link>
      </section>
    </div>
  )
}
