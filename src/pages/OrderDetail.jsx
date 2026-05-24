import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'
import OrderDetailView from '../components/OrderDetailView.jsx'
import { canViewOrder } from '../utils/orders.js'

export default function OrderDetail() {
  const { orderId } = useParams()
  const { user, myStores, fetchOrderById, updateOrderStatus, authLoading } = useStore()
  const toast = useToast()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user || authLoading) return
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchOrderById(orderId)
        if (!cancelled) setOrder(data)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [orderId, user, authLoading, fetchOrderById])

  if (authLoading || loading) {
    return <div className="text-center py-20 text-gray-400">Loading order...</div>
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShoppingBag size={48} className="mx-auto mb-4 text-primary opacity-60" />
        <h2 className="text-2xl font-bold mb-2">Order Details</h2>
        <p className="text-gray-500 mb-6">Sign in to view this order</p>
        <Link to={`/login?redirect=/orders/${orderId}`} className="btn-primary">Sign In</Link>
      </div>
    )
  }

  const myStoreIds = myStores.map(s => s.id)
  const sellerStoreId = order?.items?.find(i => myStoreIds.includes(i.storeId))?.storeId ?? null
  const allowed = order && canViewOrder(order, user, myStoreIds)

  if (error || !order || !allowed) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-2">Order not found</h2>
        <p className="text-gray-500 mb-6">{error || 'This order does not exist or you do not have access.'}</p>
        <Link to="/orders" className="btn-primary">My Orders</Link>
      </div>
    )
  }

  const isBuyer = order.buyerId === user.id || order.buyerEmail === user.email
  const viewAsStoreId = !isBuyer ? sellerStoreId : null
  const canUpdateStatus = !isBuyer && sellerStoreId != null

  const handleStatusUpdate = async nextStatus => {
    try {
      const updated = await updateOrderStatus(order.id, nextStatus)
      setOrder(updated)
      toast('Order status updated')
    } catch (err) {
      toast(err.message || 'Could not update status', 'error')
      throw err
    }
  }

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return
    try {
      const updated = await updateOrderStatus(order.id, 'Cancelled')
      setOrder(updated)
      toast('Order cancelled successfully')
    } catch (err) {
      toast(err.message || 'Could not cancel order', 'error')
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <OrderDetailView
        order={order}
        storeId={viewAsStoreId}
        backTo={isBuyer ? '/orders' : '/dashboard'}
        backLabel={isBuyer ? 'Back to My Orders' : 'Back to Dashboard'}
        canUpdateStatus={canUpdateStatus}
        onStatusUpdate={handleStatusUpdate}
        isBuyer={isBuyer}
        onCancelOrder={handleCancelOrder}
      />
    </div>
  )
}
