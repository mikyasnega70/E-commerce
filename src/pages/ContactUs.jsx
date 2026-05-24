import React, { useState } from 'react'
import { Mail, MessageSquare, Phone, MapPin, CheckCircle } from 'lucide-react'

const topics = ['General Inquiry', 'Order Issue', 'Payment Problem', 'Seller Support', 'Report a Bug', 'Other']

export default function ContactUs() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'General Inquiry', message: '' })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">Contact Us</h1>
        <p className="text-gray-500">We're here to help. Reach out and we'll get back to you shortly.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="space-y-5">
          {[
            {
              icon: <Mail size={20} className="text-primary" />,
              title: 'Email Us',
              detail: 'support@shophub.com',
              sub: 'We reply within 24 hours'
            },
            {
              icon: <Phone size={20} className="text-accent" />,
              title: 'Call Us',
              detail: '+1 (800) 123-4567',
              sub: 'Mon–Fri, 9am–6pm EST'
            },
            {
              icon: <MessageSquare size={20} className="text-secondary" />,
              title: 'Live Chat',
              detail: 'Available in-app',
              sub: 'Avg. response time: 5 min'
            },
            {
              icon: <MapPin size={20} className="text-gray-400" />,
              title: 'Office',
              detail: '123 Commerce Ave',
              sub: 'New York, NY 10001'
            },
          ].map((c, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="bg-gray-100 p-2.5 rounded-lg flex-shrink-0">{c.icon}</div>
              <div>
                <p className="font-medium text-sm">{c.title}</p>
                <p className="text-gray-700 text-sm">{c.detail}</p>
                <p className="text-gray-400 text-xs">{c.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-2 card p-6">
          {submitted ? (
            <div className="text-center py-12">
              <div className="flex justify-center mb-4">
                <div className="bg-green-100 p-4 rounded-full">
                  <CheckCircle size={40} className="text-green-500" />
                </div>
              </div>
              <h2 className="text-xl font-bold mb-2">Message Sent!</h2>
              <p className="text-gray-500 mb-4">Thanks for reaching out. We'll get back to you within 24 hours.</p>
              <button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', topic: 'General Inquiry', message: '' }) }}
                className="btn-secondary text-sm">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Full Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email Address</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Topic</label>
                <select
                  value={form.topic}
                  onChange={e => setForm({ ...form, topic: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {topics.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your issue or question in detail..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                />
              </div>
              <button type="submit" className="btn-primary w-full">Send Message</button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
