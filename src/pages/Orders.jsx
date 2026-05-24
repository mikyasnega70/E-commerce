import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, ChevronDown, ChevronUp, ShoppingBag, ExternalLink, XCircle } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { getOrdersForBuyer } from '../utils/orders.js'
import OrderStatusBadge from '../components/OrderStatusBadge.jsx'
import { useToast } from '../components/Toast.jsx'

export default function Orders() {
  const { user, buyerOrders, setBuyerOrders, authLoading, refreshBuyerOrders, updateOrderStatus } = useStore()
  const toast = useToast()
  const [expanded, setExpanded] = useState(null)
  const [cancelling, setCancelling] = useState(null)

  useEffect(() => {
    if (user) refreshBuyerOrders()
  }, [user, refreshBuyerOrders])

  const handleCancel = async (e, orderId) => {
    e.stopPropagation()
    setCancelling(orderId)
    try {
      await updateOrderStatus(orderId, 'Cancelled')
      setBuyerOrders(prev => prev.filter(o => String(o.id) !== String(orderId)))
      if (expanded === orderId) setExpanded(null)
      toast('Order cancelled successfully.', 'info')
    } catch {
      toast('Could not cancel order. Please try again.', 'error')
    } finally {
      setCancelling(null)
    }
  }

  if (authLoading) {
    return <div className="text-center py-20 text-gray-400">Loading orders...</div>
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShoppingBag size={48} className="mx-auto mb-4 text-primary opacity-60" />
        <h2 className="text-2xl font-bold mb-2">Your Orders</h2>
        <p className="text-gray-500 mb-6">Sign in to view your order history</p>
        <Link to="/login?redirect=/orders" className="btn-primary">Sign In</Link>
      </div>
    )
  }

  const myOrders = getOrdersForBuyer(buyerOrders, user)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {myOrders.length === 0 ? (
        <div className="card p-16 text-center">
          <Package size={48} className="mx-auto mb-4 text-gray-200" />
          <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
          <p className="text-gray-400 mb-4">When you place an order, it will appear here.</p>
          <Link to="/" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map(order => (
            <div key={order.id} className="card overflow-hidden">
              <button
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex items-center gap-4 flex-wrap">
                  <div>
                    <p className="font-semibold text-sm">Order #{order.id}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(order.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex items-center gap-3">
                  <p className="font-bold text-primary">${order.total.toFixed(2)}</p>
                  <Link
                    to={`/orders/${order.id}`}
                    onClick={e => e.stopPropagation()}
                    className="text-xs text-primary hover:underline flex items-center gap-0.5"
                  >
                    Details <ExternalLink size={12} />
                  </Link>
                  {order.status === 'Processing' && (
                    <button
                      onClick={e => handleCancel(e, order.id)}
                      disabled={cancelling === order.id}
                      className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors"
                    >
                      <XCircle size={14} />
                      {cancelling === order.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                  {expanded === order.id
                    ? <ChevronUp size={16} className="text-gray-400" />
                    : <ChevronDown size={16} className="text-gray-400" />}
                </div>
              </button>

              {expanded === order.id && (
                <div className="border-t px-5 pb-5 pt-4">
                  <div className="space-y-3 mb-4">
                    {order.items.map(item => (
                      <div key={`${item.id}-${item.qty}`} className="flex items-center gap-3">
                        <img
                          src={item.image || 'https://placehold.co/48x48?text=P'}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                        </div>
                        <p className="text-sm font-semibold">${(item.price * item.qty).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-500">
                    <div>
                      <p className="font-medium text-gray-700 mb-1">Shipping to</p>
                      <p>{order.shipping?.name}</p>
                      <p>{order.shipping?.address}, {order.shipping?.city} {order.shipping?.zip}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 mb-1">Payment</p>
                      <p>Card ending in ****{order.cardLast4}</p>
                      <div className="mt-2 space-y-0.5">
                        <div className="flex justify-between"><span>Subtotal</span><span>${order.subtotal?.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>Tax</span><span>${order.tax?.toFixed(2)}</span></div>
                        <div className="flex justify-between font-semibold text-gray-800"><span>Total</span><span>${order.total?.toFixed(2)}</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
