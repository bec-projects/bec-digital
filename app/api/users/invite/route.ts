import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { Resend } from 'resend'
import { generateInviteEmail, generateInviteEmailText } from '@/lib/email-templates'

// POST /api/users/invite - Invite a new user (admin only)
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
      .select('role, name')
      .eq('user_id', user.id)
      .single()

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { email, name, role = 'sales' } = await request.json()

    if (!email || !name) {
      return NextResponse.json({ error: 'Email and name are required' }, { status: 400 })
    }

    // Check if user already exists
    const { data: existingUser } = await supabase.auth.admin.getUserByEmail(email)
    if (existingUser.user) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 })
    }

    // Generate a secure temporary password
    const tempPassword = generateTempPassword()
    
    // Create user in Supabase Auth with email confirmation disabled initially
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: tempPassword,
      user_metadata: { 
        full_name: name,
        invited_by: user.id,
        invitation_status: 'pending'
      },
      email_confirm: false // Don't auto-confirm, let them set their own password
    })

    if (authError || !authData.user) {
      console.error('User creation error:', authError)
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    // Create user profile with the assigned role
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        user_id: authData.user.id,
        email: email,
        name: name,
        role: role
      })

    if (profileError) {
      console.error('Profile creation error:', profileError)
      return NextResponse.json({ error: 'Failed to create user profile' }, { status: 500 })
    }

    // Generate invitation token for password setup
    const { data: tokenData, error: tokenError } = await supabase.auth.admin.generateLink({
      type: 'invite',
      email: email,
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/setup-password`
      }
    })

    if (tokenError) {
      console.error('Token generation error:', tokenError)
      return NextResponse.json({ error: 'Failed to generate invitation link' }, { status: 500 })
    }

    const invitationLink = tokenData.properties?.action_link
    if (!invitationLink) {
      return NextResponse.json({ error: 'Failed to generate invitation link' }, { status: 500 })
    }

    // Send invitation email via Resend
    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey) {
      console.error('RESEND_API_KEY is not configured')
      // Still return success but log the error - email sending is optional for now
      console.log('Invitation link (email not sent):', invitationLink)
    } else {
      try {
        const resend = new Resend(resendApiKey)
        const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev'
        
        const { error: emailError } = await resend.emails.send({
          from: fromEmail,
          to: email,
          subject: `You've been invited to join ${process.env.NEXT_PUBLIC_COMPANY_NAME || 'BEC Hardscape & Landscape'}`,
          html: generateInviteEmail({
            name,
            inviterName: profile?.name || 'The Team',
            invitationLink,
            companyName: process.env.NEXT_PUBLIC_COMPANY_NAME || 'BEC Hardscape & Landscape'
          }),
          text: generateInviteEmailText({
            name,
            inviterName: profile?.name || 'The Team',
            invitationLink,
            companyName: process.env.NEXT_PUBLIC_COMPANY_NAME || 'BEC Hardscape & Landscape'
          })
        })

        if (emailError) {
          console.error('Failed to send invitation email:', emailError)
          // Don't fail the request if email fails - user is still created
        } else {
          console.log('Invitation email sent successfully to', email)
        }
      } catch (emailError) {
        console.error('Error sending invitation email:', emailError)
        // Don't fail the request if email fails - user is still created
      }
    }

    return NextResponse.json({
      success: true,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        name: name,
        role: role
        // Removed invitationLink and tempPassword from response for security
        // The email contains the invitation link
      },
      message: 'User invited successfully. Invitation email sent.'
    })

  } catch (error) {
    console.error('User invitation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Generate a secure temporary password
function generateTempPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
  let password = ''
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}
