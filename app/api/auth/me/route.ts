import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get the current user from Supabase
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError) {
      console.log('Auth error:', userError.message)
      return NextResponse.json(
        { error: 'No session found' },
        { status: 401 }
      )
    }
    
    if (!user) {
      console.log('No user found')
      return NextResponse.json(
        { error: 'No session found' },
        { status: 401 }
      )
    }

    // Get user profile with role information
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('role, name')
      .eq('user_id', user.id)
      .single()

    if (profileError) {
      console.error('Profile fetch error:', profileError)
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: profile.role,
        name: profile.name
      }
    })

  } catch (error) {
    console.error('Session validation error:', error)
    return NextResponse.json(
      { error: 'Invalid session' },
      { status: 401 }
    )
  }
}
