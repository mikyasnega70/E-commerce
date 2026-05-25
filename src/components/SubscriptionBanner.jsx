import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Crown, AlertTriangle, CheckCircle, Clock, Loader2 } from 'lucide-react'
import { getMySubscription } from '../api/subscriptions.js'

// Days until expiry (negative = already expired)
function daysUntil(dateStr) {
  if (!dateStr) return null
  const diff = new Date(dateStr) - new Date()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export default function SubscriptionBanner({ onSubLoaded }) {
  const [sub, setSub] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMySubscription()
      .then(s => { setSub(s); onSubLoaded?.(s) })
      .catch(() => { setSub(null); onSubLoaded?.(null) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
        <Loader2 size={13} className="animate-spin" /> Checking subscription...
      </div>
    )
  }

  if (!sub) return null

  const days = daysUntil(sub.expires_at)
  const isActive = sub.status === 'active'
  const isExpiringSoon = isActive && days !== null && days <= 7 && days > 0

  // Expiring soon — renewal reminder
  if (isExpiringSoon) {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border mb-6 bg-orange-50 border-orange-200">
        <div className="flex items-center gap-2 text-sm font-medium text-orange-700">
          <Clock size={16} className="text-orange-500" />
          Your subscription expires in {days} day{days !== 1 ? 's' : ''}. Renew to keep managing your stores.
        </div>
        <Link
          to="/pricing"
          className="flex-shrink-0 text-xs font-semibold bg-orange-500 text-white px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors"
        >
          Renew Now
        </Link>
      </div>
    )
  }

  if (isActive) {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border mb-6 bg-green-50 border-green-200">
        <div className="flex items-center gap-2 text-sm font-medium text-green-700">
          <CheckCircle size={16} className="text-green-500" />
          {sub.plan.charAt(0).toUpperCase() + sub.plan.slice(1)} plan active — expires{' '}
          {new Date(sub.expires_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      </div>
    )
  }

  if (sub.status === 'expired') {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border mb-6 bg-red-50 border-red-200">
        <div className="flex items-center gap-2 text-sm font-medium text-red-700">
          <AlertTriangle size={16} className="text-red-500" />
          Your subscription has expired. You cannot manage stores until you renew.
        </div>
        <Link
          to="/pricing"
          className="flex-shrink-0 text-xs font-semibold bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-opacity-90 transition-colors"
        >
          Renew Now
        </Link>
      </div>
    )
  }

  // inactive
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border mb-6 bg-yellow-50 border-yellow-200">
      <div className="flex items-center gap-2 text-sm font-medium text-yellow-800">
        <Crown size={16} className="text-yellow-500" />
        You need an active subscription to create and manage stores.
      </div>
      <Link
        to="/pricing"
        className="flex-shrink-0 text-xs font-semibold bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-opacity-90 transition-colors"
      >
        Subscribe Now
      </Link>
    </div>
  )
}
