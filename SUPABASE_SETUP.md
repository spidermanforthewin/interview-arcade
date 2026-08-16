# Optional account and cloud-sync setup

The app is fully usable as a guest without a backend. Accounts are optional and exist only to restore a learner's progress after reinstalling the app or moving to a new phone.

## 1. Create the free PostgreSQL project

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard).
2. In its SQL Editor, run [the migration](supabase/migrations/20260808_create_user_progress.sql).
3. In **Authentication → Providers**, enable Email. Configure email confirmation for production; the app will ask users to verify before their first session when it is enabled.

The migration creates one `user_progress` row per authenticated user. Row Level Security means a signed-in user can only read or write a row where `user_id` equals their own `auth.uid()`.

### Full-library content platform

Also run [20260808_create_content_platform.sql](supabase/migrations/20260808_create_content_platform.sql). It creates the versioned pack catalogue and normalized per-question learning tables for the 5,000-unit library. The mobile client may read only published manifests; publish packs from protected CI or a server. Never add a Supabase `service_role` key to this app.

## 2. Configure Google sign-in

1. Create a Google OAuth **Web application** client in Google Cloud.
2. Add `https://<your-project-ref>.supabase.co/auth/v1/callback` as an authorized redirect URI in Google Cloud.
3. Copy the Google client ID and client secret to Supabase's Google provider configuration.
4. In Supabase **Authentication → URL Configuration**, add `interviewarcade://auth/callback` to the allowed redirect URLs.

For Expo Go testing, use the temporary redirect URL supplied by Expo/Supabase's social-auth guide as well. Use a development or production build for the reliable release experience.

## 3. Connect the mobile app

Copy `.env.example` to `.env`, then obtain the Project URL and Publishable key from Supabase's **Connect** panel:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

`EXPO_PUBLIC_` values are visible to the app. This is correct for the Supabase Project URL and Publishable key because the database is protected by RLS. Never add a Supabase `service_role` key, Google client secret, or database password to the app or this repository.

Restart Expo after changing `.env`:

```bash
npm start -- --clear
```

## What syncs

- Answered-question results and accuracy
- Session history and streak
- Last unfinished question
- Career Studio notes

When a guest signs in, local and cloud history are merged. Local attempts and notes take precedence if both devices updated the same item; the most recent history entries are retained.

## Production checklist

- Replace the placeholder Android package identifier in `app.json`.
- Build a development build to test Google OAuth, then test a signed production build.
- Publish a privacy policy explaining optional account data, sync, AdMob data practices, and deletion contact/process.
- Add an in-app account deletion flow and a verified web deletion route before Play Store launch if accounts are released.
