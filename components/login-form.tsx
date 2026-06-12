'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'
import { authService } from '@/lib/auth-service'
import React from 'react'
import { supabase } from '@/lib/supabase'

export default function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    console.log('🔵 [LOGIN] Form submitted with email:', email)

    if (!email || !password) {
      const msg = 'Please enter both email and password'
      console.warn('⚠️ [LOGIN] Validation failed:', msg)
      setError(msg)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      console.log('🔵 [LOGIN] Calling authService.login...')
      const result = await authService.login(email, password)
      
      console.log('📦 [LOGIN] Login result:', result)

      if (result.success) {
        console.log('✅ [LOGIN] Login successful! User:', result.user?.email)
        setSuccess(true)
        setEmail('')
        setPassword('')
        
        // Store session info if remember me is checked
        if (rememberMe) {
          localStorage.setItem('rememberEmail', email)
        }

        // Redirect to dashboard after 1 second
        setTimeout(() => {
          console.log('🔄 [LOGIN] Redirecting to dashboard...')
          router.push('/dashboard')
        }, 1000)
      } else {
        const errorMsg = result.error || 'Login failed. Please try again.'
        console.error('❌ [LOGIN] Login failed:', errorMsg)
        
        // Check if user exists
        if (errorMsg.includes('Invalid login credentials')) {
          setError('Invalid email or password. Please check and try again.')
        } else {
          setError(errorMsg)
        }
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An unexpected error occurred'
      console.error('❌ [LOGIN] Exception:', errorMsg, err)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOAuthLogin = async (
  provider: 'google' | 'linkedin_oidc'
) => {
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })

    if (error) {
      console.error(`${provider} login error:`, error.message)
      setError(error.message)
    }
  } catch (err) {
    console.error('OAuth login failed:', err)
    setError('OAuth login failed')
  }
}

  // Load remembered email on mount
  React.useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberEmail')
    if (rememberedEmail) {
      setEmail(rememberedEmail)
      setRememberMe(true)
    }
  }, [])

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Error Alert */}
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
          ✕ {error}
        </div>
      )}

      {/* Success Alert */}
      {success && (
        <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/50 text-green-400 text-sm">
          ✓ Login successful! Redirecting...
        </div>
      )}

      {/* Email Field */}
      <div className="space-y-2.5">
        <label className="block text-sm font-medium text-[#F5F5F5]">
          Work Email Address
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setError(null)
          }}
          placeholder="name@company.com"
          disabled={isLoading || success}
          className="w-full px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52] text-[#F5F5F5] placeholder-[#718096] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          required
        />
      </div>

      {/* Password Field */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-[#F5F5F5]">
            Password
          </label>
          <a
            href="/forgot-password"
            className="text-xs text-[#F97316] hover:text-[#EA580C] transition-colors"
          >
            Forgot password?
          </a>
        </div>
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
            className="w-full px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52] text-[#F5F5F5] placeholder-[#718096] focus:outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-200 pr-10 disabled:opacity-50 disabled:cursor-not-allowed"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={isLoading || success}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#F5F5F5] transition-colors disabled:cursor-not-allowed"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Remember Me Checkbox */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="remember"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          disabled={isLoading || success}
          className="w-4 h-4 rounded border-[#2D3E52] bg-[#0F172A]/50 cursor-pointer accent-[#F97316] focus:ring-2 focus:ring-[#F97316]/20 disabled:cursor-not-allowed"
        />
        <label
          htmlFor="remember"
          className="text-sm text-[#A0AEC0] cursor-pointer hover:text-[#F5F5F5] transition-colors"
        >
          Remember me on this device
        </label>
      </div>

      {/* Login Button */}
      <button
        type="submit"
        disabled={isLoading || success}
        className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#D94500] text-white font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-[#F97316]/30 disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
      >
        {isLoading ? (
          <>
            <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.25" />
              <path fill="currentColor" d="M4 12a8 8 0 018-8v0a8 8 0 100 16v0a8 8 0 01-8-8z" opacity="0.75" />
            </svg>
            Signing in...
          </>
        ) : success ? (
          <>
            <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Signed in successfully
          </>
        ) : (
          'Sign In'
        )}
      </button>

{/* Divider */}
<div className="flex items-center my-6">
  <div className="flex-1 h-px bg-[#2D3E52]/60"></div>

  <span className="px-4 text-xs text-[#718096] font-medium">
    Continue with
  </span>

  <div className="flex-1 h-px bg-[#2D3E52]/60"></div>
</div>

{/* Social Login Buttons */}
<div className="grid grid-cols-2 gap-4">

  {/* Google Button */}
  <button
    type="button"
    onClick={() => handleOAuthLogin('google')}
    disabled={isLoading || success}
    className="flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white hover:border-[#F97316]/50 hover:bg-[#1A2747] transition-all duration-300 disabled:opacity-50"
  >
    <img
      src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg"
      alt="Google"
      className="w-5 h-5"
    />

    <span className="text-sm font-medium">
      Google
    </span>
  </button>

  {/* LinkedIn Button */}
  <button
    type="button"
    onClick={() => handleOAuthLogin('linkedin_oidc')}
    disabled={isLoading || success}
    className="flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white hover:border-[#0A66C2]/50 hover:bg-[#1A2747] transition-all duration-300 disabled:opacity-50"
  >
    <img
      src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg"
      alt="LinkedIn"
      className="w-5 h-5"
    />

    <span className="text-sm font-medium">
      LinkedIn
    </span>
  </button>

</div>

      {/* Signup Link */}
      <div className="mt-6 pt-6 border-t border-[#2D3E52]/50">
        <p className="text-sm text-[#A0AEC0] text-center mb-4">
          Don't have an account?
        </p>
        <Link
          href="/signup"
          className="w-full py-3 px-4 rounded-lg border-2 border-[#F97316] text-[#F97316] font-semibold transition-all duration-200 hover:bg-[#F97316]/10 hover:shadow-lg hover:shadow-[#F97316]/20 flex items-center justify-center gap-2 active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Account
        </Link>
      </div>
    </form>
  )
}
