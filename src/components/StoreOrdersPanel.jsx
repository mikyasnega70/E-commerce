import React from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, ChevronRight } from 'lucide-react'
import { getStoreOrderRevenue } from '../utils/orders.js'
import OrderStatusBadge from './OrderStatusBadge.jsx'
import OrderStatusSelect from './OrderStatusSelect.jsx'

/** Seller inbox — maps to GET /api/orders/store/{store_id} */
export default function StoreOrdersPanel({ orders, storeId, storeName, onStatusUpdate }) {
  if (orders.length === 0) {
    return (
      <div className="card p-8 text-center text-gray-400">
        <ShoppingBag size={36} className="mx-auto mb-2 opacity-30" />
        <p>No orders yet for {storeName}.</p>
        <p className="text-xs mt-1">Orders appear when customers buy your products.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {orders.map(order => {
        const revenue = getStoreOrderRevenue(order, storeId)
        const itemCount = order.items.filter(i => i.storeId === storeId).length
        return (
          <div key={order.id} className="card p-4">
            <div className="flex items-start gap-4">
              <Link
                to={`/orders/${order.id}`}
                className="flex-1 min-w-0 flex items-center gap-4 hover:opacity-80 transition-opacity"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm">Order #{order.id}</p>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(order.date).toLocaleDateString()} · {itemCount} item{itemCount !== 1 ? 's' : ''} · {order.shipping.name}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-primary">${revenue.toFixed(2)}</p>
                  <p className="text-xs text-gray-400">your items</p>
                </div>
                <ChevronRight size={18} className="text-gray-300 flex-shrink-0" />
              </Link>
            </div>
            <div className="mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-gray-500">Update status</span>
              <OrderStatusSelect
                compact
                status={order.status}
                onUpdate={next => onStatusUpdate(order.id, next)}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
