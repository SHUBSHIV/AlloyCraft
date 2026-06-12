'use client'

import { Shield, Zap, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import LoginForm from '@/components/login-form'
import Footer from '@/components/footer'

export default function LoginPage() {
  return (
    <div className="w-full">
      {/* Login Section - Full Viewport Height */}
      <div className="min-h-screen w-full flex">
        {/* Left Side - Industrial Background with Premium Design */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1A2747] to-[#0F172A]">
          {/* Animated Background Elements */}
          <div className="absolute inset-0">
            {/* Floating gradient orbs */}
            <div className="absolute top-20 right-20 w-96 h-96 bg-[#F97316]/10 rounded-full blur-3xl opacity-40" />
            <div className="absolute bottom-20 left-20 w-80 h-80 bg-[#3B5998]/10 rounded-full blur-3xl opacity-30" />
            
            {/* Grid pattern */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzJEMzE0MCIgc3Ryb2tlLXdpZHRoPSIwLjUiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20" />
          </div>

          {/* Background Image with overlay */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{
              backgroundImage: 'url(/factory-bg.png)',
              backgroundPosition: 'center',
            }}
          />

          {/* Content */}
          <div className="relative z-10 flex flex-col justify-between p-12">
            {/* Logo Area with enhanced styling */}
            <div className="flex items-center gap-3 group cursor-pointer transition-transform duration-300 hover:scale-105">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center shadow-xl shadow-[#F97316]/30 relative">
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#F97316]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <svg
                    className="w-7 h-7 text-white relative z-10"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-white tracking-tight">AlloyCraft</span>
                  <span className="text-xs text-[#A0AEC0] font-medium uppercase tracking-widest">Operations</span>
                </div>
              </Link>
            </div>

            {/* Main Tagline */}
            <div className="space-y-6">
              <div className="space-y-3">
                <h1 className="text-6xl font-bold text-white leading-tight">
                  Powering Smart
                  <br />
                  <span className="bg-gradient-to-r from-[#F97316] to-[#FFA500] bg-clip-text text-transparent">
                    Alloy-Craft
                  </span>
                  <br />
                  Operations
                </h1>
                <p className="text-lg text-[#A0AEC0] max-w-md leading-relaxed font-light">
                  Enterprise-grade manufacturing intelligence for modern industrial operations
                </p>
              </div>

              {/* Features List */}
              <div className="space-y-3 pt-4">
                <div className="flex items-center gap-3 text-[#A0AEC0] hover:text-white transition-colors duration-200">
                  <Zap className="w-5 h-5 text-[#F97316]" />
                  <span className="text-sm">Real-time production monitoring</span>
                </div>
                <div className="flex items-center gap-3 text-[#A0AEC0] hover:text-white transition-colors duration-200">
                  <TrendingUp className="w-5 h-5 text-[#F97316]" />
                  <span className="text-sm">Advanced analytics & insights</span>
                </div>
                <div className="flex items-center gap-3 text-[#A0AEC0] hover:text-white transition-colors duration-200">
                  <Shield className="w-5 h-5 text-[#F97316]" />
                  <span className="text-sm">Enterprise-grade security</span>
                </div>
              </div>
            </div>

            {/* Footer branding */}
            <div className="text-xs text-[#718096] flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#F97316]" />
              <span>Trusted by 500+ industrial partners worldwide</span>
            </div>
          </div>
        </div>

      {/* Right Side - Login Card with Enhanced Design */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 bg-gradient-to-b from-[#0F172A] to-[#1A2747] relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#F97316]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#3B5998]/5 rounded-full blur-3xl" />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile Logo */}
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
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">AlloyCraft Operations</h1>
            <p className="text-[#A0AEC0] text-sm font-light">Smart Industrial Operations Platform</p>
          </div>

          {/* Premium Glassmorphism Card */}
          <div className="relative group">
            {/* Animated border glow */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#F97316]/40 via-[#3B5998]/20 to-[#F97316]/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Card background with blur effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[#F97316]/10 via-[#3B5998]/10 to-[#F97316]/5 rounded-2xl blur-2xl opacity-50 group-hover:opacity-75 transition-opacity duration-500" />

            {/* Main Card Content */}
            <div className="relative bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-8 sm:p-10 shadow-2xl">
              {/* Header */}
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
                <p className="text-[#A0AEC0] text-sm font-light">
                  Access your manufacturing command center
                </p>
              </div>

              {/* Login Form */}
              <LoginForm />

              {/* Enhanced Divider */}
              <div className="relative my-7">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#2D3E52]/50" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-[#1A2747]/80 text-[#718096] font-medium">
                    Or explore as guest
                  </span>
                </div>
              </div>

              {/* Guest Access Button - Enhanced */}
              <a href='/pricing' className="w-full py-3 px-4 rounded-lg border border-[#2D3E52] text-[#F5F5F5] font-medium transition-all duration-300 hover:border-[#F97316]/50 hover:bg-[#2D3E52]/50 hover:text-[#F97316] active:scale-95 flex items-center justify-center gap-2 group">
                <span>Request Demo Access</span>
                <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>

              {/* Enhanced Footer Links */}
              <div className="text-xs text-[#718096] text-center mt-7 space-y-2">
                <div>
                  By signing in, you agree to our{' '}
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
          </div>

          {/* Enhanced Security Badge */}
          <div className="mt-8 p-3 rounded-lg bg-[#1A2747]/50 border border-[#2D3E52]/50 flex items-center justify-center gap-2 text-xs text-[#A0AEC0] font-medium hover:bg-[#2D3E52]/50 transition-colors duration-300">
            <Shield className="w-4 h-4 text-[#F97316]" />
            <span>ISO 27001 Certified • Enterprise Security</span>
          </div>
        </div>
      </div>
      </div>

      {/* Footer Section - Revealed on Scroll */}
      <Footer />
    </div>
  )
}
