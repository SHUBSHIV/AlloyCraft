'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { authService } from '@/lib/auth-service'
import Footer from '@/components/footer'

export default function AccountPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUserAndProfile = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user) {
          setUser(user)
          const result = await authService.getUserProfile(user.id)
          if (result.success && result.profile) {
            setProfile(result.profile)
          }
        }
      } catch (err) {
        console.error('Error fetching user data:', err)
      } finally {
        setLoading(false)
      }
    }

    getUserAndProfile()
  }, [])

  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch (e) {
      return dateString
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="text-center">
          <svg className="w-10 h-10 animate-spin text-[#F97316] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.25" />
            <path fill="currentColor" d="M4 12a8 8 0 018-8v0a8 8 0 100 16v0a8 8 0 01-8-8z" opacity="0.75" />
          </svg>
          <p className="text-[#A0AEC0] text-sm font-light">Loading account details...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col justify-between">
      <div className="flex-1 p-10">
        <div className="max-w-2xl mx-auto bg-[#1A2747] border border-[#2D3E52] rounded-2xl p-8">
        
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[#A0AEC0] hover:text-white transition-colors mb-6 text-sm group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-5 mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center text-3xl font-bold shadow-lg shadow-[#F97316]/20">
            {profile?.full_name?.charAt(0)?.toUpperCase() ||
              user?.user_metadata?.name?.charAt(0)?.toUpperCase() ||
              user?.email?.charAt(0)?.toUpperCase()}
          </div>

          <div>
            <h1 className="text-3xl font-bold">
              {profile?.full_name || user?.user_metadata?.name || 'User'}
            </h1>
            <p className="text-[#A0AEC0]">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {profile?.company && (
            <div className="p-4 rounded-xl bg-[#0F172A]/50 border border-[#2D3E52]">
              <p className="text-sm text-[#718096] mb-1">
                Company Name
              </p>
              <p className="text-white">
                {profile.company}
              </p>
            </div>
          )}

          {profile?.plan && (
            <div className="p-4 rounded-xl bg-[#0F172A]/50 border border-[#2D3E52] flex items-center justify-between">
              <div>
                <p className="text-sm text-[#718096] mb-1">
                  Plan Status
                </p>
                <p className="text-white capitalize font-semibold">
                  {profile.plan} Plan
                </p>
              </div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/50">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-xs font-semibold text-blue-400">
                  {profile.plan === 'trial' ? 'Trial Active' : 'Active'}
                </span>
              </span>
            </div>
          )}

          <div className="p-4 rounded-xl bg-[#0F172A]/50 border border-[#2D3E52]">
            <p className="text-sm text-[#718096] mb-1">
              User ID
            </p>
            <p className="text-white break-all">
              {user?.id}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0F172A]/50 border border-[#2D3E52]">
            <p className="text-sm text-[#718096] mb-1">
              Email Verified
            </p>
            <p className="text-green-400">
              {user?.email_confirmed_at ? 'Verified' : 'Not Verified'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0F172A]/50 border border-[#2D3E52]">
            <p className="text-sm text-[#718096] mb-1">
              Login Provider
            </p>
            <p className="text-white">
              {user?.app_metadata?.provider}
            </p>
          </div>

          {profile?.created_at && (
            <div className="p-4 rounded-xl bg-[#0F172A]/50 border border-[#2D3E52]">
              <p className="text-sm text-[#718096] mb-1">
                Account Created
              </p>
              <p className="text-white">
                {formatDate(profile.created_at)}
              </p>
            </div>
          )}
        </div>
      </div>
      </div>
      <Footer />
    </div>
  )
}