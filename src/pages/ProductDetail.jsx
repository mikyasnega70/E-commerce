import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingCart, ArrowLeft, Star, Package, Shield, Truck } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'
import * as productsApi from '../api/products.js'
import * as storesApi from '../api/stores.js'
import * as reviewsApi from '../api/reviews.js'
import { mapReviewFromApi } from '../api/mappers.js'

function StarRating({ value, onChange, size = 20 }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          onClick={() => onChange && onChange(i)}
          onMouseEnter={() => onChange && setHovered(i)}
          onMouseLeave={() => onChange && setHovered(0)}
          className={onChange ? 'cursor-pointer' : 'cursor-default'}
        >
          <Star
            size={size}
            className={i <= (hovered || value) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
          />
        </button>
      ))}
    </div>
  )
}

function ReviewSummary({ reviews }) {
  if (reviews.length === 0) return null
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
  const counts = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }))
  return (
    <div className="flex flex-col sm:flex-row gap-6 p-5 bg-gray-50 rounded-xl mb-6">
      <div className="text-center flex-shrink-0">
        <p className="text-5xl font-bold text-gray-800">{avg.toFixed(1)}</p>
        <StarRating value={Math.round(avg)} size={16} />
        <p className="text-sm text-gray-400 mt-1">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
      </div>
      <div className="flex-1 space-y-1.5">
        {counts.map(({ star, count }) => (
          <div key={star} className="flex items-center gap-2 text-sm">
            <span className="w-3 text-gray-500">{star}</span>
            <Star size={12} className="text-yellow-400 fill-yellow-400 flex-shrink-0" />
            <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-yellow-400 h-2 rounded-full transition-all"
                style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : '0%' }}
              />
            </div>
            <span className="w-4 text-gray-400 text-right">{count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ProductDetail() {
  const { storeId, productId } = useParams()
  const { addToCart, addReview, user } = useStore()
  const toast = useToast()
  const [qty, setQty] = useState(1)
  const [reviewForm, setReviewForm] = useState({ rating: 0, title: '', body: '' })
  const [submitting, setSubmitting] = useState(false)
  const [store, setStore] = useState(null)
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  const pid = parseInt(productId, 10)
  const sid = parseInt(storeId, 10)

  useEffect(() => {
    if (!pid || Number.isNaN(pid)) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function loadProductPage() {
      setLoading(true)
      setLoadError(null)
      try {
        const productData = await productsApi.getProduct(pid)
        const storeData = await storesApi.getStore(productData.storeId || sid)
        const reviewsData = await reviewsApi.getProductReviews(pid)

        if (cancelled) return

        setProduct(productData)
        setStore(storeData)
        setReviews(reviewsData.map(mapReviewFromApi))
      } catch (err) {
        if (!cancelled) {
          setProduct(null)
          setStore(null)
          setReviews([])
          setLoadError(err.message || 'Failed to load product')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadProductPage()
    return () => { cancelled = true }
  }, [pid, sid])

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading product...</div>
  }

  if (!store || !product) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400">{loadError || 'Product not found'}</p>
        <Link to="/" className="text-primary mt-3 inline-block">Back to Home</Link>
      </div>
    )
  }

  const displayStoreId = store.id
  const avgRating = product.review_count > 0
    ? product.avg_rating
    : reviews.length
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0

  const handleAddToCart = () => {
    if (qty > product.stock) {
      toast(`Only ${product.stock} in stock`, 'error')
      return
    }
    let added = false
    for (let i = 0; i < qty; i++) {
      if (addToCart(product, displayStoreId)) {
        added = true
      }
    }
    if (added) {
      toast(`${product.name} added to cart!`)
    }
  }

  const handleSubmitReview = async e => {
    e.preventDefault()
    if (!user) {
      toast('Sign in to leave a review', 'error')
      return
    }
    if (reviewForm.rating === 0) {
      toast('Please select a star rating', 'error')
      return
    }
    setSubmitting(true)
    try {
      const created = await addReview(product.id, {
        rating: reviewForm.rating,
        title: reviewForm.title,
        body: reviewForm.body,
      })
      setReviews(prev => [created, ...prev])
      setReviewForm({ rating: 0, title: '', body: '' })
      toast('Review submitted!')
      const updated = await productsApi.getProduct(product.id)
      setProduct(updated)
    } catch (err) {
      toast(err.message || 'Could not submit review', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const alreadyReviewed = user && reviews.some(r => r.author === user.name)
  const relatedProducts = store.products.filter(p => p.id !== product.id).slice(0, 4)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to={`/store/${displayStoreId}`} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary mb-6 w-fit">
        <ArrowLeft size={14} /> Back to {store.name}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="card overflow-hidden">
          <img src={product.image || 'https://placehold.co/600x600?text=Product'} alt={product.name} className="w-full h-80 md:h-96 object-cover" />
        </div>

        <div>
          <span className="text-sm text-primary bg-primary/10 px-2 py-0.5 rounded-full">{product.category}</span>
          <h1 className="text-3xl font-bold mt-3 mb-2">{product.name}</h1>

          <div className="flex items-center gap-2 mb-4">
            <StarRating value={Math.round(avgRating)} size={16} />
            <span className="text-sm text-gray-400">
              {(product.review_count || reviews.length) > 0
                ? `${Number(avgRating).toFixed(1)} (${product.review_count || reviews.length} review${(product.review_count || reviews.length) !== 1 ? 's' : ''})`
                : 'No reviews yet'}
            </span>
          </div>

          <p className="text-4xl font-bold text-primary mb-4">${product.price.toFixed(2)}</p>

          <p className="text-gray-500 mb-6">
            {product.description || `High-quality product from ${store.name}.`}
          </p>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border rounded-lg overflow-hidden">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 hover:bg-gray-100 transition-colors">−</button>
              <span className="px-4 py-2 font-medium">{qty}</span>
              <button type="button" onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-3 py-2 hover:bg-gray-100 transition-colors">+</button>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock < 1}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium btn-primary disabled:opacity-50"
            >
              <ShoppingCart size={18} /> Add to Cart
            </button>
          </div>

          {product.stock < 1 ? (
            <p className="text-red-500 text-sm mb-4">Out of stock</p>
          ) : product.stock < 10 ? (
            <p className="text-orange-500 text-sm mb-4">Only {product.stock} items left in stock</p>
          ) : null}

          <div className="grid grid-cols-3 gap-3 border-t pt-4">
            {[
              { icon: <Truck size={18} className="text-primary" />, label: 'Free Shipping' },
              { icon: <Shield size={18} className="text-green-500" />, label: 'Secure Payment' },
              { icon: <Package size={18} className="text-accent" />, label: 'Easy Returns' },
            ].map((b, i) => (
              <div key={i} className="text-center">
                <div className="flex justify-center mb-1">{b.icon}</div>
                <p className="text-xs text-gray-500">{b.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Sold by</p>
              <p className="font-medium text-sm">{store.name}</p>
            </div>
            <Link to={`/store/${displayStoreId}`} className="text-primary text-sm hover:underline">Visit Store</Link>
          </div>
        </div>
      </div>

      <div className="mt-14">
        <h2 className="text-xl font-bold mb-6">Customer Reviews</h2>
        <ReviewSummary reviews={reviews} />

        {alreadyReviewed ? (
          <div className="card p-4 text-sm text-gray-500 mb-6">You've already reviewed this product.</div>
        ) : (
          <div className="card p-6 mb-8">
            <h3 className="font-semibold mb-4">Write a Review</h3>
            {!user ? (
              <p className="text-sm text-gray-400 mb-4">
                <Link to={`/login?redirect=/store/${displayStoreId}/product/${product.id}`} className="text-primary hover:underline">Sign in</Link> to leave a review.
              </p>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Rating</label>
                  <StarRating value={reviewForm.rating} onChange={r => setReviewForm({ ...reviewForm, rating: r })} size={24} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Review Title</label>
                  <input
                    value={reviewForm.title}
                    onChange={e => setReviewForm({ ...reviewForm, title: e.target.value })}
                    placeholder="Summarize your experience"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Review</label>
                  <textarea
                    required
                    rows={4}
                    value={reviewForm.body}
                    onChange={e => setReviewForm({ ...reviewForm, body: e.target.value })}
                    placeholder="Share your thoughts about this product..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        )}

        {reviews.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <Star size={36} className="mx-auto mb-2 opacity-20" />
            <p>No reviews yet. Be the first to review this product.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(r => (
              <div key={r.id} className="card p-5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StarRating value={r.rating} size={14} />
                      {r.title && <span className="font-medium text-sm">{r.title}</span>}
                    </div>
                    <p className="text-xs text-gray-400">
                      by {r.author} · {new Date(r.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{r.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold mb-4">More from {store.name}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedProducts.map(p => (
              <Link key={p.id} to={`/store/${displayStoreId}/product/${p.id}`} className="card group hover:shadow-md transition-shadow">
                <img src={p.image || 'https://placehold.co/400x400?text=P'} alt={p.name} className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="p-3">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <p className="text-primary font-bold">${p.price.toFixed(2)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
