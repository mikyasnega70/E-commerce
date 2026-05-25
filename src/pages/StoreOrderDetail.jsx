import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Package, User, MapPin, Phone, Mail, RefreshCw } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'
import OrderStatusBadge from '../components/OrderStatusBadge.jsx'
import OrderStatusSelect from '../components/OrderStatusSelect.jsx'

export default function StoreOrderDetail() {
  const { storeId, orderId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { myStores, getStoreOrders, refreshStoreOrders, updateOrderStatus, user, authLoading } = useStore()

  const sid = parseInt(storeId, 10)
  const oid = parseInt(orderId, 10)

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) { navigate('/login'); return }

    // Try from cache first, then fetch
    const cached = getStoreOrders(sid).find(o => o.id === oid)
    if (cached) {
      setOrder(cached)
      setLoading(false)
      return
    }

    setLoading(true)
    refreshStoreOrders(sid)
      .then(list => {
        const found = list.find(o => o.id === oid)
        setOrder(found || null)
      })
      .catch(() => setOrder(null))
      .finally(() => setLoading(false))
  }, [authLoading, user, sid, oid])

  // Keep order in sync when storeOrders cache updates
  useEffect(() => {
    const fresh = getStoreOrders(sid).find(o => o.id === oid)
    if (fresh) setOrder(fresh)
  }, [getStoreOrders(sid)])

  const store = myStores.find(s => s.id === sid)
  const storeItems = order ? (order.items || []).filter(i => i.storeId === sid) : []
  const storeRevenue = storeItems.reduce((sum, i) => sum + i.price * i.qty, 0)

  const handleStatusUpdate = async (newStatus) => {
    try {
      await updateOrderStatus(oid, newStatus)
      toast('Status updated')
    } catch (err) {
      toast(err.message || 'Could not update status', 'error')
    }
  }

  if (authLoading || loading) {
    return <div className="text-center py-20 text-gray-400">Loading order...</div>
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <Package size={48} className="mx-auto mb-4 text-gray-200" />
        <p className="text-gray-500">Order not found</p>
        <Link to="/dashboard" className="text-primary text-sm mt-3 inline-block hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary mb-6"
      >
        <ArrowLeft size={15} /> Back to Dashboard
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
            {store?.name || `Store #${sid}`}
          </p>
          <h1 className="text-2xl font-bold">Order #{order.id}</h1>
          <p className="text-sm text-gray-400 mt-1">
            {new Date(order.date).toLocaleDateString('en-US', {
              year: 'numeric', month: 'long', day: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} className="text-sm px-3 py-1" />
      </div>

      {/* Status update */}
      <div className="card p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-600">Update fulfillment status</p>
        <OrderStatusSelect status={order.status} onUpdate={handleStatusUpdate} />
      </div>

      {/* Items from this store */}
      <div className="card p-5 mb-4">
        <h2 className="font-semibold mb-4 flex items-center gap-2 text-sm">
          <Package size={16} className="text-primary" /> Items from your store
        </h2>
        <div className="space-y-3">
          {storeItems.map(item => (
            <div key={item.product_id} className="flex items-center gap-3">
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
        <div className="border-t mt-4 pt-3 flex justify-between text-sm font-semibold">
          <span className="text-gray-500">Your store subtotal</span>
          <span className="text-primary">${storeRevenue.toFixed(2)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Customer info */}
        <div className="card p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2 text-sm">
            <User size={16} className="text-primary" /> Customer
          </h2>
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5">
              <User size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Name</p>
                <p className="text-sm font-medium">{order.buyerName || order.shipping.name}</p>
              </div>
            </div>
            {order.buyerEmail && (
              <div className="flex items-start gap-2.5">
                <Mail size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="text-sm">{order.buyerEmail}</p>
                </div>
              </div>
            )}
            {order.buyerPhone && (
              <div className="flex items-start gap-2.5">
                <Phone size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Phone</p>
                  <p className="text-sm">{order.buyerPhone}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Shipping address */}
        <div className="card p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-primary" /> Shipping Address
          </h2>
          <div className="flex items-start gap-2.5">
            <MapPin size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-gray-600 space-y-0.5">
              <p className="font-medium text-gray-800">{order.shipping.name}</p>
              <p>{order.shipping.address}</p>
              <p>{order.shipping.city} {order.shipping.zip}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Order totals */}
      <div className="card p-5 mt-4">
        <h2 className="font-semibold mb-3 text-sm">Order Totals</h2>
        <div className="text-sm space-y-1.5">
          <div className="flex justify-between text-gray-500">
            <span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Tax (8%)</span><span>${order.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-gray-800 pt-2 border-t">
            <span>Total</span>
            <span className="text-primary">${order.total.toFixed(2)}</span>
          </div>
          {storeItems.length < order.items.length && (
            <p className="text-xs text-gray-400 pt-1">
              Your store subtotal: ${storeRevenue.toFixed(2)} (order includes items from other stores)
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
