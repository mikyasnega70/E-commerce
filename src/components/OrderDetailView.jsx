import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Package } from 'lucide-react'
import OrderStatusBadge from './OrderStatusBadge.jsx'
import OrderStatusSelect from './OrderStatusSelect.jsx'

function getStoreLineItems(order, storeId) {
  return (order.items || []).filter(item => item.storeId === storeId)
}

function getStoreOrderRevenue(order, storeId) {
  return getStoreLineItems(order, storeId).reduce((sum, i) => sum + i.price * i.qty, 0)
}

export default function OrderDetailView({
  order,
  storeId = null,
  backTo,
  backLabel = 'Back',
  canUpdateStatus = false,
  onStatusUpdate,
  isBuyer = false,
  onCancelOrder = null,
}) {
  const items = storeId ? getStoreLineItems(order, storeId) : order.items
  const itemsSubtotal = storeId ? getStoreOrderRevenue(order, storeId) : order.subtotal

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-gray-400">Order</p>
          <h1 className="text-2xl font-bold">#{order.id}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(order.date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!canUpdateStatus && <OrderStatusBadge status={order.status} className="text-sm px-3 py-1" />}
          {isBuyer && order.status === 'Processing' && onCancelOrder && (
            <button
              onClick={onCancelOrder}
              className="bg-red-100 hover:bg-red-200 text-red-700 text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {canUpdateStatus && onStatusUpdate && (
        <OrderStatusSelect status={order.status} onUpdate={onStatusUpdate} />
      )}

      {storeId && items.length < order.items.length && (
        <p className="text-sm text-gray-500 bg-primary/5 border border-primary/10 rounded-lg px-4 py-2">
          Showing items from your store only ({items.length} of {order.items.length} line items in this order).
        </p>
      )}

      <div className="card p-5">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Package size={18} /> Items
        </h2>
        <div className="space-y-3">
          {items.map(item => (
            <div key={`${item.product_id}-${item.qty}`} className="flex items-center gap-3">
              <img
                src={item.image || 'https://placehold.co/48x48?text=P'}
                alt={item.name}
                className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <p className="text-xs text-gray-400">Qty: {item.qty} · ${item.price.toFixed(2)} each</p>
              </div>
              <p className="text-sm font-semibold">${(item.price * item.qty).toFixed(2)}</p>
            </div>
          ))}
        </div>
        {storeId && (
          <div className="border-t mt-4 pt-3 flex justify-between text-sm font-semibold">
            <span>Your store subtotal</span>
            <span className="text-primary">${itemsSubtotal.toFixed(2)}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="font-semibold mb-3">Shipping</h2>
          <div className="text-sm text-gray-600 space-y-0.5">
            <p className="font-medium text-gray-800">{order.shipping.name}</p>
            {order.shipping.email && <p>{order.shipping.email}</p>}
            <p>{order.shipping.address}</p>
            <p>{order.shipping.city} {order.shipping.zip}</p>
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold mb-3">Payment & totals</h2>
          <p className="text-sm text-gray-600 mb-3">Card ending in ****{order.cardLast4}</p>
          {!storeId && (
            <div className="text-sm space-y-1">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Tax</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-800 pt-2 border-t">
                <span>Total</span>
                <span className="text-primary">${order.total.toFixed(2)}</span>
              </div>
            </div>
          )}
          {storeId && (
            <p className="text-xs text-gray-400">
              Order total for buyer: ${order.total.toFixed(2)} (includes items from other stores).
            </p>
          )}
        </div>
      </div>

      {backTo && (
        <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          <ArrowLeft size={16} /> {backLabel}
        </Link>
      )}
    </div>
  )
}
