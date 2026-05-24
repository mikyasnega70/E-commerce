import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { User, Mail, Calendar, Store, ShoppingBag, Pencil, Lock } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'

export default function Account() {
  const { user, myStores, buyerOrders, authLoading, updateProfile } = useStore()
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', currentPassword: '', newPassword: '', confirmPassword: '' })

  useEffect(() => {
    if (user) {
      setForm(f => ({ ...f, name: user.name, currentPassword: '', newPassword: '', confirmPassword: '' }))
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/dashboard" className="card p-5 hover:shadow-md transition-shadow group">
          <Store size={22} className="text-primary mb-2" />
          <p className="font-semibold group-hover:text-primary transition-colors">Seller Dashboard</p>
          <p className="text-sm text-gray-400 mt-0.5">{myStores.length} store{myStores.length !== 1 ? 's' : ''}</p>
        </Link>
        <Link to="/orders" className="card p-5 hover:shadow-md transition-shadow group">
          <ShoppingBag size={22} className="text-primary mb-2" />
          <p className="font-semibold group-hover:text-primary transition-colors">My Orders</p>
          <p className="text-sm text-gray-400 mt-0.5">{buyerOrders.length} purchase{buyerOrders.length !== 1 ? 's' : ''}</p>
        </Link>
      </div>
    </div>
  )
}
