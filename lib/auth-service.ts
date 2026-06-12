import { supabase } from '@/lib/supabase'

export interface SignupData {
  name: string
  email: string
  company: string
  password: string
}

export const authService = {
  // Sign up new user
  async signup(data: SignupData) {
    try {
      console.log('🔵 [SIGNUP] Starting signup process with:', { 
        email: data.email, 
        name: data.name,
        company: data.company 
      })

      // Create user with Supabase Auth
      console.log('🔵 [SIGNUP] Calling supabase.auth.signUp...')
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      })

      if (authError) {
        console.error('❌ [SIGNUP] Auth error:', authError)
        throw new Error(`Auth Error: ${authError.message}`)
      }

      console.log('✅ [SIGNUP] User created in auth:', authData.user?.id)

      if (!authData.user) {
        console.error('❌ [SIGNUP] No user returned from auth')
        throw new Error('User creation failed - no user object returned')
      }

      // Store additional user info in users table
      console.log('🔵 [SIGNUP] Inserting user data into database...')
      const { error: dbError } = await supabase.from('users').insert([
        {
          id: authData.user.id,
          email: data.email,
          full_name: data.name,
          company: data.company,
          created_at: new Date().toISOString(),
        },
      ])

      if (dbError) {
        console.error('❌ [SIGNUP] Database error:', dbError)
        throw new Error(`Database Error: ${dbError.message}`)
      }

      console.log('✅ [SIGNUP] User successfully created!')
      return {
        success: true,
        user: authData.user,
        message: 'Signup successful! Check your email to verify your account.',
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Signup failed'
      console.error('❌ [SIGNUP] Fatal error:', errorMessage)
      return {
        success: false,
        error: errorMessage,
      }
    }
  },

  // Login user
  async login(email: string, password: string) {
    try {
      console.log('🔵 [LOGIN] Starting login process with email:', email)

      console.log('🔵 [LOGIN] Calling supabase.auth.signInWithPassword...')
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error('❌ [LOGIN] Auth error:', error)
        throw new Error(`Auth Error: ${error.message}`)
      }

      console.log('✅ [LOGIN] Login successful! User:', data.user?.email)
      return {
        success: true,
        user: data.user,
        session: data.session,
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed'
      console.error('❌ [LOGIN] Fatal error:', errorMessage)
      return {
        success: false,
        error: errorMessage,
      }
    }
  },

  // Logout user
  async logout() {
    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        throw new Error(error.message)
      }

      return {
        success: true,
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Logout failed'
      return {
        success: false,
        error: errorMessage,
      }
    }
  },

  // Get current user session
  async getSession() {
    try {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        throw new Error(error.message)
      }

      return {
        success: true,
        session: data.session,
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get session'
      return {
        success: false,
        error: errorMessage,
      }
    }
  },

  // Get user profile from users table
  async getUserProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        throw new Error(error.message)
      }

      return {
        success: true,
        profile: data,
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch profile'
      return {
        success: false,
        error: errorMessage,
      }
    }
  },
}
