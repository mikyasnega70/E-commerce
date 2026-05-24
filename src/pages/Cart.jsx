import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Plus, Minus, X, ArrowRight } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'

export default function Cart() {
  const { cart, removeFromCart, updateQty, cartTotal } = useStore()
  const navigate = useNavigate()

  if (cart.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <ShoppingBag size={64} className="mx-auto mb-4 text-gray-200" />
      <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
      <p className="text-gray-400 mb-6">Looks like you haven't added anything yet.</p>
      <Link to="/" className="btn-primary">Start Shopping</Link>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart ({cart.length} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={item.id} className="card p-4 flex gap-4 items-center">
              <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{item.name}</h3>
                <p className="text-primary font-bold mt-0.5">${item.price.toFixed(2)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button onClick={() => updateQty(item.id, item.qty - 1)} className="p-1 rounded border hover:bg-gray-100">
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">{item.qty}</span>
                  <button onClick={() => updateQty(item.id, item.qty + 1)} className="p-1 rounded border hover:bg-gray-100">
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold">${(item.price * item.qty).toFixed(2)}</p>
                <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 mt-2 transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card p-5 h-fit">
          <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm mb-4">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Shipping</span>
              <span className="text-green-500">Free</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Tax (8%)</span>
              <span>${(cartTotal * 0.08).toFixed(2)}</span>
            </div>
          </div>
          <div className="border-t pt-3 flex justify-between font-bold text-lg mb-4">
            <span>Total</span>
            <span>${(cartTotal * 1.08).toFixed(2)}</span>
          </div>
          <button onClick={() => navigate('/checkout')} className="btn-primary w-full flex items-center justify-center gap-2">
            Checkout <ArrowRight size={16} />
          </button>
          <Link to="/" className="block text-center text-sm text-gray-400 hover:text-primary mt-3 transition-colors">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
