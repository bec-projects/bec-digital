import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

// POST /api/users/bulk-import - Import multiple users from CSV/JSON
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check if user is admin
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { users } = await request.json()

    if (!Array.isArray(users) || users.length === 0) {
      return NextResponse.json({ error: 'Users array is required' }, { status: 400 })
    }

    const results = {
      successful: [],
      failed: [],
      total: users.length
    }

    // Process users in batches
    for (const userData of users) {
      try {
        const { email, password, name, role = 'sales' } = userData

        if (!email || !password || !name) {
          results.failed.push({
            email: email || 'unknown',
            error: 'Missing required fields (email, password, name)'
          })
          continue
        }

        // Create user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email,
          password,
          user_metadata: { full_name: name },
          email_confirm: true
        })

        if (authError || !authData.user) {
          results.failed.push({
            email,
            error: authError?.message || 'Failed to create user'
          })
          continue
        }

        // Update the profile with the correct role and name
        const { error: profileError } = await supabase
          .from('user_profiles')
          .update({ 
            name: name,
            role: role 
          })
          .eq('user_id', authData.user.id)

        if (profileError) {
          results.failed.push({
            email,
            error: 'Failed to update user profile'
          })
          continue
        }

        results.successful.push({
          id: authData.user.id,
          email: authData.user.email,
          name: name,
          role: role
        })

      } catch (error) {
        results.failed.push({
          email: userData.email || 'unknown',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({
      success: true,
      results
    })

  } catch (error) {
    console.error('Bulk import error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
