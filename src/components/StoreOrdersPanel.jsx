import React from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Eye } from 'lucide-react'
import OrderStatusBadge from './OrderStatusBadge.jsx'

function getStoreRevenue(order, storeId) {
  return (order.items || [])
    .filter(i => i.storeId === storeId)
    .reduce((sum, i) => sum + i.price * i.qty, 0)
}

export default function StoreOrdersPanel({ orders, storeId, storeName }) {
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
        const revenue = getStoreRevenue(order, storeId)
        const storeItems = (order.items || []).filter(i => i.storeId === storeId)
        return (
          <div key={order.id} className="card p-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm">Order #{order.id}</p>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(order.date).toLocaleDateString()} · {storeItems.length} item{storeItems.length !== 1 ? 's' : ''}
                  {order.buyerName && <> · <span className="font-medium text-gray-600">{order.buyerName}</span></>}
                  {order.buyerPhone && <> · {order.buyerPhone}</>}
                </p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <p className="font-bold text-primary">${revenue.toFixed(2)}</p>
                <Link
                  to={`/dashboard/store/${storeId}/order/${order.id}`}
                  className="flex items-center gap-1.5 text-xs font-medium text-primary border border-primary/30 hover:bg-primary/5 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Eye size={13} /> View
                </Link>
              </div>
            </div>

            {/* Items preview */}
            <div className="mt-3 space-y-2">
              {storeItems.slice(0, 2).map(item => (
                <div key={item.product_id} className="flex items-center gap-3">
                  <img
                    src={item.image || 'https://placehold.co/40x40?text=P'}
                    alt={item.name}
                    className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">Qty: {item.qty} · ${item.price.toFixed(2)} each</p>
                  </div>
                  <p className="text-sm font-semibold">${(item.price * item.qty).toFixed(2)}</p>
                </div>
              ))}
              {storeItems.length > 2 && (
                <p className="text-xs text-gray-400 pl-1">+{storeItems.length - 2} more item{storeItems.length - 2 !== 1 ? 's' : ''}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
