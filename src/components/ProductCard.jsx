import React from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'

export default function ProductCard({ product, storeId }) {
  const sid = storeId ?? product.storeId
  const reviewCount = product.review_count ?? 0
  const avgRating = reviewCount > 0 ? Math.round(product.avg_rating ?? 0) : 0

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
          {product.stock < 1 ? (
            <span className="text-xs text-red-400 font-medium">Out of stock</span>
          ) : product.stock < 10 ? (
            <span className="text-xs text-orange-500">Only {product.stock} left</span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
