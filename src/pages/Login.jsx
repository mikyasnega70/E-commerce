import React, { useState } from 'react'

import { useNavigate, useSearchParams } from 'react-router-dom'

import { Store, Eye, EyeOff } from 'lucide-react'

import { useStore } from '../context/StoreContext.jsx'

import { useToast } from '../components/Toast.jsx'



export default function Login() {

  const { login, register } = useStore()

  const toast = useToast()

  const navigate = useNavigate()

  const [searchParams] = useSearchParams()

  const redirect = searchParams.get('redirect') || '/dashboard'

  const [isSignup, setIsSignup] = useState(false)

  const [showPass, setShowPass] = useState(false)

  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({ name: '', email: '', password: '' })



  const handleSubmit = async (e) => {

    e.preventDefault()

    setSubmitting(true)

    try {

      if (isSignup) {

        await register({ name: form.name, email: form.email, password: form.password })

        toast('Account created!')

        navigate('/dashboard')

      } else {

        await login({ email: form.email, password: form.password })

        toast('Welcome back!')

        navigate(redirect.startsWith('/') ? redirect : '/account')

      }

    } catch (err) {

      toast(err.message || 'Authentication failed', 'error')

    } finally {

      setSubmitting(false)

    }

  }



  return (

    <div className="min-h-[80vh] flex items-center justify-center px-4">

      <div className="w-full max-w-md">

        <div className="text-center mb-8">

          <div className="flex justify-center mb-3">

            <div className="bg-primary/10 p-3 rounded-full">

              <Store size={32} className="text-primary" />

            </div>

          </div>

          <h1 className="text-2xl font-bold">{isSignup ? 'Create Account' : 'Welcome Back'}</h1>

          <p className="text-gray-500 mt-1 text-sm">

            {isSignup ? 'Start your free store today' : 'Sign in to manage your store'}

          </p>

        </div>



        <div className="card p-8">

          <form onSubmit={handleSubmit} className="space-y-4">

            {isSignup && (

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>

                <input

                  type="text"

                  required

                  value={form.name}

                  onChange={e => setForm({ ...form, name: e.target.value })}

                  placeholder="Your name"

                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"

                />

              </div>

            )}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>

              <input

                type="email"

                required

                value={form.email}

                onChange={e => setForm({ ...form, email: e.target.value })}

                placeholder="you@example.com"

                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"

              />

            </div>

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>

              <div className="relative">

                <input

                  type={showPass ? 'text' : 'password'}

                  required

                  minLength={6}

                  value={form.password}

                  onChange={e => setForm({ ...form, password: e.target.value })}

                  placeholder="••••••••"

                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 pr-10"

                />

                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">

                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}

                </button>

              </div>

            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full mt-2 disabled:opacity-60">

              {submitting ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}

            </button>

          </form>



          <div className="mt-4 text-center text-sm text-gray-500">

            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}

            <button onClick={() => setIsSignup(!isSignup)} className="text-primary font-medium hover:underline">

              {isSignup ? 'Sign In' : 'Sign Up'}

            </button>

          </div>

        </div>

      </div>

    </div>

  )

}


