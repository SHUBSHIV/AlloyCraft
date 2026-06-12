'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { CheckCircle, AlertCircle, Loader, Copy } from 'lucide-react'

interface ConfigStatus {
  supabaseUrl: boolean
  supabaseKey: boolean
  supabaseConnected: boolean
  usersTableExists: boolean
  authEnabled: boolean
}

export default function DebugPage() {
  const [config, setConfig] = useState<ConfigStatus>({
    supabaseUrl: false,
    supabaseKey: false,
    supabaseConnected: false,
    usersTableExists: false,
    authEnabled: false,
  })

  const [loading, setLoading] = useState(true)
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`])
    console.log(message)
  }

  useEffect(() => {
    const checkConfig = async () => {
      try {
        addLog('🔵 Starting debug checks...')

        // Check environment variables
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        addLog(`🔍 NEXT_PUBLIC_SUPABASE_URL: ${url ? '✓ Set' : '✗ Missing'}`)
        addLog(`🔍 NEXT_PUBLIC_SUPABASE_ANON_KEY: ${key ? '✓ Set' : '✗ Missing'}`)

        setConfig(prev => ({
          ...prev,
          supabaseUrl: !!url,
          supabaseKey: !!key,
        }))

        if (!url || !key) {
          addLog('❌ Missing environment variables!')
          setLoading(false)
          return
        }

        // Test Supabase connection
        addLog('🔵 Testing Supabase connection...')
        try {
          const { data: session, error: sessionError } = await supabase.auth.getSession()
          if (sessionError) {
            addLog(`⚠️ Auth check: ${sessionError.message}`)
          } else {
            addLog('✅ Auth connection successful')
            setConfig(prev => ({ ...prev, supabaseConnected: true, authEnabled: true }))
          }
        } catch (err) {
          addLog(`❌ Auth connection failed: ${err}`)
        }

        // Test users table
        addLog('🔵 Testing users table...')
        try {
          const { data, error, count } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })

          if (error) {
            addLog(`❌ Users table error: ${error.message}`)
            setConfig(prev => ({ ...prev, usersTableExists: false }))
          } else {
            addLog(`✅ Users table exists (${count || 0} records)`)
            setConfig(prev => ({ ...prev, usersTableExists: true }))
          }
        } catch (err) {
          addLog(`❌ Users table test failed: ${err}`)
        }

        addLog('✅ Debug checks complete!')
      } catch (err) {
        addLog(`❌ Fatal error: ${err}`)
      } finally {
        setLoading(false)
      }
    }

    checkConfig()
  }, [])

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    addLog(`📋 Copied to clipboard`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0F172A] to-[#1A2747] p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="text-[#F97316] hover:text-[#FFA500] font-medium mb-4 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">Debug Dashboard</h1>
          <p className="text-[#A0AEC0]">Check your Supabase configuration and connection status</p>
        </div>

        {/* Configuration Status */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {[
            { key: 'supabaseUrl', label: 'Supabase URL', icon: '🌐' },
            { key: 'supabaseKey', label: 'API Key', icon: '🔑' },
            { key: 'supabaseConnected', label: 'Auth Connected', icon: '🔗' },
            { key: 'usersTableExists', label: 'Users Table', icon: '📊' },
          ].map(({ key, label, icon }) => (
            <div
              key={key}
              className={`bg-[#1A2747]/80 backdrop-blur-2xl border rounded-lg p-4 flex items-start gap-4 ${
                config[key as keyof ConfigStatus]
                  ? 'border-green-500/50'
                  : 'border-red-500/50'
              }`}
            >
              <div className="text-2xl">{icon}</div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-[#A0AEC0] mb-1">{label}</h3>
                <div className="flex items-center gap-2">
                  {config[key as keyof ConfigStatus] ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-green-400 text-sm">Configured</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      <span className="text-red-400 text-sm">Missing</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Instructions */}
        <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-6 mb-8">
          <h2 className="text-lg font-bold text-white mb-4">Configuration Steps</h2>
          <div className="space-y-3 text-sm text-[#A0AEC0]">
            <div className="flex gap-3">
              <span className="text-[#F97316] font-bold">1.</span>
              <p>Create a Supabase project at <a href="https://supabase.com" className="text-[#F97316] hover:underline">supabase.com</a></p>
            </div>
            <div className="flex gap-3">
              <span className="text-[#F97316] font-bold">2.</span>
              <p>Copy your Project URL and Anon Key from Settings → API</p>
            </div>
            <div className="flex gap-3">
              <span className="text-[#F97316] font-bold">3.</span>
              <p>Create <code className="bg-[#0F172A]/50 px-2 py-1 rounded">.env.local</code> file in project root with:</p>
            </div>
          </div>
          <div className="mt-4 bg-[#0F172A]/50 border border-[#2D3E52]/50 rounded-lg p-4 font-mono text-xs text-[#A0AEC0]">
            <div>NEXT_PUBLIC_SUPABASE_URL=your_url</div>
            <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key</div>
          </div>
          <div className="flex gap-3 mt-4 text-sm text-[#A0AEC0]">
            <span className="text-[#F97316] font-bold">4.</span>
            <p>Run SQL to create users table (check <Link href="/health" className="text-[#F97316] hover:underline">health page</Link> for setup details)</p>
          </div>
          <div className="flex gap-3 mt-3 text-sm text-[#A0AEC0]">
            <span className="text-[#F97316] font-bold">5.</span>
            <p>Increase rate limits in Supabase → Authentication → Rate Limits</p>
          </div>
        </div>

        {/* Logs */}
        <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Debug Logs</h2>
            {loading && <Loader className="w-5 h-5 text-[#F97316] animate-spin" />}
          </div>
          <div className="bg-[#0F172A]/50 border border-[#2D3E52]/50 rounded-lg p-4 max-h-96 overflow-y-auto font-mono text-xs space-y-1">
            {logs.length === 0 ? (
              <div className="text-[#718096]">Checking configuration...</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="text-[#A0AEC0] flex items-start gap-2">
                  <span className="text-[#718096] flex-shrink-0">{i + 1}.</span>
                  <span className="break-words">{log}</span>
                </div>
              ))
            )}
          </div>
          <button
            onClick={() => {
              setLogs([])
              setLoading(true)
              window.location.reload()
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white font-medium text-sm hover:shadow-lg hover:shadow-[#F97316]/50 transition-all duration-300"
          >
            Refresh Logs
          </button>
        </div>

        {/* Console Instructions */}
        <div className="mt-8 bg-blue-500/10 border border-blue-500/50 rounded-lg p-4">
          <h3 className="text-blue-400 font-bold mb-2">💡 Tip: Check Browser Console</h3>
          <p className="text-blue-300 text-sm mb-2">
            Open your browser's Developer Tools (F12 or Cmd+Option+I) and go to the Console tab to see detailed logs when signing up.
          </p>
          <p className="text-blue-300 text-sm">
            Look for messages starting with 🔵 (info), ✅ (success), ⚠️ (warning), or ❌ (error).
          </p>
        </div>
      </div>
    </div>
  )
}
