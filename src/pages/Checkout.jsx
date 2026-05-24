import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CheckCircle, CreditCard, Truck, Lock } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'

const steps = ['Shipping', 'Payment', 'Review']

export default function Checkout() {
  const { cart, cartTotal, placeOrder, user, authLoading } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [placedOrder, setPlacedOrder] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [shipping, setShipping] = useState({
    name: user?.name || '',
    email: user?.email || '',
    address: '',
    city: '',
    zip: '',
    country: 'US',
  })
  const [payment, setPayment] = useState({ card: '', expiry: '', cvv: '', name: '' })

  useEffect(() => {
    if (!authLoading && !user && !placedOrder) {
      navigate('/login?redirect=/checkout', { replace: true })
    }
  }, [user, authLoading, placedOrder, navigate])

  useEffect(() => {
    if (user) {
      setShipping(s => ({ ...s, name: s.name || user.name, email: user.email }))
    }
  }, [user])

  if (authLoading) {
    return <div className="text-center py-20 text-gray-400">Loading...</div>
  }

  if (cart.length === 0 && !placedOrder) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400">No items to checkout</p>
        <Link to="/" className="text-primary mt-3 inline-block">Go Shopping</Link>
      </div>
    )
  }

  if (placedOrder) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="flex justify-center mb-4">
          <div className="bg-green-100 p-4 rounded-full">
            <CheckCircle size={48} className="text-green-500" />
          </div>
        </div>
        <h1 className="text-2xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-gray-500 mb-2">Thank you for your purchase. Your order has been placed successfully.</p>
        <p className="text-sm text-gray-400 mb-6">Order #{placedOrder.id}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/orders" className="btn-primary">View My Orders</Link>
          <Link to="/" className="btn-secondary">Continue Shopping</Link>
        </div>
      </div>
    )
  }

  const handlePlaceOrder = async () => {
    setSubmitting(true)
    try {
      const order = await placeOrder(shipping, payment)
      setPlacedOrder(order)
    } catch (err) {
      toast(err.message || 'Could not place order', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const tax = cartTotal * 0.08
  const total = cartTotal + tax

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>

      <div className="flex items-center mb-8">
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 text-sm font-medium ${i <= step ? 'text-primary' : 'text-gray-400'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i < step ? 'bg-primary text-white' : i === step ? 'border-2 border-primary text-primary' : 'border-2 border-gray-200 text-gray-400'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className="hidden sm:inline">{s}</span>
            </div>
            {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-3 ${i < step ? 'bg-primary' : 'bg-gray-200'}`} />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {step === 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><Truck size={18} /> Shipping Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Full Name', key: 'name', placeholder: 'John Doe', type: 'text' },
                  { label: 'Email', key: 'email', placeholder: 'you@example.com', type: 'email' },
                  { label: 'Address', key: 'address', placeholder: '123 Main St', type: 'text', full: true },
                  { label: 'City', key: 'city', placeholder: 'New York', type: 'text' },
                  { label: 'ZIP Code', key: 'zip', placeholder: '10001', type: 'text' },
                ].map(f => (
                  <div key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
                    <label className="block text-sm font-medium mb-1">{f.label}</label>
                    <input
                      type={f.type}
                      required
                      value={shipping[f.key]}
                      onChange={e => setShipping({ ...shipping, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setStep(1)} className="btn-primary mt-6">Continue to Payment</button>
            </div>
          )}

          {step === 1 && (
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><CreditCard size={18} /> Payment Details</h2>
              <p className="text-xs text-gray-400 mb-4">Demo checkout — only the last 4 digits are saved.</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Cardholder Name</label>
                  <input value={payment.name} onChange={e => setPayment({ ...payment, name: e.target.value })}
                    placeholder="Name on card"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Card Number</label>
                  <input value={payment.card} onChange={e => setPayment({ ...payment, card: e.target.value })}
                    placeholder="1234 5678 9012 3456" maxLength={19}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Expiry</label>
                    <input value={payment.expiry} onChange={e => setPayment({ ...payment, expiry: e.target.value })}
                      placeholder="MM/YY"
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">CVV</label>
                    <input value={payment.cvv} onChange={e => setPayment({ ...payment, cvv: e.target.value })}
                      placeholder="123" maxLength={4}
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
                  <Lock size={12} /> Card details are not stored — only last 4 digits on the order
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setStep(0)} className="btn-secondary">Back</button>
                <button type="button" onClick={() => setStep(2)} className="btn-primary">Review Order</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Review Your Order</h2>
              <div className="space-y-3 mb-4">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                    </div>
                    <p className="font-medium">${(item.price * item.qty).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t pt-3 text-sm text-gray-500 space-y-1">
                <p>Shipping to: {shipping.address}, {shipping.city} {shipping.zip}</p>
                <p>Card ending in: ****{payment.card.slice(-4) || '0000'}</p>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary">Back</button>
                <button type="button" onClick={handlePlaceOrder} disabled={submitting} className="btn-primary flex-1 disabled:opacity-60">
                  {submitting ? 'Placing order...' : `Place Order — $${total.toFixed(2)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="card p-5 h-fit">
          <h2 className="font-semibold mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm mb-4">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between text-gray-500">
                <span className="truncate mr-2">{item.name} ×{item.qty}</span>
                <span>${(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-1 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span><span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Shipping</span><span className="text-green-500">Free</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Tax (est.)</span><span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t">
              <span>Total (est.)</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
