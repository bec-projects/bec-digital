import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

// POST /api/users/smart-roles - Apply smart role assignment rules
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

    const { rules } = await request.json()

    // Default smart rules if none provided
    const defaultRules = {
      emailDomains: {
        'beyondenergyco.com': 'admin',
        'manager.beyondenergyco.com': 'manager',
        'sales.beyondenergyco.com': 'sales'
      },
      emailPatterns: {
        'admin@': 'admin',
        'manager@': 'manager',
        'sales@': 'sales'
      },
      namePatterns: {
        'admin': 'admin',
        'manager': 'manager',
        'supervisor': 'manager'
      }
    }

    const smartRules = rules || defaultRules

    // Get all users
    const { data: users, error: usersError } = await supabase
      .from('user_profiles')
      .select('id, email, name, role')

    if (usersError) {
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
    }

    const results = {
      updated: [],
      skipped: [],
      total: users.length
    }

    for (const user of users) {
      let newRole = user.role // Keep current role as default

      // Check email domain rules
      if (smartRules.emailDomains) {
        const domain = user.email.split('@')[1]
        if (smartRules.emailDomains[domain]) {
          newRole = smartRules.emailDomains[domain]
        }
      }

      // Check email pattern rules
      if (smartRules.emailPatterns) {
        for (const [pattern, role] of Object.entries(smartRules.emailPatterns)) {
          if (user.email.toLowerCase().includes(pattern.toLowerCase())) {
            newRole = role
            break
          }
        }
      }

      // Check name pattern rules
      if (smartRules.namePatterns) {
        for (const [pattern, role] of Object.entries(smartRules.namePatterns)) {
          if (user.name.toLowerCase().includes(pattern.toLowerCase())) {
            newRole = role
            break
          }
        }
      }

      // Update role if it changed
      if (newRole !== user.role) {
        const { error: updateError } = await supabase
          .from('user_profiles')
          .update({ role: newRole })
          .eq('id', user.id)

        if (updateError) {
          results.skipped.push({
            email: user.email,
            error: 'Failed to update role'
          })
        } else {
          results.updated.push({
            email: user.email,
            oldRole: user.role,
            newRole: newRole
          })
        }
      } else {
        results.skipped.push({
          email: user.email,
          reason: 'Role already correct'
        })
      }
    }

    return NextResponse.json({
      success: true,
      results
    })

  } catch (error) {
    console.error('Smart roles error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
