import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Test connection by trying to get session
    const { data, error } = await supabase.auth.getSession()

    if (error) {
      return NextResponse.json(
        {
          status: 'error',
          message: 'Database connection failed',
          error: error.message,
        },
        { status: 500 }
      )
    }

    // Test database connection by querying users table
    const { data: users, error: dbError, count } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })

    if (dbError) {
      return NextResponse.json(
        {
          status: 'error',
          message: 'Users table not found or error accessing it',
          error: dbError.message,
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        status: 'success',
        message: 'Database connected successfully',
        timestamp: new Date().toISOString(),
        database: {
          connected: true,
          usersCount: count || 0,
        },
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      },
      { status: 200 }
    )
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      {
        status: 'error',
        message: 'Connection check failed',
        error: errorMessage,
      },
      { status: 500 }
    )
  }
}
