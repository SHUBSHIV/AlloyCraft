'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle, AlertCircle, Loader } from 'lucide-react'

interface HealthStatus {
  status: 'success' | 'error' | 'loading'
  message: string
  timestamp?: string
  database?: {
    connected: boolean
    usersCount: number
  }
  supabaseUrl?: string
  error?: string
}

export default function HealthCheckPage() {
  const [health, setHealth] = useState<HealthStatus>({
    status: 'loading',
    message: 'Checking connection...',
  })

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch('/api/health')
        const data = await response.json()

        if (response.ok) {
          setHealth({
            status: 'success',
            message: data.message,
            timestamp: data.timestamp,
            database: data.database,
            supabaseUrl: data.supabaseUrl,
          })
        } else {
          setHealth({
            status: 'error',
            message: data.message,
            error: data.error,
          })
        }
      } catch (error) {
        setHealth({
          status: 'error',
          message: 'Failed to check connection',
          error: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }

    checkHealth()

    // Refresh every 30 seconds
    const interval = setInterval(checkHealth, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0F172A] to-[#1A2747] p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="text-[#F97316] hover:text-[#FFA500] font-medium mb-4 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">Database Health Check</h1>
          <p className="text-[#A0AEC0]">Monitor your Supabase connection status</p>
        </div>

        {/* Status Card */}
        <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-8">
          {/* Status Badge */}
          <div className="flex items-center gap-3 mb-6">
            {health.status === 'loading' && (
              <>
                <Loader className="w-6 h-6 text-[#F97316] animate-spin" />
                <span className="text-lg font-medium text-white">Checking...</span>
              </>
            )}
            {health.status === 'success' && (
              <>
                <CheckCircle className="w-6 h-6 text-green-500" />
                <span className="text-lg font-medium text-green-500">Connected</span>
              </>
            )}
            {health.status === 'error' && (
              <>
                <AlertCircle className="w-6 h-6 text-red-500" />
                <span className="text-lg font-medium text-red-500">Connection Failed</span>
              </>
            )}
          </div>

          {/* Message */}
          <p className={`text-sm mb-6 ${
            health.status === 'success' ? 'text-green-400' :
            health.status === 'error' ? 'text-red-400' :
            'text-[#A0AEC0]'
          }`}>
            {health.message}
          </p>

          {/* Details */}
          {health.status === 'success' && health.database && (
            <div className="space-y-4">
              <div className="bg-[#0F172A]/50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-[#A0AEC0] mb-3">Database Status</h3>
                <div className="space-y-2 text-sm text-white font-mono">
                  <div className="flex justify-between">
                    <span className="text-[#A0AEC0]">Connected:</span>
                    <span className="text-green-400">
                      {health.database.connected ? '✓ Yes' : '✗ No'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0AEC0]">Users in DB:</span>
                    <span className="text-white">{health.database.usersCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0AEC0]">Last Check:</span>
                    <span className="text-white">
                      {health.timestamp ? new Date(health.timestamp).toLocaleTimeString() : 'N/A'}
                    </span>
                  </div>
                  {health.supabaseUrl && (
                    <div className="flex justify-between pt-2 border-t border-[#2D3E52]/50 mt-2">
                      <span className="text-[#A0AEC0]">Supabase URL:</span>
                      <span className="text-white text-xs break-all">{health.supabaseUrl}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Success Actions */}
              <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-4">
                <p className="text-sm text-green-400">
                  ✓ Your database is connected and ready! You can now:
                </p>
                <ul className="text-sm text-green-300 mt-2 space-y-1 ml-4">
                  <li>• Sign up new users</li>
                  <li>• Store user data</li>
                  <li>• Authenticate users</li>
                </ul>
              </div>
            </div>
          )}

          {/* Error Details */}
          {health.status === 'error' && health.error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-red-400 mb-2">Error Details:</h3>
              <p className="text-sm text-red-300 font-mono break-words">{health.error}</p>
              <div className="mt-4 pt-4 border-t border-red-500/50">
                <p className="text-sm text-red-400 font-medium mb-2">Troubleshooting:</p>
                <ul className="text-sm text-red-300 space-y-1">
                  <li>✓ Check your .env.local file has NEXT_PUBLIC_SUPABASE_URL</li>
                  <li>✓ Verify NEXT_PUBLIC_SUPABASE_ANON_KEY is correct</li>
                  <li>✓ Make sure the users table exists in Supabase</li>
                  <li>✓ Restart your dev server: npm run dev</li>
                </ul>
              </div>
            </div>
          )}

          {/* Refresh Button */}
          <button
            onClick={() => {
              setHealth({ status: 'loading', message: 'Checking connection...' })
              window.location.reload()
            }}
            className="mt-6 w-full py-2 px-4 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white font-medium hover:shadow-lg hover:shadow-[#F97316]/50 transition-all duration-300 active:scale-95"
          >
            Refresh Status
          </button>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-[#1A2747]/50 border border-[#2D3E52]/50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-[#A0AEC0] mb-2">About This Check:</h3>
          <p className="text-sm text-[#A0AEC0] mb-2">
            This page automatically checks if your Supabase database connection is working properly.
          </p>
          <p className="text-sm text-[#A0AEC0]">
            It refreshes every 30 seconds. Visit this page anytime to verify your connection status.
          </p>
        </div>
      </div>
    </div>
  )
}
