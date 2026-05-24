import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Store, Menu, X, LogOut, Search } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'

export default function Navbar() {
  const { cartCount, user, logout, setCartOpen, stores } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const searchRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const handleExplore = () => {
    setMenuOpen(false)
    if (location.pathname === '/') {
      document.getElementById('explore-stores')?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/#explore-stores')
    }
  }

  // Build suggestions from all products
  useEffect(() => {
    if (!searchQuery.trim()) { setSuggestions([]); return }
    const q = searchQuery.toLowerCase()
    const results = stores.flatMap(s =>
      s.products
        .filter(p => p.name.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q))
        .slice(0, 2)
        .map(p => ({ ...p, storeName: s.name, storeId: s.id }))
    ).slice(0, 5)
    setSuggestions(results)
  }, [searchQuery, stores])

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e) => { if (!searchRef.current?.contains(e.target)) setSuggestions([]) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setSuggestions([])
    setSearchOpen(false)
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    setSearchQuery('')
  }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary flex-shrink-0">
            <Store size={24} />
            ShopHub
          </Link>

          {/* Global Search — desktop */}
          <div ref={searchRef} className="hidden md:block relative flex-1 max-w-sm">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </form>
            {/* Suggestions dropdown */}
            {suggestions.length > 0 && (
              <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                {suggestions.map(p => (
                  <Link
                    key={p.id}
                    to={`/store/${p.storeId}/product/${p.id}`}
                    onClick={() => { setSuggestions([]); setSearchQuery('') }}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
                  >
                    <img src={p.image || 'https://placehold.co/36x36?text=P'} alt={p.name} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.storeName} · ${p.price.toFixed(2)}</p>
                    </div>
                  </Link>
                ))}
                <button
                  onClick={handleSearch}
                  className="w-full text-left px-4 py-2.5 text-sm text-primary hover:bg-primary/5 border-t transition-colors"
                >
                  See all results for "{searchQuery}"
                </button>
              </div>
            )}
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-5 flex-shrink-0">
            <button onClick={handleExplore} className="text-gray-600 hover:text-primary transition-colors text-sm">Explore</button>
            <Link to="/dashboard" className="text-gray-600 hover:text-primary transition-colors text-sm">My Store</Link>
            {user && <Link to="/orders" className="text-gray-600 hover:text-primary transition-colors text-sm">My Orders</Link>}
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/account" className="text-sm text-gray-600 hover:text-primary transition-colors">Hi, {user.name}</Link>
                <button onClick={handleLogout} className="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors text-sm">
                  <LogOut size={15} /> Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm">Sign In</Link>
            )}
            <button onClick={() => setCartOpen(true)} className="relative p-2 text-gray-600 hover:text-primary transition-colors">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Mobile right side */}
          <div className="flex md:hidden items-center gap-2">
            <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 text-gray-600">
              <Search size={20} />
            </button>
            <button onClick={() => setCartOpen(true)} className="relative p-2">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile search bar */}
        {searchOpen && (
          <div className="md:hidden pb-3">
            <form onSubmit={handleSearch} className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </form>
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 flex flex-col gap-4">
          <button onClick={handleExplore} className="text-gray-700 text-left">Explore</button>
          <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-gray-700">My Store</Link>
          {user && <Link to="/orders" onClick={() => setMenuOpen(false)} className="text-gray-700">My Orders</Link>}
          {user && <Link to="/account" onClick={() => setMenuOpen(false)} className="text-gray-700">My Account</Link>}
          {user ? (
            <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="text-left text-red-500">Logout</button>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-primary text-center text-sm">Sign In</Link>
          )}
        </div>
      )}
    </nav>
  )
}
