/**
 * Email templates for the application
 */

export interface InviteEmailProps {
  name: string
  inviterName?: string
  invitationLink: string
  companyName?: string
}

/**
 * Generates HTML content for user invitation email
 */
export function generateInviteEmail({
  name,
  inviterName = 'The Team',
  invitationLink,
  companyName = 'BEC Hardscape & Landscape'
}: InviteEmailProps): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>You've been invited!</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #ffffff; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <h1 style="color: #1a1a1a; margin-bottom: 20px;">You've been invited!</h1>
    
    <p style="font-size: 16px; margin-bottom: 16px;">Hi ${name},</p>
    
    <p style="font-size: 16px; margin-bottom: 16px;">
      ${inviterName} has invited you to join ${companyName}. 
      Click the button below to set up your account and get started.
    </p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${invitationLink}" 
         style="display: inline-block; background-color: #0070f3; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 16px;">
        Set Up Your Account
      </a>
    </div>
    
    <p style="font-size: 14px; color: #666; margin-top: 30px; margin-bottom: 8px;">
      Or copy and paste this link into your browser:
    </p>
    <p style="font-size: 12px; color: #999; word-break: break-all; margin-bottom: 30px;">
      ${invitationLink}
    </p>
    
    <p style="font-size: 14px; color: #666; margin-top: 20px;">
      This invitation link will expire in 7 days.
    </p>
    
    <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 30px 0;">
    
    <p style="font-size: 12px; color: #999; margin: 0;">
      If you didn't expect this invitation, you can safely ignore this email.
    </p>
  </div>
</body>
</html>
  `.trim()
}

/**
 * Generates plain text version of invitation email
 */
export function generateInviteEmailText({
  name,
  inviterName = 'The Team',
  invitationLink,
  companyName = 'BEC Hardscape & Landscape'
}: InviteEmailProps): string {
  return `
Hi ${name},

${inviterName} has invited you to join ${companyName}. 

Click the link below to set up your account and get started:
${invitationLink}

This invitation link will expire in 7 days.

If you didn't expect this invitation, you can safely ignore this email.
  `.trim()
}

