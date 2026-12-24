# Supabase Integration Guide — WanderLust Project

This project is connected directly to your live **WanderLust** Supabase project (`eu-west-1`).

## 1. Environment Configuration

Copy `.env.example` to `.env.local` (never commit `.env.local`):

```env
VITE_SUPABASE_URL=https://jrqamvqjvgrawmcezeax.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_ADMIN_CONTACT_EMAIL=concierge@spherelust.travel
VITE_SUPPORT_WHATSAPP=919876543210
```

> Only the **Project URL** and **Publishable Key** (`sb_publishable_...`) belong in frontend code. Never expose a secret key (`sb_secret_...`) or `service_role` key in the browser.

## 2. Database Migrations

Migrations are stored in `supabase/migrations/`:

1. `001_initial_schema.sql` — Creates `private` schema, enums, all 10 tables (`profiles`, `countries`, `destinations`, `hotels`, `tour_packages`, `flights`, `enquiries`, `enquiry_notes`, `saved_destinations`, `saved_tours`), triggers, `private.is_admin()`, explicit Data API grants, and Row Level Security policies.
2. `002_seed_catalog.sql` — Seeds 8 countries, 8 destinations, 40 verified hotels, 16 tour packages, and 24 flight options.

To apply manually on a fresh database:
- Open Supabase Dashboard → **SQL Editor** and run `001_initial_schema.sql` then `002_seed_catalog.sql`, **or**
- Use the Supabase CLI: `supabase db push` (after `supabase link --project-ref jrqamvqjvgrawmcezeax`).

## 3. Security Model & Admin Promotion

- Row Level Security (RLS) is enabled on every table in `public`.
- Admin privileges are verified server-side by `private.is_admin()` inside the **non-exposed `private` schema** (checking `public.profiles.role = 'admin'`).
- Column-level grants revoke `UPDATE (role)` from `anon` and `authenticated`, and trigger `private.prevent_role_escalation()` blocks unauthorized role changes.
- Guest (`anon`) users may **only** `INSERT` new enquiries with `status = 'new'` and `user_id IS NULL`. They cannot `SELECT`, `UPDATE`, or `DELETE` any enquiry.

To promote a registered user to Administrator, run in the **Supabase SQL Editor**:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

## 4. Enable Google OAuth & Redirect URLs

In Supabase Dashboard:
1. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:5173` (or your production domain)
   - Additional Redirect URLs:
     - `http://localhost:5173/**`
     - `http://127.0.0.1:5173/**`
2. **Authentication → Providers → Google**: enable Google and paste your Google OAuth Client ID and Secret.
3. **Authentication → Providers → Email**: "Confirm email" is enabled by default for hosted projects (verifies emails on signup).

## 5. Edge Functions (Optional Email Notifications)

Deploy `supabase/functions/submit-enquiry` and `supabase/functions/admin-verify` after setting `RESEND_API_KEY`, `ADMIN_NOTIFICATION_EMAIL`, and `FROM_EMAIL` secrets in Supabase Dashboard → **Edge Functions → Secrets**.
