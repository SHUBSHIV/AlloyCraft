'use client'

import { useState } from 'react'
import { Shield, ArrowRight, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authService } from '@/lib/auth-service'
import { supabase } from '@/lib/supabase'
import Footer from '@/components/footer'

export default function SignupPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    password: '',
    confirmPassword: '',
  })
  
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log('🔵 [FORM] Form submitted with data:', formData)

    // Validation
    if (!formData.name || !formData.email || !formData.company || !formData.password) {
      const msg = 'Please fill in all fields'
      console.warn('⚠️ [FORM] Validation failed:', msg)
      setError(msg)
      return
    }

    if (formData.password !== formData.confirmPassword) {
      const msg = 'Passwords do not match'
      console.warn('⚠️ [FORM] Password validation failed:', msg)
      setError(msg)
      return
    }

    if (formData.password.length < 8) {
      const msg = 'Password must be at least 8 characters long'
      console.warn('⚠️ [FORM] Password length validation failed:', msg)
      setError(msg)
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      console.log('🔵 [FORM] Calling authService.signup...')
      const result = await authService.signup({
        name: formData.name,
        email: formData.email,
        company: formData.company,
        password: formData.password,
      })

      console.log('📦 [FORM] Signup result:', result)

      if (result.success) {
        console.log('✅ [FORM] Signup successful!')
        setSuccess(true)
        setFormData({
          name: '',
          email: '',
          company: '',
          password: '',
          confirmPassword: '',
        })
        
        // Redirect to pricing page after 2 seconds
        setTimeout(() => {
          console.log('🔄 [FORM] Redirecting to pricing page...')
          router.push('/pricing')
        }, 2000)
      } else {
        const errorMsg = result.error || 'Signup failed. Please try again.'
        console.error('❌ [FORM] Signup failed:', errorMsg)
        setError(errorMsg)
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An unexpected error occurred'
      console.error('❌ [FORM] Exception:', errorMsg, err)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOAuthLogin = async (provider: 'google' | 'linkedin_oidc') => {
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
    console.error('OAuth error:', err)
    setError('OAuth login failed')
  }
}

  return (
    <div className="w-full">
      {/* Signup Section */}
      <div className="min-h-screen w-full flex">
        {/* Left Side - Premium Design */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1A2747] to-[#0F172A]">
          {/* Animated Background Elements */}
          <div className="absolute inset-0">
            <div className="absolute top-20 right-20 w-96 h-96 bg-[#F97316]/10 rounded-full blur-3xl opacity-40" />
            <div className="absolute bottom-20 left-20 w-80 h-80 bg-[#3B5998]/10 rounded-full blur-3xl opacity-30" />
            
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzJEMzE0MCIgc3Ryb2tlLXdpZHRoPSIwLjUiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20" />
          </div>

          {/* Content */}
          <div className="relative z-10 flex flex-col justify-between p-12">
            {/* Logo Area */}
            <Link href="/" className="flex items-center gap-3 group cursor-pointer transition-transform duration-300 hover:scale-105 w-fit">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center shadow-xl shadow-[#F97316]/30 relative">
                <svg
                  className="w-7 h-7 text-white relative z-10"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-white tracking-tight">Alloy Craft</span>
                <span className="text-xs text-[#A0AEC0] font-medium uppercase tracking-widest">Operations</span>
              </div>
            </Link>

            {/* Main Content */}
            <div className="space-y-6">
              <div className="space-y-3">
                <h1 className="text-6xl font-bold text-white leading-tight">
                  Join the Future of
                  <br />
                  <span className="bg-gradient-to-r from-[#F97316] to-[#FFA500] bg-clip-text text-transparent">
                    Industrial
                  </span>
                  <br />
                  Operations
                </h1>
                <p className="text-lg text-[#A0AEC0] max-w-md leading-relaxed font-light">
                  Start optimizing your manufacturing operations today with enterprise-grade tools
                </p>
              </div>

              {/* Benefits */}
              <div className="space-y-3 pt-4">
                <div className="flex items-center gap-3 text-[#A0AEC0] hover:text-white transition-colors duration-200">
                  <svg className="w-5 h-5 text-[#F97316]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">14-day free trial, no credit card required</span>
                </div>
                <div className="flex items-center gap-3 text-[#A0AEC0] hover:text-white transition-colors duration-200">
                  <svg className="w-5 h-5 text-[#F97316]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">Instant setup and onboarding</span>
                </div>
                <div className="flex items-center gap-3 text-[#A0AEC0] hover:text-white transition-colors duration-200">
                  <svg className="w-5 h-5 text-[#F97316]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">24/7 dedicated support</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-xs text-[#718096] flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#F97316]" />
              <span>Join 500+ manufacturing teams</span>
            </div>
          </div>
        </div>

        {/* Right Side - Signup Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 bg-gradient-to-b from-[#0F172A] to-[#1A2747] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-[#F97316]/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#3B5998]/5 rounded-full blur-3xl" />

          <div className="w-full max-w-md relative z-10">
            {/* Mobile Header */}
            <div className="lg:hidden flex flex-col items-center text-center mb-10">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center shadow-xl shadow-[#F97316]/30 mb-6">
                <svg
                  className="w-8 h-8 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Create Account</h1>
              <p className="text-[#A0AEC0] text-sm font-light">Join AlloyCraft Operations today</p>
            </div>

            {/* Signup Card */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-[#F97316]/40 via-[#3B5998]/20 to-[#F97316]/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute -inset-1 bg-gradient-to-r from-[#F97316]/10 via-[#3B5998]/10 to-[#F97316]/5 rounded-2xl blur-2xl opacity-50 group-hover:opacity-75 transition-opacity duration-500" />

              <div className="relative bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-8 sm:p-10 shadow-2xl">
                <h2 className="text-3xl font-bold text-white mb-2">Get Started</h2>
                <p className="text-[#A0AEC0] text-sm font-light mb-8">
                  Create your AlloyCraft account in minutes
                </p>

                {/* Success Message */}
                {success && (
                  <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/50 text-green-400 text-sm">
                    ✓ Account created successfully! Redirecting to pricing...
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
                    ✕ {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Name Field */}
                  <div>
                    <label className="block text-sm font-medium text-[#F5F5F5] mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="John Doe"
                      className="w-full px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white placeholder-[#718096] focus:outline-none focus:border-[#F97316]/50 focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-300"
                    />
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="block text-sm font-medium text-[#F5F5F5] mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="you@company.com"
                      className="w-full px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white placeholder-[#718096] focus:outline-none focus:border-[#F97316]/50 focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-300"
                    />
                  </div>

                  {/* Company Field */}
                  <div>
                    <label className="block text-sm font-medium text-[#F5F5F5] mb-2">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      required
                      placeholder="Your Company Inc."
                      className="w-full px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white placeholder-[#718096] focus:outline-none focus:border-[#F97316]/50 focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-300"
                    />
                  </div>

                  {/* Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-[#F5F5F5] mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white placeholder-[#718096] focus:outline-none focus:border-[#F97316]/50 focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-300"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#F97316] transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password Field */}
                  <div>
                    <label className="block text-sm font-medium text-[#F5F5F5] mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white placeholder-[#718096] focus:outline-none focus:border-[#F97316]/50 focus:ring-2 focus:ring-[#F97316]/20 transition-all duration-300"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#718096] hover:text-[#F97316] transition-colors"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-6 py-3 px-4 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#F97316]/50 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center gap-2 group"
                  >
                    <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
                    {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                  </button>
                </form>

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
  className="flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white hover:border-[#F97316]/50 hover:bg-[#1A2747] transition-all duration-300 group"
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
    className="flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-[#0F172A]/50 border border-[#2D3E52]/60 text-white hover:border-[#0A66C2]/50 hover:bg-[#1A2747] transition-all duration-300 group"
  >
    <img
      src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg"
      alt="LinkedIn"
      className="w-5 h-5"
    />
  <span className="text-sm font-medium">LinkedIn</span>
  </button>

</div>

                {/* Login Link */}
                <p className="text-xs text-[#718096] text-center mt-6">
                  Already have an account?{' '}
                  <Link href="/" className="text-[#F97316] hover:text-[#FFA500] font-medium transition-colors duration-200">
                    Sign In
                  </Link>
                </p>

                {/* Terms */}
                <div className="text-xs text-[#718096] text-center mt-6">
                  By signing up, you agree to our{' '}
                  <a href="#" className="text-[#F97316] hover:text-[#FFA500] font-medium transition-colors duration-200">
                    Terms of Service
                  </a>
                  {' '}and{' '}
                  <a href="#" className="text-[#F97316] hover:text-[#FFA500] font-medium transition-colors duration-200">
                    Privacy Policy
                  </a>
                </div>
              </div>
            </div>

            {/* Security Badge */}
            <div className="mt-8 p-3 rounded-lg bg-[#1A2747]/50 border border-[#2D3E52]/50 flex items-center justify-center gap-2 text-xs text-[#A0AEC0] font-medium hover:bg-[#2D3E52]/50 transition-colors duration-300">
              <Shield className="w-4 h-4 text-[#F97316]" />
              <span>Your data is encrypted and secure</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  )
}
