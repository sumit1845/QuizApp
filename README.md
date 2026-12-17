# QuizMaster — Full-Stack Quiz Platform (TanStack Start + Supabase)

A complete student & teacher quiz portal built with **TanStack Start**, **TanStack Router**, **TanStack Query**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL + Auth + Row Level Security).

---

## Project Structure

```text
Project/
├── .env.example                     # Supabase environment template
├── package.json                     # Scripts & dependencies
├── tsconfig.json                    # TypeScript config
├── vite.config.ts                   # Vite + TanStack Start + Tailwind v4
├── supabase/
│   ├── schema.sql                   # Tables, triggers, RLS policies & leaderboard RPC
│   └── seed.sql                     # Optional sample quizzes & questions
└── src/
    ├── router.tsx                   # TanStack Router + QueryClient factory
    ├── server.ts                    # SSR server entry & error handling
    ├── start.ts                     # Request & CSRF middleware
    ├── styles.css                   # Tailwind v4 + OKLCH design tokens
    ├── routeTree.gen.ts             # Route manifest
    ├── lib/
    │   ├── supabase.ts              # Supabase client initialization
    │   ├── types.ts                 # TypeScript domain models
    │   ├── demo-store.ts            # Local fallback store when .env is not set
    │   ├── quiz-service.ts          # Unified Supabase / Demo data layer
    │   ├── error-capture.ts         # Server error capture helper
    │   └── error-page.ts            # HTML error page renderer
    ├── routes/
    │   ├── __root.tsx               # Root document & providers
    │   ├── index.tsx                # Sign-in / Sign-up landing page
    │   ├── student.dashboard.tsx
    │   ├── student.quizzes.tsx
    │   ├── student.attempts.tsx
    │   ├── student.leaderboard.tsx
    │   ├── student.profile.tsx
    │   ├── teacher.dashboard.tsx
    │   ├── teacher.create-quiz.tsx
    │   ├── teacher.add-questions.tsx
    │   ├── teacher.upload-questions.tsx
    │   ├── teacher.manage-quizzes.tsx
    │   └── teacher.results.tsx
    └── components/quizmaster/
        ├── quizmaster-context.tsx   # Auth & theme context
        ├── app-shell.tsx            # Sidebar & header shell
        ├── landing-view.tsx         # Auth & Demo Mode launcher
        ├── student-views.tsx        # Student dashboard, quiz runner & leaderboard
        ├── teacher-views.tsx        # Quiz builder, CSV/JSON upload & analytics
        └── quizmaster-ui.tsx        # Route dispatcher & role guards
```

---

## Step-by-Step Setup & Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Create & Configure Your Supabase Database
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** in your Supabase Dashboard.
3. Paste and run the contents of `supabase/schema.sql`. This creates:
   - `public.profiles` (linked 1:1 with `auth.users` via `handle_new_user` trigger)
   - `public.quizzes`
   - `public.questions`
   - `public.quiz_attempts`
   - Row Level Security (RLS) policies for students and teachers
   - `public.get_leaderboard()` RPC function
4. Copy `.env.example` to `.env` and fill in your keys from **Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

> **Note on Email Confirmation (Development):**  
> In Supabase **Authentication → Providers → Email**, you can disable *Confirm email* during local testing so newly registered accounts sign in immediately.

### 3. Start the Development Server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

### 4. Optional: Seed Sample Quizzes
1. Sign up once as a **Teacher** in the app (`/`).
2. In Supabase **SQL Editor**, run `supabase/seed.sql` to populate sample quizzes and questions.

---

## Useful Commands
- `npm run dev` — Start development server at `http://localhost:3000`
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — Build client and server bundles for production
- `npm run preview` — Preview the production build locally
