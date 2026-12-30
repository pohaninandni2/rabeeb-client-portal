# Rabeeb Codes Technologies — Client Management Portal

A modern, responsive, production-ready Client Management Portal built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Supabase**, **Recharts**, **Framer Motion**, **React Hook Form**, **Zod**, and **jsPDF**.

## Features Implemented

- **Admin Dashboard (`/`)**: Live KPI analytics cards (`Total Clients`, `Total Revenue`, `Active Projects`), interactive Recharts monthly revenue chart (`2025` / `2026`), recent projects table, responsive mobile navigation, skeleton loaders, Framer Motion animations, and persistent **Light / Dark mode toggle**.
- **Authentication & RBAC (`/login`, `/signup`, `/unauthorized`)**:
  - Supabase Auth with Email/Password and Google OAuth callback (`/auth/callback`).
  - Route protection middleware refreshing session cookies and redirecting unauthenticated requests to `/login`.
  - Server-side role checks (`admin` vs `client`) on pages (`/clients` redirects clients to `/unauthorized`) and every API route (`401` / `403`).
- **Client Management (`/clients`, Admin-only)**: Full CRUD powered by **React Hook Form + Zod**, server-side search by name/email, status filter, pagination, loading skeletons, and delete confirmation dialog.
- **Project Tracker Kanban Board (`/projects`)**: 4 columns (`To Do`, `In Progress`, `Review`, `Completed`) with drag & drop (admin-only), **optimistic UI updates with automatic rollback on failure**, priority badges, deadlines, and **real Supabase Storage file uploads** (`PDF`, `PNG`, `JPG`, `WEBP`, `TXT`, `DOCX`, max 5 MB).
- **Invoicing Module (`/invoices`)**: Saved invoice list (`Draft`, `Sent`, `Paid`), Create Invoice modal with dynamic line items, server-side subtotal/tax/total calculation, **inline status update (`PATCH`)**, delete with confirmation (`DELETE`), and **one-click PDF download** powered by `jsPDF`.
- **Real-time Notifications**: Live Supabase Realtime subscription on `public.notifications`, automatically triggered when:
  - A project's status changes (notifies the linked client + logs to `activity_logs`).
  - A new client signs up (database trigger notifies all admins).

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React, Framer Motion
- **Forms & Validation**: React Hook Form, `@hookform/resolvers`, Zod
- **Charts**: Recharts
- **PDF Generation**: jsPDF
- **Backend / Database / Auth / Storage / Realtime**: Supabase PostgreSQL + `@supabase/ssr` + Row Level Security

## Folder Structure

```text
rabeeb-client-portal/
├── app/
│   ├── api/
│   │   ├── clients/          # GET (search/filter/paginate), POST, PATCH, DELETE
│   │   ├── dashboard/        # Live KPI, chart & recent projects aggregation
│   │   ├── invoices/         # GET, POST, PATCH status, DELETE
│   │   └── projects/         # GET, POST, PATCH (+ notify), DELETE, upload (Storage)
│   ├── auth/                 # OAuth callback & POST signout
│   ├── clients/              # Admin-only Client Management page
│   ├── invoices/             # Invoices page (admin full, client read + PDF)
│   ├── login/                # Email/Password & Google sign-in
│   ├── projects/             # Kanban board (admin edit/DnD, client view)
│   ├── signup/               # Client signup (role locked to 'client')
│   ├── unauthorized/         # 403 Access Denied page
│   ├── layout.tsx            # Root layout + ThemeProvider
│   └── page.tsx              # Live Dashboard Overview
├── components/
│   ├── clients/              # ClientsManager (RHF + Zod)
│   ├── dashboard/            # Sidebar, Header, AnalyticsCards, RevenueChart, Table, Skeletons
│   ├── invoices/             # InvoicesManager (PDF + status PATCH/DELETE)
│   ├── notifications/        # NotificationBell (Supabase Realtime)
│   ├── projects/             # KanbanBoard (DnD + Storage upload)
│   └── theme/                # ThemeProvider & ThemeToggle
├── lib/
│   ├── auth/                 # Server-side session & role helper
│   ├── data/                 # Legacy sample data (kept separate, unused by live dashboard)
│   ├── pdf/                  # jsPDF invoice generator
│   ├── supabase/             # browser, server & middleware clients
│   ├── types/                # Dashboard UI types
│   └── validations/          # Zod schemas (client, project, invoice)
├── supabase/
│   └── migrations/
│       ├── 20261221000001_initial_schema.sql
│       └── 20261222000001_storage_and_notifications.sql
├── types/
│   └── database.ts           # PostgreSQL TypeScript interfaces
└── middleware.ts             # Route protection & cookie refresh
```

## Database Schema

- `profiles` — linked 1:1 with `auth.users`, role (`admin` | `client`), defaults to `client`
- `clients` — client accounts linked optionally to `profiles.id` (`user_id`)
- `projects` — linked to `clients`, Kanban status (`todo`, `in_progress`, `review`, `completed`), priority, deadline, `attachment_url`
- `invoices` — linked to `clients` & optional `projects`, unique `invoice_number`, subtotal, tax, total, status (`draft`, `sent`, `paid`)
- `invoice_items` — line items belonging to `invoices`
- `activity_logs` — audit trail for status changes and actions
- `notifications` — per-user real-time notifications (`supabase_realtime` enabled)

## Setup Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-key
   ```

3. **Apply Supabase SQL migrations** (in order) in **Supabase Dashboard → SQL Editor**:
   1. `supabase/migrations/20261221000001_initial_schema.sql`
   2. `supabase/migrations/20261222000001_storage_and_notifications.sql`
   3. `supabase/migrations/20261223000001_auto_create_client_on_signup.sql`
   4. `supabase/migrations/20261224000001_private_attachments_bucket.sql`

4. **Promote your first admin user**
   After signing up via `/signup`, run in SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@email.com';
   ```

5. **Run locally**
   ```bash
   npm run dev
   ```

## Authentication Assumption

- **Supabase Auth** (`@supabase/ssr`) is used instead of NextAuth.js so that authentication, PostgreSQL Row Level Security (RLS), Storage access policies, and Realtime subscriptions all share one unified session and identity layer. Both **Email/Password** and **Google OAuth** sign-in are supported.

## Security Notes

- Never commit `.env.local` or expose a Supabase `service_role` key in client code.
- New signups always default to `'client'` via trigger; non-admins cannot escalate their own role.
- All API routes validate sessions, roles, and Zod schemas server-side.
- File uploads use a **private** Supabase Storage bucket (`project-attachments`) with time-limited signed URLs, a 5 MB limit, MIME allowlist, and server-side magic-byte signature verification.
- Invoice totals are calculated strictly on the server and must be greater than `$0.00`.
- Client search sanitizes PostgREST filter syntax characters before querying.

## Demo Credentials

Both **Admin** and **Client** accounts sign in using the **same login page (`/login`)**; the app automatically redirects and enforces permissions based on the user's role in `public.profiles`.

- **Admin Account**: *(Provide demo admin email/password in your submission message — do not commit real passwords)*
- **Client Account**: *(Provide demo client email/password in your submission message — do not commit real passwords)*

## Known Limitations

- Google OAuth requires enabling the Google provider in Supabase Dashboard → Authentication → Providers.
- `middleware.ts` triggers a Next.js 16 deprecation notice recommending migration to `proxy.ts` in a future release.
- New SQL migration `20261222000001_storage_and_notifications.sql` must be executed in Supabase SQL Editor to enable the `project-attachments` bucket and signup notification trigger.
