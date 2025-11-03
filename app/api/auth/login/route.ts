import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    const supabase = await createClient()

    // Authenticate with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Get user profile with role information
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('role, name')
      .eq('user_id', authData.user.id)
      .single()

    if (profileError) {
      console.error('Profile fetch error:', profileError)
      // If no profile exists, create a default one
      const { error: insertError } = await supabase
        .from('user_profiles')
        .insert({
          user_id: authData.user.id,
          email: authData.user.email,
          name: authData.user.user_metadata?.full_name || authData.user.email?.split('@')[0] || 'User',
          role: 'sales' // Default role
        })

      if (insertError) {
        console.error('Profile creation error:', insertError)
        return NextResponse.json(
          { error: 'Failed to create user profile' },
          { status: 500 }
        )
      }

      // Try to fetch the newly created profile
      const { data: newProfile } = await supabase
        .from('user_profiles')
        .select('role, name')
        .eq('user_id', authData.user.id)
        .single()

      const response = NextResponse.json({
        success: true,
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role: newProfile?.role || 'sales',
          name: newProfile?.name || authData.user.email?.split('@')[0] || 'User'
        }
      })

      return response
    }

    const response = NextResponse.json({
      success: true,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        role: profile.role,
        name: profile.name
      }
    })

    return response

  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
