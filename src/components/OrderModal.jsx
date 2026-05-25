import React, { useState } from 'react'
import { X, ShoppingCart, Plus, Minus, Trash2, Package } from 'lucide-react'

const emptyShipping = {
  name: '',
  address: '',
  city: '',
  zip: '',
}

export default function OrderModal({ store, user, onClose, onSubmit }) {
  const [cart, setCart] = useState([]) // [{product, qty}]
  const [step, setStep] = useState('cart') // 'cart' | 'checkout'
  const [shipping, setShipping] = useState({
    ...emptyShipping,
    name: user?.name || '',
    phone: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(c => c.product.id === product.id)
      if (existing) {
        return prev.map(c =>
          c.product.id === product.id
            ? { ...c, qty: Math.min(c.qty + 1, product.stock) }
            : c
        )
      }
      return [...prev, { product, qty: 1 }]
    })
  }

  const updateQty = (productId, delta) => {
    setCart(prev =>
      prev
        .map(c => c.product.id === productId ? { ...c, qty: c.qty + delta } : c)
        .filter(c => c.qty > 0)
    )
  }

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(c => c.product.id !== productId))
  }

  const subtotal = cart.reduce((sum, c) => sum + c.product.price * c.qty, 0)
  const tax = subtotal * 0.08
  const total = subtotal + tax

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (cart.length === 0) return
    setSubmitting(true)
    try {
      await onSubmit({
        items: cart.map(c => ({ product_id: c.product.id, qty: c.qty })),
        shipping_name: shipping.name,
        shipping_address: shipping.address,
        shipping_city: shipping.city,
        shipping_zip: shipping.zip,
        buyer_phone: shipping.phone || null,
        card_last4: '0000',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const products = store.products.filter(p => p.stock > 0)

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b flex-shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart size={20} className="text-primary" />
            <h2 className="text-lg font-bold">
              {step === 'cart' ? `Order from ${store.name}` : 'Shipping Details'}
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {step === 'cart' && (
            <div className="space-y-5">
              {/* Product list */}
              <div>
                <p className="text-sm font-medium text-gray-500 mb-3">Select products</p>
                {products.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <Package size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No products in stock</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {products.map(p => {
                      const cartItem = cart.find(c => c.product.id === p.id)
                      return (
                        <div key={p.id} className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl hover:border-primary/30 transition-colors">
                          <img
                            src={p.image || 'https://placehold.co/48x48?text=P'}
                            alt={p.name}
                            className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{p.name}</p>
                            <p className="text-xs text-gray-400">${p.price.toFixed(2)} · {p.stock} left</p>
                          </div>
                          {cartItem ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateQty(p.id, -1)}
                                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="text-sm font-semibold w-5 text-center">{cartItem.qty}</span>
                              <button
                                type="button"
                                onClick={() => updateQty(p.id, 1)}
                                disabled={cartItem.qty >= p.stock}
                                className="w-7 h-7 rounded-full bg-primary text-white hover:bg-primary/90 flex items-center justify-center transition-colors disabled:opacity-40"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addToCart(p)}
                              className="text-xs font-medium text-primary border border-primary/30 hover:bg-primary/5 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Cart summary */}
              {cart.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-sm font-medium text-gray-500 mb-3">Your cart</p>
                  <div className="space-y-2 mb-3">
                    {cart.map(c => (
                      <div key={c.product.id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700 truncate flex-1 mr-2">{c.product.name} × {c.qty}</span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="font-medium">${(c.product.price * c.qty).toFixed(2)}</span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(c.product.id)}
                            className="text-gray-300 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-gray-400 space-y-0.5 border-t pt-2">
                    <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                    <div className="flex justify-between font-bold text-gray-700 text-sm pt-1">
                      <span>Total</span><span className="text-primary">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-gray-500">Enter your shipping details to place the order.</p>
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  required
                  value={shipping.name}
                  onChange={e => setShipping({ ...shipping, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={shipping.phone}
                  onChange={e => setShipping({ ...shipping, phone: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="+251 9XX XXX XXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input
                  required
                  value={shipping.address}
                  onChange={e => setShipping({ ...shipping, address: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="Street address"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">City</label>
                  <input
                    required
                    value={shipping.city}
                    onChange={e => setShipping({ ...shipping, city: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">ZIP / Postal Code</label>
                  <input
                    required
                    value={shipping.zip}
                    onChange={e => setShipping({ ...shipping, zip: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="00000"
                  />
                </div>
              </div>

              {/* Order summary recap */}
              <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1">
                {cart.map(c => (
                  <div key={c.product.id} className="flex justify-between text-gray-600">
                    <span>{c.product.name} × {c.qty}</span>
                    <span>${(c.product.price * c.qty).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2 flex justify-between font-bold text-gray-800">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-5 border-t flex-shrink-0 flex gap-3">
          {step === 'cart' ? (
            <>
              <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setStep('checkout')}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                Continue ({cart.length})
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setStep('cart')} className="btn-secondary flex-1">Back</button>
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="btn-primary flex-1 disabled:opacity-60"
              >
                {submitting ? 'Placing order...' : 'Place Order'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
