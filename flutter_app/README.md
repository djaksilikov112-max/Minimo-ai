# MINIMO Flutter Android

Native Flutter client for the existing MINIMO application.

- Existing Supabase project is reused: isyqbtokjwbiphjhowxj.
- Uses only the public publishable key; no service-role key is included.
- Does not create users or alter database tables.
- Reuses existing profiles, tasks, plan_items, memories, conversations, messages and existing Telegram Edge Functions.
- OTP sign-in sets shouldCreateUser=false to avoid accidentally creating a duplicate account.
- Use the email already linked to the existing MINIMO user. If the account still has a temporary @example.com address, bind and verify Gmail in the current web app before signing in here.
- Add minimo://login-callback/ to Supabase Authentication URL Configuration for email-link redirects.

The GitHub Actions workflow creates Android platform files and builds a release APK.
