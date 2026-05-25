import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Zap, Star, Building2, Loader2 } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'
import { initiateSubscription } from '../api/subscriptions.js'

const plans = [
  {
    key: 'basic',
    name: 'Basic',
    price: 299,
    currency: 'ETB',
    period: '/month',
    description: 'Perfect for getting started',
    icon: <Zap size={22} className="text-primary" />,
    color: 'border-gray-200',
    badge: null,
    features: [
      '1 store',
      'Up to 50 products',
      'Order management',
      'Customer reviews',
      'Public store page',
      'Email support',
    ],
  },
  {
    key: 'pro',
    name: 'Pro',
    price: 699,
    currency: 'ETB',
    period: '/month',
    description: 'For growing businesses',
    icon: <Star size={22} className="text-yellow-500" />,
    color: 'border-primary ring-2 ring-primary',
    badge: 'Most Popular',
    features: [
      '3 stores',
      'Unlimited products',
      'Order management',
      'Customer reviews',
      'Public store pages',
      'Sales analytics',
      'Priority support',
    ],
  },
  {
    key: 'enterprise',
    name: 'Enterprise',
    price: 1499,
    currency: 'ETB',
    period: '/month',
    description: 'For large-scale operations',
    icon: <Building2 size={22} className="text-purple-500" />,
    color: 'border-gray-200',
    badge: null,
    features: [
      'Unlimited stores',
      'Unlimited products',
      'Order management',
      'Customer reviews',
      'Public store pages',
      'Advanced analytics',
      'Custom domain',
      'Dedicated support',
    ],
  },
]

export default function Pricing() {
  const { user } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(null)

  const handleSubscribe = async (planKey) => {
    if (!user) { navigate('/login?redirect=/pricing'); return }
    setLoading(planKey)
    try {
      const { checkout_url } = await initiateSubscription(planKey)
      window.location.href = checkout_url
    } catch (err) {
      toast(err.message || 'Could not initiate payment', 'error')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-secondary text-white py-16 px-4 text-center">
        <h1 className="text-4xl font-bold mb-3">Simple, Transparent Pricing</h1>
        <p className="text-blue-100 text-lg max-w-xl mx-auto">
          Choose the plan that fits your business. All plans include a 30-day subscription.
        </p>
      </div>

      {/* Plans */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {plans.map(plan => (
            <div
              key={plan.key}
              className={`bg-white rounded-2xl border-2 p-7 relative flex flex-col ${plan.color} transition-shadow hover:shadow-lg`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-white text-xs font-semibold px-4 py-1 rounded-full shadow">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center border">
                  {plan.icon}
                </div>
                <div>
                  <h2 className="font-bold text-lg">{plan.name}</h2>
                  <p className="text-gray-400 text-xs">{plan.description}</p>
                </div>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-extrabold text-gray-900">{plan.price.toLocaleString()}</span>
                <span className="text-gray-400 text-sm ml-1">{plan.currency}{plan.period}</span>
              </div>

              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-gray-600">
                    <Check size={15} className="text-green-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan.key)}
                disabled={loading === plan.key}
                className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                  plan.key === 'pro'
                    ? 'bg-primary text-white hover:bg-opacity-90'
                    : 'border-2 border-primary text-primary hover:bg-primary hover:text-white'
                } disabled:opacity-60`}
              >
                {loading === plan.key
                  ? <><Loader2 size={16} className="animate-spin" /> Processing...</>
                  : user ? 'Subscribe Now' : 'Get Started'
                }
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-center mb-6">Common Questions</h2>
          <div className="space-y-4">
            {[
              { q: 'What payment methods are accepted?', a: 'We accept all methods supported by Chapa including bank transfers, mobile money (Telebirr, CBE Birr), and cards.' },
              { q: 'Can I upgrade my plan?', a: 'Yes. Subscribing to a higher plan extends your current subscription and upgrades your limits immediately.' },
              { q: 'What happens when my subscription expires?', a: 'Your stores remain visible to customers but you cannot add new products or create new stores until you renew.' },
              { q: 'Is there a free trial?', a: 'New accounts get a 7-day free trial on the Basic plan automatically.' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl p-5 border border-gray-100">
                <p className="font-medium text-gray-800 mb-1">{item.q}</p>
                <p className="text-sm text-gray-500">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
