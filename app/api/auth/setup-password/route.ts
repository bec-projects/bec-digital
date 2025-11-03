import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

// POST /api/auth/setup-password - Setup password for invited user
export async function POST(request: NextRequest) {
  try {
    const { email, password, token } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const supabase = await createClient()

    // If we have a token, use it to verify the invitation
    if (token) {
      const { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: 'invite'
      })

      if (verifyError || !verifyData.user) {
        return NextResponse.json({ error: 'Invalid or expired invitation link' }, { status: 400 })
      }

      // Update the user's password
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        verifyData.user.id,
        { password: password }
      )

      if (updateError) {
        console.error('Password update error:', updateError)
        return NextResponse.json({ error: 'Failed to update password' }, { status: 500 })
      }

      // Update user metadata to mark as setup complete
      const { error: metadataError } = await supabase.auth.admin.updateUserById(
        verifyData.user.id,
        { 
          user_metadata: { 
            invitation_status: 'completed',
            password_setup_at: new Date().toISOString()
          }
        }
      )

      if (metadataError) {
        console.error('Metadata update error:', metadataError)
      }

      return NextResponse.json({
        success: true,
        message: 'Password setup completed successfully'
      })
    }

    // Fallback: try to find user by email and update password
    const { data: userData, error: userError } = await supabase.auth.admin.getUserByEmail(email)
    
    if (userError || !userData.user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if user has pending invitation
    const userMetadata = userData.user.user_metadata
    if (userMetadata?.invitation_status !== 'pending') {
      return NextResponse.json({ error: 'User is not in pending invitation status' }, { status: 400 })
    }

    // Update the user's password
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      userData.user.id,
      { password: password }
    )

    if (updateError) {
      console.error('Password update error:', updateError)
      return NextResponse.json({ error: 'Failed to update password' }, { status: 500 })
    }

    // Update user metadata
    const { error: metadataError } = await supabase.auth.admin.updateUserById(
      userData.user.id,
      { 
        user_metadata: { 
          invitation_status: 'completed',
          password_setup_at: new Date().toISOString()
        }
      }
    )

    if (metadataError) {
      console.error('Metadata update error:', metadataError)
    }

    return NextResponse.json({
      success: true,
      message: 'Password setup completed successfully'
    })

  } catch (error) {
    console.error('Password setup error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
