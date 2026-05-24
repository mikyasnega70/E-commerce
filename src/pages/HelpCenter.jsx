import React, { useState } from 'react'
import { ChevronDown, ChevronUp, Search, Store, ShoppingCart, CreditCard, Package, Settings } from 'lucide-react'

const faqs = [
  {
    category: 'Getting Started',
    icon: <Store size={20} className="text-primary" />,
    items: [
      { q: 'How do I create a store?', a: 'Click "My Store" in the navbar or "Start Selling Free" on the homepage. Sign in or create an account, then click "New Store" in your dashboard. Fill in your store name, description, category, and banner image.' },
      { q: 'Is ShopHub free to use?', a: 'Yes! Creating a store and listing products is completely free. We only charge a small transaction fee when you make a sale.' },
      { q: 'How many products can I add?', a: 'You can add unlimited products to your store on all plans, including the free tier.' },
    ]
  },
  {
    category: 'Orders & Shipping',
    icon: <Package size={20} className="text-accent" />,
    items: [
      { q: 'How do I track my order?', a: 'Once your order is placed, you will receive a confirmation email with a tracking number. You can also visit the "Track Order" page and enter your order number.' },
      { q: 'What is the return policy?', a: 'Each store sets its own return policy. Check the individual store page for their specific terms. ShopHub guarantees buyer protection for all purchases.' },
      { q: 'How long does shipping take?', a: 'Shipping times vary by seller and location. Most sellers ship within 1–3 business days. Estimated delivery is shown at checkout.' },
    ]
  },
  {
    category: 'Payments',
    icon: <CreditCard size={20} className="text-secondary" />,
    items: [
      { q: 'What payment methods are accepted?', a: 'ShopHub accepts all major credit and debit cards (Visa, Mastercard, Amex), PayPal, and Apple Pay.' },
      { q: 'Is my payment information secure?', a: 'Absolutely. All transactions are encrypted with SSL and processed through PCI-DSS compliant payment gateways. We never store your full card details.' },
      { q: 'When do sellers get paid?', a: 'Sellers receive payouts within 2–5 business days after a successful order is confirmed.' },
    ]
  },
  {
    category: 'Account & Settings',
    icon: <Settings size={20} className="text-gray-500" />,
    items: [
      { q: 'How do I reset my password?', a: 'On the login page, click "Forgot Password" and enter your email. You will receive a reset link within a few minutes.' },
      { q: 'Can I have multiple stores?', a: 'Yes, you can create and manage multiple stores from a single ShopHub account.' },
      { q: 'How do I delete my account?', a: 'Go to Account Settings and scroll to the bottom. Click "Delete Account". Note this action is irreversible and will remove all your stores and data.' },
    ]
  },
]

export default function HelpCenter() {
  const [search, setSearch] = useState('')
  const [openItem, setOpenItem] = useState(null)

  const filtered = faqs.map(cat => ({
    ...cat,
    items: cat.items.filter(
      item => item.q.toLowerCase().includes(search.toLowerCase()) ||
              item.a.toLowerCase().includes(search.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">Help Center</h1>
        <p className="text-gray-500">Find answers to common questions about ShopHub</p>
        <div className="relative max-w-md mx-auto mt-6">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search for answers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-gray-400 py-12">No results found for "{search}"</p>
      ) : (
        <div className="space-y-8">
          {filtered.map(cat => (
            <div key={cat.category}>
              <h2 className="flex items-center gap-2 font-semibold text-lg mb-3">
                {cat.icon} {cat.category}
              </h2>
              <div className="space-y-2">
                {cat.items.map((item, i) => {
                  const key = `${cat.category}-${i}`
                  const isOpen = openItem === key
                  return (
                    <div key={key} className="card">
                      <button
                        onClick={() => setOpenItem(isOpen ? null : key)}
                        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                      >
                        <span className="font-medium text-sm">{item.q}</span>
                        {isOpen ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-sm text-gray-500 border-t pt-3">
                          {item.a}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
