# OmniJobs (Job Scout v2) — Project Memory

## Project Overview

**Name:** Job Scout AI (OmniJobs)
**Stack:** Next.js 15, TypeScript, TailwindCSS, shadcn/ui, Framer Motion, Drizzle ORM, Neon Postgres, Clerk Auth
**Status:** Active development — connected to Neon PostgreSQL with real data on Search + Dashboard

---

## Completed Phases

### Phase 1 — Design System + Landing Page ✅

**Design System** (`src/app/globals.css`, `src/lib/animations.ts`)
- Brand color tokens (indigo/purple/fuchsia gradient)
- CSS-only Aurora background, glassmorphism, gradient borders, particle effects, grid background
- Custom scrollbar, smooth scroll, floating/pulse animations, shimmer loading
- 10 Framer Motion animation variants (fadeIn, scaleIn, stagger, cardHover)
- **10 shadcn/ui components**: Card, Input, Badge, Avatar, Separator, NavigationMenu, Sheet, Dialog, Tabs, Skeleton

**Landing Page Sections** (`src/components/landing/`)
- **Navbar** — Scroll-aware glass effect, animated mobile menu, Clerk auth controls (SignedIn/SignedOut)
- **Hero** — Aurora BG, search bar, trending searches, animated stats, dual CTAs
- **Stats Counter** — 4 animated counters using `useMotionValue` (counts up when scrolled into view)
- **Features** — 7 bento-grid cards with gradient icons, hover glow effects
- **How It Works** — Timeline with connecting line, step icons, section CTAs
- **AI Features** — 6 cards with badges, purple gradient theme, "AI Powered" tags
- **Testimonials** — 4 story cards with star ratings, gradient avatar initials
- **FAQ** — Native `<details>` accordion with Firefox fix, 7 questions
- **CTA** — Gradient banner with glow effects, dual CTAs
- **Footer** — 4-column link grid, social icons, year hydration fix

### Phase 2 — Clerk Authentication ✅

**Files:**
- `src/middleware.ts` — Route protection with Clerk (landing + auth + webhooks public; everything else protected)
- `src/app/sign-in/[[...sign-in]]/page.tsx` — Branded sign-in page with indigo gradient buttons, aurora BG
- `src/app/sign-up/[[...sign-up]]/page.tsx` — Same branding, redirects to `/onboarding` after signup
- `src/app/layout.tsx` — `ClerkProvider` inside `<body>` (correct per Clerk docs) with `@clerk/ui` shadcn theme
- `src/components/landing/navbar.tsx` — Auth-aware navbar with `SignedIn`, `SignedOut`, `SignInButton`, `SignUpButton`, `UserButton`
- `src/components/layout/user-menu.tsx` — Dropdown with profile/settings/sign-out using Clerk's `useUser`

**Key Config:**
- ClerkProvider placed inside `<body>` tag (not wrapping `<html>`)
- `@clerk/ui` installed with shadcn theme: `<ClerkProvider appearance={{ theme: shadcn }}>`
- Middleware includes `'/__clerk/:path*'` in matcher for Clerk proxy

### Phase 3 — App Shell (Authenticated Layout) ✅

**Files:**
- `src/app/(dashboard)/layout.tsx` — Shell combining sidebar + topnav + mobile drawer + AnimatePresence page transitions
- `src/app/(dashboard)/loading.tsx` — Skeleton loading during route transitions
- `src/components/layout/sidebar.tsx` — Collapsible (240px → 72px), animated active indicator with `layoutId`, tooltips in collapsed mode, scroll-aware glass effect, badge for alerts
- `src/components/layout/top-navigation.tsx` — Route-aware title, command palette trigger, theme toggle (sun/moon), notification dropdown (3 sample items), user menu
- `src/components/layout/command-palette.tsx` — Cmd+K shortcut, fuzzy search through all 9 pages, grouped results, keyboard navigation (shadcn Command component)
- `src/components/providers/theme-provider.tsx` — `next-themes` wrapper with dark mode default

**Dashboard Routes:**
- `/dashboard` — Real data from Neon (see Phase 6)
- `/search` — Real data from Neon (see Phase 6)
- `/companies` — Company listings with search + industry filters (real data)
- `/companies/[id]` — Company detail with header, open jobs, insights, similar companies
- `/saved` — Saved jobs page (real data via API)
- `/internships`, `/applications`, `/alerts`, `/profile`, `/settings` — Placeholders with EmptyState

**Proofing:**
- `ThemeProvider` at root layout (themes work on landing page too)
- `TooltipProvider` in dashboard layout
- `AnimatePresence` with fade transitions between page navigations
- Mobile drawer closes when tapping a nav link
- `suppressHydrationWarning` on `<html>` for next-themes compatibility

### Phase 4 — Search UI (Mock Data) ✅

**Files:** `src/components/search/`
- **SearchBar** — Large search bar with instant dropdown, trending suggestions, search history, keyboard navigation (↑↓→Enter/Esc)
- **SearchFilters** — Left sidebar with collapsible filter groups (Job Type, Location, Experience, Salary, Date Posted), mobile sheet drawer, active filter count badge, clear all
- **JobCard** — Company logo, title, company, location, salary, posted date, match score ring (green/amber/indigo), skills chips, save button, quick apply button, animated hover actions
- **SearchResults** — Skeleton loaders, empty states, initial state prompt, sort dropdown (match/newest/oldest/salary-high/salary-low), "Show More" pagination

### Phase 5 — Schema Expansion + Neon Setup ✅ *(Completed June 23, 2026)*

**Production Schema (10 tables on Neon PostgreSQL):**

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `users` | Clerk sync table | id (UUID), clerk_id (unique), email, name, avatar_url, role |
| `profiles` | User profiles | user_id (FK→users), education, experience_years, github/linkedin/portfolio URLs |
| `companies` | Company records | name, slug (unique), industry, size, hiring_trend, benefits, culture |
| `opportunities` | Jobs/internships/freelance | company_id (FK→companies), title, location_type, salary, type, experience, status |
| `skills` | Skill definitions | name (unique) |
| `opportunity_skills` | Junction table | (opportunity_id, skill_id) composite PK |
| `saved_jobs` | User saved/bookmarked jobs | user_id (text — Clerk ID), opportunity_id (FK→opportunities) |
| `applications` | Job applications | user_id (FK→users), opportunity_id (FK→opportunities), status, applied_at |
| `resumes` | Resume uploads | user_id (FK→users), file_url, parsed_text, education/experience/projects raw |
| `recommendations` | AI match scores | user_id (FK→users), opportunity_id (FK→opportunities), overall_score, skill/experience/education/location/interest scores |

**Infrastructure changes:**
- Migrated from local Docker PostgreSQL → **Neon serverless PostgreSQL**
- Migrations generated and applied: `npm run db:generate` → `npm run db:migrate` ✅
- Database seeded: 6 companies, 48 skills, 26 opportunities, 104 skill relations ✅
- `drizzle.config.ts` — Added `dotenv` loading with `override: true` for `.env.local`
- `src/db/index.ts` — Added `dotenv` loading with `override: true` for `.env.local`
- `.env.example` — Updated with Neon PostgreSQL URL template
- `src/db/schema/` stale directory — Deleted (all schema now in single `schema.ts`)
- `dotenv` package — Added as dependency

### Phase 6 — Search + Dashboard Connected to Neon ✅ *(Completed June 23, 2026)*

**Search page (`/search`):**
- Queries opportunities from Neon via `/api/opportunities/search` → `searchOpportunities()`
- **Filters:** `opportunity_type`, `location` (remote/hybrid/onsite), `experience`, `salary`, `date`, `company` (by name), `skills` (by name, ALL required matching)
- **Sorting:** `match` (relevance), `newest`, `oldest` (added), `salary-high`, `salary-low`
- **Pagination:** `pageSize=50` sent to API, "Show More" reveals cached results
- Sort state synced to URL params (persists on refresh)
- **No more mock/hardcoded data**

**Dashboard page (`/dashboard`):**
- New `src/lib/actions/dashboard.ts` — `getDashboardData()` server action
- **Recent Opportunities** — Latest 8 active jobs with skills, companies
- **Trending This Week** — Featured + recent (last 14 days) opportunities
- **Stats Cards** — Dynamic: active opportunities count, applications count, saved jobs count, profile strength (72% placeholder)
- **Activity Feed** — Shows recent stats summary (total opportunities, new postings, trending count)
- **Loading states** — Skeletons for all sections while data loads
- **Error state** — Error message with retry button

**`src/lib/actions/search.ts` enhancements:**
- Added `company?: string` filter — `ilike(companies.name, q)` 
- Added `skills?: string[]` filter — subquery via junction table requiring ALL skills match
- Added `oldest` sort option — `asc(opportunities.postedAt)`
- All Drizzle ORM type quirks documented with `as any` casts

**`src/components/search/search-results.tsx` enhancements:**
- Added `sort` and `onSortChange` external props (wired to search page state)
- Added "Oldest First" sort option
- Removed unused `useRouter` import

**`src/components/dashboard/stats-cards.tsx`:** 
- Now accepts `data?: StatsData` and `loading?: boolean` props
- Renders loading skeletons when data is undefined

---

## Database Schema (Current — 10 tables)

```
users ──┬── profiles (1:1)
         ├── applications
         ├── saved_jobs (Clerk text ID, not FK)
         ├── resumes
         └── recommendations

companies ──┬── opportunities
             └── company_intelligence (future)

opportunities ──┬── opportunity_skills ── skills
                 ├── saved_jobs
                 ├── applications
                 └── recommendations
```

## Server Actions

| File | Functions |
|------|-----------|
| `src/lib/actions/search.ts` | `searchOpportunities()` — Full-text search with filters (types, locations, experience, salary, date, company, skills), pagination, sorting (match/newest/oldest/salary-high/salary-low), skills join, match score computation |
| `src/lib/actions/companies.ts` | `getCompanies()`, `getCompany()`, `getCompanyJobs()`, `getCompanyIndustries()`, `getSimilarCompanies()` |
| `src/lib/actions/saved-jobs.ts` | `saveJob()`, `unsaveJob()`, `isJobSaved()`, `getSavedJobs()`, `getSavedJobIds()` |
| `src/lib/actions/dashboard.ts` | `getDashboardData()` — Recent (8), trending (6), saved count, applications count, total count |

## API Routes

| Route | Methods | Purpose |
|-------|---------|---------|
| `src/app/api/opportunities/search/route.ts` | GET | Search with query, types, locations, experience, salary, date, company, skills, sort, page, pageSize |
| `src/app/api/saved/route.ts` | GET | List saved jobs for current user |
| `src/app/api/saved/[id]/route.ts` | POST/DELETE | Save/unsave a job |

## Known TypeScript Issues (Drizzle ORM type limitations)

These are NOT bugs but Drizzle ORM's type system quirks that require `as any` casts:

1. **`search.ts`**, **`companies.ts`**, **`dashboard.ts`** — `and(...conditions) as any` — Drizzle's `.where()` expects `SQL<unknown>` but `and()` returns `SQL | undefined` (runtime-safe because conditions always has at least the status filter)
2. **`search.ts`** — `inArray(column, values as any[])` — Drizzle's enum column types require internal value type extraction
3. **`search.ts`** — `gte(...) as any`, `lte(...) as any` — Same inside map callbacks for experience/salary/date ranges
4. **`companies.ts`** — `conditions.push(or(...) as any)` — `or()` returns `SQL | undefined`
5. **`companies.ts`** — `query as any` then `.groupBy().orderBy()` — Chaining with conditional `.where()` requires explicit `any` typing

## State of Each Page

### Landing (`/`) — Fully functional
- 11 sections with animations, Clerk auth controls, responsive

### Dashboard (`/dashboard`) — Real data from Neon ✅
- Welcome header with time-aware greeting
- Stats cards with real counts (total opportunities, saved jobs, applications, profile strength)
- Recent Opportunities grid from DB (latest 6)
- Trending This Week section from DB (last 14 days, featured first)
- Activity feed with real summary stats

### Search (`/search`) — Real data from Neon ✅
- Calls `/api/opportunities/search` with debounce
- Filters: types, locations, experience, salary, date, company, skills (all URL params)
- Pagination: 50 per page, "Show More" button (cached reveal)
- Sort: match, newest, oldest, salary-high, salary-low (URL synced)
- Saved job state: fetches from `/api/saved` on mount, optimistic updates on save toggle
- URL sync: query and sort reflected in URL params

### Companies (`/companies`) — Real data via server actions
- Calls `getCompanies()` server action on mount
- Industry filter chips from `getCompanyIndustries()`
- Loading skeletons, empty state

### Company Detail (`/companies/[id]`) — Real data via server actions
- Calls `getCompany(slug)`, `getCompanyJobs()`, `getSimilarCompanies()`
- Uses `use()` from React for Next.js 15 params unwrapping
- Loading/not-found states

### Saved Jobs (`/saved`) — Real data via API
- Fetches from `/api/saved`, transforms to `JobCardData` format
- Optimistic removal on unsave
- Loading skeleton, empty state with guidance
- Match score defaults to 80

### Placeholder Pages — Skeleton content
- `/internships` — Empty state
- `/applications` — Empty state
- `/alerts` — Empty state
- `/profile` — Empty state
- `/settings` — Empty state

## Package Dependencies

**Key runtime:** `next`, `react`, `drizzle-orm`, `@neondatabase/serverless`, `@clerk/nextjs`, `@clerk/ui`, `framer-motion`, `lucide-react`, `next-themes`, `zod`, `zustand`, `cmdk`, `postgres`, `dotenv`

**Planned but not yet used:** `bullmq` + `ioredis` (background jobs), `meilisearch` (full-text search), `@qdrant/js-client-rest` (vector search), BullMQ/Redis

**Dev:** `drizzle-kit`, `typescript`, `tailwindcss`, `eslint`

## File Structure (TS/TSX files, count updated)

```text
src/
├── app/
│   ├── (dashboard)/
│   │   ├── alerts/page.tsx               # Placeholder
│   │   ├── applications/page.tsx          # Placeholder
│   │   ├── companies/
│   │   │   ├── page.tsx                   # Real data
│   │   │   └── [id]/page.tsx              # Real data
│   │   ├── dashboard/page.tsx             # Real data from Neon ✅
│   │   ├── internships/page.tsx           # Placeholder
│   │   ├── layout.tsx                     # App shell
│   │   ├── loading.tsx                    # Skeleton
│   │   ├── profile/page.tsx               # Placeholder
│   │   ├── saved/page.tsx                 # Real data
│   │   ├── search/page.tsx                # Real data from Neon ✅
│   │   └── settings/page.tsx              # Placeholder
│   ├── api/
│   │   ├── opportunities/search/route.ts  # Search with filters + sort
│   │   └── saved/
│   │       ├── route.ts                   # GET saved jobs
│   │       └── [id]/route.ts              # POST/DELETE save/unsave
│   ├── fonts/
│   ├── sign-in/[[...sign-in]]/page.tsx
│   ├── sign-up/[[...sign-up]]/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                           # Landing page
├── components/
│   ├── companies/                         # CompanyHeader, CompanyJobs, CompanyInsights
│   ├── dashboard/                         # StatsCards (dynamic props), WelcomeHeader
│   ├── landing/                           # 11 components
│   ├── layout/                            # Sidebar, TopNavigation, CommandPalette, UserMenu
│   ├── providers/                         # ThemeProvider
│   ├── search/                            # SearchBar, SearchFilters, SearchResults, JobCard
│   ├── shared/                            # EmptyState, LoadingScreen, PageHeader
│   └── ui/                                # 14 shadcn/ui components
├── config/index.ts
├── db/
│   ├── index.ts                           # DB connection with dotenv override
│   ├── schema.ts                          # 10 tables (combined)
│   ├── seed.ts                            # Seeds 6 companies, 48 skills, 26 opportunities
│   └── migrations/                        # Generated migration SQL
├── lib/
│   ├── actions/
│   │   ├── dashboard.ts                   # NEW — getDashboardData() server action
│   │   ├── search.ts                      # Enhanced with company/skills filters, oldest sort
│   │   ├── companies.ts                   # Company server actions
│   │   └── saved-jobs.ts                  # Saved jobs server actions
│   ├── animations.ts
│   └── utils.ts
├── middleware.ts
```

## Next Priority Features

### 🟡 Phase 7 — Onboarding Flow

Build the multi-step onboarding wizard for new users after signup (`/onboarding`):
- Step 1: Basic info (education, graduation year, experience)
- Step 2: Interests selection (interest areas)
- Step 3: Tech preferences (skills with proficiency)
- Step 4: Job preferences (opportunity types, locations, salary)
- Step 5: Resume upload (file upload + AI parsing)

### 🟡 Phase 8 — Applications Tracking

- Apply workflow: "Quick Apply" button → application flow
- Status tracking: Not Applied → Applied → Interview → Rejected → Offer
- Application list page with status filters

### 🟡 Phase 9 — AI Matching Engine

- Resume skill extraction (Gemini API)
- Match score calculation against opportunities
- Skill gap analysis + learning roadmap generation
- Qdrant vector search for semantic matching

### 🟡 Phase 10 — Job Alerts

- Background jobs with BullMQ + Redis
- Email/notification when new matching opportunities appear
- Scheduled match recalculation

### 🟡 Phase 11 — Meilisearch Integration

- Replace PostgreSQL `ilike` search with Meilisearch full-text search
- Better relevance ranking, typo tolerance, faceted search

### ⚪ Nice-to-Have

- Company/skills filter UI in SearchFilters component
- User-specific applications count in dashboard (needs user UUID lookup)
- Skills filter case-insensitive matching
- Profile strength calculation based on real profile completeness
- Global keyboard shortcuts (g+d, g+s, g+c, etc.)
- Accessibility audit
- Unit tests for server actions
- E2E tests with Playwright
- Docker Compose for local dev (config exists)
- Rate limiting (config in place)
- Clerk webhook to sync users into `users` table

## Architecture Decisions

1. **Server Actions vs API Routes**: Hybrid approach — Server Actions for direct component data fetching (dashboard, companies), API routes for debounced search. Saved jobs uses API routes for GET and Server Actions for mutations.

2. **Drizzle ORM over Prisma**: Lighter, SQL-like, better edge/Neon support. Type system quirks require `as any` casts for `and()`, `or()`, `inArray()` — documented as known patterns.

3. **Neon over Supabase**: Pure Postgres with branching and bottomless storage. No need for Supabase's BaaS features since we use Clerk for auth.

4. **Dotenv loading pattern**: Both `drizzle.config.ts` and `src/db/index.ts` load `.env.local` with `override: true` to handle pre-existing shell env vars.

5. **Clerk ID as text in `savedJobs`**: `savedJobs.userId` stores Clerk text IDs directly (not FK to `users.id`) to avoid UUID lookup on every save/unsave operation.

6. **Dashboard data via server action**: `getDashboardData()` is called from a client component via `useEffect` — matches the pattern used by Companies page.

## File Count: ~86 TypeScript/TSX files across the project
