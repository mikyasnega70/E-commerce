import React, { useState, useEffect } from 'react'
import { ORDER_STATUSES } from '../constants/orderStatus.js'
import OrderStatusBadge from './OrderStatusBadge.jsx'

/**
 * Seller control to update order fulfillment status.
 */
export default function OrderStatusSelect({ status, onUpdate, disabled = false, compact = false }) {
  const [value, setValue] = useState(status)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setValue(status)
  }, [status])

  const handleChange = async e => {
    const next = e.target.value
    if (next === status) return
    setSaving(true)
    try {
      await onUpdate(next)
      setValue(next)
    } catch {
      setValue(status)
    } finally {
      setSaving(false)
    }
  }

  if (compact) {
    return (
      <select
        value={value}
        onChange={handleChange}
        disabled={disabled || saving}
        onClick={e => e.stopPropagation()}
        className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
      >
        {ORDER_STATUSES.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    )
  }

  return (
    <div className="card p-4">
      <p className="text-sm font-medium text-gray-700 mb-2">Fulfillment status</p>
      <div className="flex flex-wrap items-center gap-3">
        <OrderStatusBadge status={value} />
        <select
          value={value}
          onChange={handleChange}
          disabled={disabled || saving}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
        >
          {ORDER_STATUSES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {saving && <span className="text-xs text-gray-400">Saving...</span>}
      </div>
      <p className="text-xs text-gray-400 mt-2">Buyers will see this status on their order.</p>
    </div>
  )
}
