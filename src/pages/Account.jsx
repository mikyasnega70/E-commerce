import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { User, Mail, Calendar, Store, Pencil, Lock, ShoppingBag, Package, ChevronDown, ChevronUp } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'
import OrderStatusBadge from '../components/OrderStatusBadge.jsx'

export default function Account() {
  const { user, myStores, authLoading, updateProfile, myOrders, refreshMyOrders, cancelMyOrder } = useStore()
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', currentPassword: '', newPassword: '', confirmPassword: '' })
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)
  const [confirmCancelId, setConfirmCancelId] = useState(null)

  useEffect(() => {
    if (user) {
      setForm(f => ({ ...f, name: user.name, currentPassword: '', newPassword: '', confirmPassword: '' }))
      setOrdersLoading(true)
      refreshMyOrders().finally(() => setOrdersLoading(false))
    }
  }, [user])

  if (authLoading) {
    return <div className="text-center py-20 text-gray-400">Loading...</div>
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <User size={48} className="mx-auto mb-4 text-primary opacity-60" />
        <h2 className="text-2xl font-bold mb-2">Your Account</h2>
        <p className="text-gray-500 mb-6">Sign in to view your profile</p>
        <Link to="/login?redirect=/account" className="btn-primary">Sign In</Link>
      </div>
    )
  }

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    : null

  const handleSubmit = async e => {
    e.preventDefault()
    const changingPassword = form.currentPassword || form.newPassword || form.confirmPassword
    if (changingPassword) {
      if (!form.currentPassword || !form.newPassword) {
        toast('Enter current and new password', 'error')
        return
      }
      if (form.newPassword !== form.confirmPassword) {
        toast('New passwords do not match', 'error')
        return
      }
      if (form.newPassword.length < 6) {
        toast('Password must be at least 6 characters', 'error')
        return
      }
    }
    if (form.name.trim() === user.name && !changingPassword) {
      setEditing(false)
      return
    }
    setSaving(true)
    try {
      await updateProfile({
        name: form.name.trim() !== user.name ? form.name.trim() : undefined,
        currentPassword: changingPassword ? form.currentPassword : undefined,
        newPassword: changingPassword ? form.newPassword : undefined,
      })
      toast('Profile updated')
      setEditing(false)
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }))
    } catch (err) {
      toast(err.message || 'Could not update profile', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Account</h1>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <Pencil size={16} /> Edit profile
          </button>
        )}
      </div>

      {!editing ? (
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User size={32} className="text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{user.name}</h2>
              <p className="text-gray-500 text-sm">ShopHub member</p>
            </div>
          </div>

          <dl className="space-y-4">
            <div className="flex items-start gap-3">
              <Mail size={18} className="text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <dt className="text-xs font-medium text-gray-400 uppercase tracking-wide">Email</dt>
                <dd className="text-sm font-medium">{user.email}</dd>
                <p className="text-xs text-gray-400 mt-0.5">Email cannot be changed</p>
              </div>
            </div>
            {memberSince && (
              <div className="flex items-start gap-3">
                <Calendar size={18} className="text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <dt className="text-xs font-medium text-gray-400 uppercase tracking-wide">Member since</dt>
                  <dd className="text-sm font-medium">{memberSince}</dd>
                </div>
              </div>
            )}
          </dl>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card p-6 mb-6 space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1">Display name</label>
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
            <input
              disabled
              value={user.email}
              className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500"
            />
          </div>

          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
              <Lock size={16} /> Change password
            </h3>
            <p className="text-xs text-gray-400 mb-3">Leave blank to keep your current password.</p>
            <div className="space-y-3">
              <input
                type="password"
                placeholder="Current password"
                value={form.currentPassword}
                onChange={e => setForm({ ...form, currentPassword: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <input
                type="password"
                placeholder="New password"
                value={form.newPassword}
                onChange={e => setForm({ ...form, newPassword: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setEditing(false)
                setForm(f => ({
                  ...f,
                  name: user.name,
                  currentPassword: '',
                  newPassword: '',
                  confirmPassword: '',
                }))
              }}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4">
        <Link to="/dashboard" className="card p-5 hover:shadow-md transition-shadow group">
          <Store size={22} className="text-primary mb-2" />
          <p className="font-semibold group-hover:text-primary transition-colors">Seller Dashboard</p>
          <p className="text-sm text-gray-400 mt-0.5">{myStores.length} store{myStores.length !== 1 ? 's' : ''}</p>
        </Link>
      </div>

      {/* My Orders */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-4">
          <ShoppingBag size={20} className="text-primary" />
          <h2 className="text-lg font-bold">My Orders</h2>
          {myOrders.length > 0 && (
            <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full">
              {myOrders.length}
            </span>
          )}
        </div>

        {ordersLoading ? (
          <div className="text-center py-8 text-gray-400 text-sm">Loading orders...</div>
        ) : myOrders.length === 0 ? (
          <div className="card p-8 text-center text-gray-400">
            <Package size={36} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">No orders yet. Visit a store to place your first order.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {myOrders.map(order => (
              <div key={order.id} className="card p-4">
                <div
                  className="flex items-start justify-between gap-3 cursor-pointer"
                  onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">Order #{order.id}</p>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(order.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      {' · '}{order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <p className="font-bold text-primary">${order.total.toFixed(2)}</p>
                    {expandedOrder === order.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </div>

                {expandedOrder === order.id && (
                  <div className="mt-4 space-y-3 border-t pt-4">
                    {/* Items */}
                    <div className="space-y-2">
                      {order.items.map(item => (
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
                    </div>

                    {/* Shipping */}
                    <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
                      <p className="font-medium text-gray-700 mb-0.5">Shipping to</p>
                      <p>{order.shipping.name}</p>
                      <p>{order.shipping.address}, {order.shipping.city} {order.shipping.zip}</p>
                    </div>

                    {/* Totals */}
                    <div className="text-xs text-gray-500 space-y-0.5">
                      <div className="flex justify-between"><span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span></div>
                      <div className="flex justify-between"><span>Tax</span><span>${order.tax.toFixed(2)}</span></div>
                      <div className="flex justify-between font-bold text-gray-800 text-sm pt-1 border-t">
                        <span>Total</span><span className="text-primary">${order.total.toFixed(2)}</span>
                      </div>
                    </div>

                    {order.status === 'Processing' && (
                      confirmCancelId === order.id ? (
                        <div className="flex items-center gap-2 pt-1">
                          <p className="text-xs text-gray-500 flex-1">Cancel this order?</p>
                          <button
                            disabled={cancellingId === order.id}
                            onClick={async () => {
                              setCancellingId(order.id)
                              try {
                                await cancelMyOrder(order.id)
                                setExpandedOrder(null)
                                setConfirmCancelId(null)
                                toast('Order cancelled and removed')
                              } catch (err) {
                                toast(err.message || 'Could not cancel order', 'error')
                              } finally {
                                setCancellingId(null)
                              }
                            }}
                            className="text-xs font-semibold text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg disabled:opacity-60 transition-colors"
                          >
                            {cancellingId === order.id ? 'Cancelling...' : 'Yes, cancel'}
                          </button>
                          <button
                            onClick={() => setConfirmCancelId(null)}
                            className="text-xs font-medium text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200 transition-colors"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmCancelId(order.id)}
                          className="text-sm text-red-500 hover:text-red-600 font-medium pt-1"
                        >
                          Cancel Order
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
