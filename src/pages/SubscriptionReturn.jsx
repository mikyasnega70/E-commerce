import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { verifySubscription } from '../api/subscriptions.js'

export default function SubscriptionReturn() {
  const [searchParams] = useSearchParams()
  const txRef = searchParams.get('tx_ref')
  const [status, setStatus] = useState('loading') // loading | success | failed
  const [plan, setPlan] = useState('')

  useEffect(() => {
    if (!txRef) { setStatus('failed'); return }
    verifySubscription(txRef)
      .then(sub => { setPlan(sub.plan); setStatus('success') })
      .catch(() => setStatus('failed'))
  }, [txRef])

  if (status === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={40} className="animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-500">Verifying your payment...</p>
        </div>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 p-4 rounded-full">
              <CheckCircle size={48} className="text-green-500" />
            </div>
          </div>
          <h1 className="text-2xl font-bold mb-2">Subscription Activated!</h1>
          <p className="text-gray-500 mb-2">
            Your <span className="font-semibold capitalize text-primary">{plan}</span> plan is now active.
          </p>
          <p className="text-sm text-gray-400 mb-8">You can now create and manage your stores.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/dashboard" className="btn-primary">Go to Dashboard</Link>
            <Link to="/" className="btn-secondary">Back to Home</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-4">
          <div className="bg-red-100 p-4 rounded-full">
            <XCircle size={48} className="text-red-500" />
          </div>
        </div>
        <h1 className="text-2xl font-bold mb-2">Payment Failed</h1>
        <p className="text-gray-500 mb-8">Your payment could not be verified. Please try again or contact support.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/pricing" className="btn-primary">Try Again</Link>
          <Link to="/contact" className="btn-secondary">Contact Support</Link>
        </div>
      </div>
    </div>
  )
}
