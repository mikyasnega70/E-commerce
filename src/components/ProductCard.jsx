import React from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from './Toast.jsx'

export default function ProductCard({ product, storeId }) {
  const { addToCart } = useStore()
  const toast = useToast()
  const sid = storeId ?? product.storeId
  const reviewCount = product.review_count ?? 0
  const avgRating = reviewCount > 0 ? Math.round(product.avg_rating ?? 0) : 0

  const handleAdd = () => {
    if (product.stock < 1) {
      toast('Out of stock', 'error')
      return
    }
    if (addToCart(product, sid)) {
      toast(`${product.name} added to cart!`)
    }
  }

  return (
    <div className="card group hover:shadow-md transition-shadow duration-200">
      <Link to={`/store/${sid}/product/${product.id}`}>
        <div className="overflow-hidden h-48">
          <img
            src={product.image || 'https://placehold.co/400x400?text=Product'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      </Link>
      <div className="p-4">
        <Link to={`/store/${sid}/product/${product.id}`}>
          <h3 className="font-medium text-gray-800 hover:text-primary transition-colors truncate">{product.name}</h3>
        </Link>
        <div className="flex items-center gap-1 mt-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={12} className={i < avgRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
          ))}
          <span className="text-xs text-gray-400 ml-1">
            {reviewCount > 0 ? `(${reviewCount})` : 'No reviews'}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-primary">${product.price.toFixed(2)}</span>
          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock < 1}
            className="flex items-center gap-1.5 bg-primary text-white text-sm px-3 py-1.5 rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50"
          >
            <ShoppingCart size={14} /> Add
          </button>
        </div>
        {product.stock > 0 && product.stock < 10 && (
          <p className="text-xs text-orange-500 mt-1">Only {product.stock} left</p>
        )}
      </div>
    </div>
  )
}
