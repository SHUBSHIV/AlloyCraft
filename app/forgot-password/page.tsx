'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { Shield, ArrowRight, Mail } from 'lucide-react'
import { authService } from '@/lib/auth-service'
import Footer from '@/components/footer'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (!email) {
      setError('Please enter your email address')
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const result = await authService.resetPassword(email)
      if (result.success) {
        setSuccess(true)
        setEmail('')
      } else {
        setError(result.error || 'Failed to send reset link. Please try again.')
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full">
      <div className="min-h-screen w-full flex items-center justify-center p-6 sm:p-8 bg-gradient-to-b from-[#0F172A] to-[#1A2747] relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#F97316]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#3B5998]/5 rounded-full blur-3xl" />

        <div className="w-full max-w-md relative z-10">
          {/* Logo Area */}
          <div className="flex flex-col items-center text-center mb-10">
            <Link href="/" className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center shadow-xl shadow-[#F97316]/30 mb-2">
                <svg
                  className="w-8 h-8 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-white tracking-tight">AlloyCraft</h1>
              <p className="text-[#A0AEC0] text-sm font-light">Smart Industrial Operations Platform</p>
            </Link>
          </div>

          {/* Glassmorphism Card */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#F97316]/40 via-[#3B5998]/20 to-[#F97316]/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute -inset-1 bg-gradient-to-r from-[#F97316]/10 via-[#3B5998]/10 to-[#F97316]/5 rounded-2xl blur-2xl opacity-50 group-hover:opacity-75 transition-opacity duration-500" />

            <div className="relative bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-8 sm:p-10 shadow-2xl">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Forgot Password</h2>
                <p className="text-[#A0AEC0] text-sm font-light">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
                  ✕ {error}
                </div>
              )}

              {success && (
                <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/50 text-green-400 text-sm">
                  ✓ Check your email for the password reset link.
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2.5">
                  <label className="block text-sm font-medium text-[#F5F5F5]">
                    Work Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setError(null)
                      }}
                      placeholder="name@company.com"
                      disabled={isLoading}
                      className="w-full px-4 py-3 pl-11 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52] text-[#F5F5F5] placeholder-[#718096] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      required
                    />
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#718096]" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#D94500] text-white font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-[#F97316]/30 disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6 active:scale-95"
                >
                  {isLoading ? 'Sending Link...' : 'Send Reset Link'}
                  {!isLoading && <ArrowRight className="w-5 h-5" />}
                </button>
              </form>

              <div className="text-center mt-8 pt-6 border-t border-[#2D3E52]/50">
                <Link
                  href="/"
                  className="text-sm font-medium text-[#F97316] hover:text-[#EA580C] transition-colors"
                >
                  Back to Sign In
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-8 p-3 rounded-lg bg-[#1A2747]/50 border border-[#2D3E52]/50 flex items-center justify-center gap-2 text-xs text-[#A0AEC0] font-medium">
            <Shield className="w-4 h-4 text-[#F97316]" />
            <span>ISO 27001 Certified • Secure Data Transmission</span>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
