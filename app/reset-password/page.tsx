'use client'

import { useState, useEffect, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Shield, ArrowRight, Lock, Eye, EyeOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { authService } from '@/lib/auth-service'
import Footer from '@/components/footer'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let active = true

    const checkSession = async () => {
      // Check if session is already active
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        if (active) {
          setIsAuthenticated(true)
          setCheckingSession(false)
        }
        return
      }

      // Listen to auth events to see if recovery session is established
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (session && (event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY')) {
          if (active) {
            setIsAuthenticated(true)
            setCheckingSession(false)
          }
        }
      })

      // Fallback: wait 2.5 seconds. If still no session, stop checking
      const timer = setTimeout(() => {
        if (active) {
          setCheckingSession(false)
        }
      }, 2500)

      return () => {
        active = false
        subscription.unsubscribe()
        clearTimeout(timer)
      }
    }

    checkSession()
  }, [])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!password || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const result = await authService.updatePassword(password)
      if (result.success) {
        setSuccess(true)
        setPassword('')
        setConfirmPassword('')
        
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          router.push('/')
        }, 2000)
      } else {
        setError(result.error || 'Failed to update password. Please try again.')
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
              {checkingSession ? (
                <div className="py-12 flex flex-col items-center justify-center">
                  <svg className="w-12 h-12 animate-spin text-[#F97316] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.25" />
                    <path fill="currentColor" d="M4 12a8 8 0 018-8v0a8 8 0 100 16v0a8 8 0 01-8-8z" opacity="0.75" />
                  </svg>
                  <p className="text-[#A0AEC0] text-sm font-light">Verifying reset token...</p>
                </div>
              ) : !isAuthenticated ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/50 flex items-center justify-center mx-auto mb-4">
                    <span className="text-red-500 text-xl font-bold">!</span>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Reset Link Expired</h2>
                  <p className="text-[#A0AEC0] text-sm font-light mb-6">
                    The password reset link you followed is invalid, has expired, or has already been used.
                  </p>
                  <Link
                    href="/forgot-password"
                    className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white font-semibold transition-all duration-200 hover:shadow-lg active:scale-95"
                  >
                    Request New Link
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">Reset Password</h2>
                    <p className="text-[#A0AEC0] text-sm font-light">
                      Please enter your new password below to secure your account.
                    </p>
                  </div>

                  {error && (
                    <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
                      ✕ {error}
                    </div>
                  )}

                  {success && (
                    <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/50 text-green-400 text-sm">
                      ✓ Password updated successfully! Redirecting to sign in...
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* New Password */}
                    <div className="space-y-2.5">
                      <label className="block text-sm font-medium text-[#F5F5F5]">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value)
                            setError(null)
                          }}
                          placeholder="••••••••"
                          disabled={isLoading || success}
                          className="w-full px-4 py-3 pl-11 pr-10 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52] text-[#F5F5F5] placeholder-[#718096] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-200 disabled:opacity-50"
                          required
                        />
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#718096]" />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={isLoading || success}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#F5F5F5] transition-colors"
                        >
                          {showPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-2.5">
                      <label className="block text-sm font-medium text-[#F5F5F5]">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value)
                            setError(null)
                          }}
                          placeholder="••••••••"
                          disabled={isLoading || success}
                          className="w-full px-4 py-3 pl-11 pr-10 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52] text-[#F5F5F5] placeholder-[#718096] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-200 disabled:opacity-50"
                          required
                        />
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#718096]" />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          disabled={isLoading || success}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#F5F5F5] transition-colors"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || success}
                      className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#D94500] text-white font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-[#F97316]/30 disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6 active:scale-95"
                    >
                      {isLoading ? 'Updating Password...' : 'Update Password'}
                      {!isLoading && <ArrowRight className="w-5 h-5" />}
                    </button>
                  </form>
                </>
              )}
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
