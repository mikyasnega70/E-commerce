import React from 'react'
import { Link } from 'react-router-dom'
import { Package, ArrowRight } from 'lucide-react'

export default function StoreCard({ store }) {
  return (
    <div className="card group hover:shadow-md transition-shadow duration-200">
      <div className="h-32 overflow-hidden relative">
        <img
          src={store.banner}
          alt={store.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <span className="absolute bottom-2 left-3 text-white text-xs bg-black/40 px-2 py-0.5 rounded-full">
          {store.category}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 text-lg">{store.name}</h3>
        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{store.description}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="flex items-center gap-1 text-sm text-gray-400">
            <Package size={14} /> {store.products.length} products
          </span>
          <Link
            to={`/store/${store.id}`}
            className="flex items-center gap-1 text-primary text-sm font-medium hover:gap-2 transition-all"
          >
            Visit Store <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  )
}
