# Database Setup Guide (Supabase)

## 1. Apply the Migration

The schema and Row Level Security (RLS) migration is located at:

```
supabase/migrations/20261221000001_initial_schema.sql
```

To apply it manually in your Supabase project:

1. Open your Supabase Dashboard: `https://supabase.com/dashboard`
2. Select your project (`hhjroavsolfuhudjxlct`).
3. Go to **SQL Editor** in the left sidebar.
4. Click **New query**.
5. Copy the entire contents of `supabase/migrations/20261221000001_initial_schema.sql` and paste it into the editor.
6. Click **Run** to execute the migration.

## 2. Verify Tables & RLS

After running the migration:
- Open **Table Editor** and confirm these 7 tables exist:
  `profiles`, `clients`, `projects`, `invoices`, `invoice_items`, `activity_logs`, `notifications`.
- Open **Authentication → Policies** and verify **RLS is enabled** on every table.

## 3. Assigning the First Admin (After Auth Is Implemented)

All new signups default to the `client` role automatically via the `on_auth_user_created` trigger.
To promote your first user to `admin`, run this once in the **SQL Editor** (replace the email with your registered user's email):

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin@yourdomain.com';
```

> Never put a service-role key or database password in client code or commit `.env.local` to Git.
