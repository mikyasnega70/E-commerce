import { statusColors } from '../constants/orderStatus.js'

export default function OrderStatusBadge({ status, className = '' }) {
  return (
    <span
      className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[status] || 'bg-gray-100 text-gray-600'} ${className}`}
    >
      {status}
    </span>
  )
}
