# GetItDone – Errand Marketplace

A web app where customers post errands, **admin-verified runners** accept and complete them, customers follow the runner's progress live, and payment is made through **M-Pesa**.

- **Frontend:** React + Vite + TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Supabase (PostgreSQL database, Auth, Storage, Realtime, Edge Functions)
- **Roles:** `user` (customer), `runner`, `admin`

---

## 1. How to run the backend

There is **no separate server to start**. The backend is hosted by Supabase, so "running" it means setting up a Supabase project once and then running the frontend.

1. **Create a project** at [supabase.com](https://supabase.com).
2. **Create the database.** Run every file in `supabase/migrations/` in date order, either in the dashboard (SQL Editor) or with the CLI:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```
3. **Deploy the Edge Functions** (M-Pesa payments) and set their secrets:
   ```bash
   npx supabase functions deploy mpesa-stk-push
   npx supabase functions deploy mpesa-callback
   npx supabase secrets set MPESA_CONSUMER_KEY=... MPESA_CONSUMER_SECRET=... MPESA_SHORTCODE=... MPESA_PASSKEY=...
   ```
   `mpesa-callback` must have JWT verification turned off (set in `supabase/config.toml`), because Safaricom calls it without a login token. The code uses the Safaricom **sandbox**.
4. **Run the frontend:**
   ```bash
   npm install
   cp .env.example .env     # then fill in your Supabase URL and anon key
   npm run dev
   ```
5. **Create an admin:** sign up, then add a row with `role = 'admin'` for that user in the `user_roles` table.

## 2. Database used

**Supabase PostgreSQL**, with Row Level Security (RLS) on every table.

| Table | Purpose |
|---|---|
| `profiles` | Name, phone and ID details of each user |
| `user_roles` | Role of each user (`user`, `runner`, `admin`) |
| `errands` | Errands, status, assigned runner, tracking stage |
| `payments` | M-Pesa payments and their status |
| `runner_verifications` | Runner applications reviewed by the admin |

Other parts: private storage bucket `runner-documents` (runner ID photos), helper functions `has_role()` and `is_verified_runner()`, and Realtime on `errands` for live tracking.

## 3. API endpoint for the statistics

The app has no custom server routes. Supabase generates a REST API (PostgREST) from the tables at:

```
https://<project-ref>.supabase.co/rest/v1/
```

Every request carries the headers `apikey: <anon key>` and `Authorization: Bearer <user's login token>`. The dashboards use these endpoints:

| Dashboard | Statistic | Request |
|---|---|---|
| Admin | Total users | `HEAD /rest/v1/profiles?select=*` with `Prefer: count=exact` |
| Admin | Total errands | `HEAD /rest/v1/errands?select=*` with `Prefer: count=exact` |
| Admin | Transactions and revenue | `GET /rest/v1/payments?select=amount&status=eq.completed` |
| Runner | Accepted / in progress / completed | `GET /rest/v1/errands?select=status,budget&runner_id=eq.<runner-id>` |
| Runner | Total earned | `GET /rest/v1/payments?select=amount&payee_id=eq.<runner-id>&status=eq.completed` |
| Customer | Own errands and payments | `GET /rest/v1/errands?select=status,budget` and `GET /rest/v1/payments?select=amount,status` (RLS limits rows to the user's own) |

## 4. How the backend retrieves the statistics

1. A dashboard page (`AdminDashboard.tsx`, `RunnerDashboard.tsx`, `UserDashboard.tsx`) calls the Supabase client in `src/integrations/supabase/client.ts`, for example `supabase.from("payments").select("amount").eq("status", "completed")`.
2. The client sends the request over HTTPS to the Supabase REST API, including the user's login token.
3. PostgREST turns it into a SQL `SELECT` on PostgreSQL.
4. **RLS policies filter the rows** using the token: an admin sees all rows, a runner or customer sees only their own. This is enforced in the database, not in the frontend.
5. Postgres returns the result as JSON (or only a row count for `count=exact` requests), and the page computes the figures: counts come from the row count, **revenue** is the sum of `amount` over payments with `status = 'completed'`, and runner counts filter errands by `status`.

A payment becomes `completed` only when Safaricom calls the `mpesa-callback` Edge Function, which updates the `payments` row. Revenue and "Total Earned" therefore count confirmed payments only.

---

## Project structure

```
src/pages/        customer, runner and admin pages (incl. runner verification)
src/components/   shared UI, route guards, errand progress tracker
supabase/migrations/   database schema and security rules
supabase/functions/    M-Pesa Edge Functions
```
