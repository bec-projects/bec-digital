# Resend Email Integration - Next Steps Guide

## ✅ What's Already Done

- ✅ Resend package installed
- ✅ Email templates created (`lib/email-templates.ts`)
- ✅ Invite API updated to send emails
- ✅ Frontend pages updated

## 🚀 Immediate Next Steps

### 1. Set Up Your Resend Account

1. **Sign up at [resend.com](https://resend.com)**
   - Create a free account (they offer 3,000 emails/month free)
   - Verify your email address

2. **Get Your API Key**
   - Go to [API Keys](https://resend.com/api-keys)
   - Click "Create API Key"
   - Give it a name (e.g., "BEC Production")
   - Copy the API key (starts with `re_`)

3. **Add to Environment Variables**
   - Create or update `.env.local` in your project root
   - Add these variables:

```env
# Resend Configuration
RESEND_API_KEY=re_your_actual_api_key_here
RESEND_FROM_EMAIL=onboarding@resend.dev
NEXT_PUBLIC_COMPANY_NAME=BEC Hardscape & Landscape
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 2. Test the Integration

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Test sending an invitation:**
   - Log in as an admin user
   - Go to `/admin/users` or `/settings`
   - Click "Invite New User"
   - Enter a test email address (use your own email for testing)
   - Submit the form

3. **Check the results:**
   - Check your email inbox for the invitation
   - Check the browser console for any errors
   - Check the server logs for email sending status

### 3. Verify Email Delivery

- Check your inbox (and spam folder)
- Click the invitation link
- Verify it redirects to `/auth/setup-password`
- Complete the password setup flow

## 🔧 Production Setup (Optional but Recommended)

### Set Up Custom Domain in Resend

For production, you'll want to use your own domain instead of `onboarding@resend.dev`:

1. **In Resend Dashboard:**
   - Go to "Domains"
   - Click "Add Domain"
   - Enter your domain (e.g., `yourcompany.com`)

2. **Add DNS Records:**
   - Resend will provide DNS records to add
   - Add them to your domain's DNS settings:
     - SPF record
     - DKIM records
     - DMARC record (optional but recommended)

3. **Verify Domain:**
   - Wait for DNS propagation (usually 5-15 minutes)
   - Resend will verify automatically

4. **Update Environment Variables:**
   ```env
   RESEND_FROM_EMAIL=noreply@yourcompany.com
   ```

## 📧 Additional Email Features You Might Want

### Password Reset Emails
Currently, password reset might be handled by Supabase. Consider adding Resend for:
- Custom branded password reset emails
- Better control over email content

### Welcome Emails
After a user sets up their password, send a welcome email:
- Instructions on how to use the system
- Links to helpful resources
- Contact information

### Notification Emails
Consider adding emails for:
- New project assignments
- Appointment reminders
- Important system notifications

## 🐛 Troubleshooting

### Email Not Sending?

1. **Check API Key:**
   - Verify `RESEND_API_KEY` is in `.env.local`
   - Restart your dev server after adding env vars
   - Check that the key starts with `re_`

2. **Check From Email:**
   - For testing: Use `onboarding@resend.dev`
   - For production: Use verified domain email

3. **Check Server Logs:**
   - Look for error messages in console
   - Check for "RESEND_API_KEY is not configured" message

4. **Check Resend Dashboard:**
   - Go to "Logs" in Resend dashboard
   - See if emails are being sent
   - Check for bounce/spam reports

### Email Going to Spam?

1. **Use a verified domain** (recommended for production)
2. **Add proper SPF/DKIM records**
3. **Avoid spam trigger words** in subject/content
4. **Warm up your domain** gradually if sending high volume

## 📝 Testing Checklist

- [ ] Resend API key added to `.env.local`
- [ ] Dev server restarted after adding env vars
- [ ] Test invitation sent successfully
- [ ] Email received in inbox
- [ ] Invitation link works
- [ ] Password setup completes successfully
- [ ] User can log in after setup

## 🎨 Customizing Email Templates

The email template is in `lib/email-templates.ts`. You can customize:
- Colors and branding
- Company name
- Email content
- Button styles

Feel free to modify the `generateInviteEmail()` function to match your brand!

## 📚 Resources

- [Resend Documentation](https://resend.com/docs)
- [Resend API Reference](https://resend.com/docs/api-reference)
- [Email Best Practices](https://resend.com/docs/best-practices)

