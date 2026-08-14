# WASR Dashboard

**Web Application Security Recommendations Dashboard**

An interactive analytical platform built with **Next.js 14 App Router** + **Supabase SSR**, visualizing comparative vulnerability metrics across CMS platforms (WordPress, Joomla) and front-end frameworks (Foundation).

---

## Quick Start

```bash
# 1. Install dependencies (already done)
npm install

# 2. Run the development server
npm run dev
# → Open http://localhost:3000 (auto-redirects to /login)

# 3. Run unit tests
npm run test

# 4. Run E2E tests (requires Playwright browsers)
npm run playwright:install   # one-time setup
npm run test:e2e

# 5. Run the full CI test suite
npm run test:ci
```

---

## Environment Variables

Already configured in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://driabhvjjweqqnxxptmd.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

---

## Database Setup (Optional)

The dashboard works out of the box with **built-in seed data** (18 real vulnerabilities).

To use your own Supabase table:
1. Open the [Supabase SQL Editor](https://supabase.com/dashboard/project/driabhvjjweqqnxxptmd/sql)
2. Run the migration: `supabase/migrations/001_create_vulnerabilities.sql`
3. The dashboard will automatically use the remote data

---

## Architecture

```
app/
├── page.tsx              → Redirects to /dashboard
├── login/page.tsx        → Email/password authentication
└── dashboard/
    ├── layout.tsx        → Auth guard + navigation bar
    └── page.tsx          → Main WASR Dashboard (Server Component)

components/
├── VulnerabilityMatrix   → Sortable/filterable data table
├── PlatformChart         → Recharts bar + radar charts
├── RiskScoreCard         → KPI summary cards
├── SeverityBadge         → Color-coded severity indicator
├── MitigationPanel       → Expandable mitigation accordion
└── icons                 → Inline SVG icon components

lib/
├── riskCalculations.ts   → Risk formula engine
└── seedData.ts           → 18 real-world vulnerability records

utils/supabase/
├── server.ts             → SSR Supabase client
├── client.ts             → Browser Supabase client
└── middleware.ts         → Cookie-based session refresh
```

---

## Risk Formula (VAPT)

```
Risk Score    = Likelihood × Impact
Adjusted Risk = (Likelihood × Impact) ÷ Control_Effectiveness

Severity thresholds:
  Critical  → Adjusted Risk > 15
  High      → Adjusted Risk > 10
  Moderate  → Adjusted Risk > 5
  Low       → Adjusted Risk ≤ 5
```

All values use the **CVSS 1–5 scale** for Likelihood and Impact.  
Control Effectiveness ranges from `0.1` (no controls) to `1.0` (fully effective).

---

## Testing

| Script | Description |
|---|---|
| `npm test` | Run Vitest unit tests |
| `npm run test:unit` | Vitest with verbose output |
| `npm run test:unit:watch` | Vitest in watch mode |
| `npm run test:coverage` | Unit tests + v8 coverage report |
| `npm run test:e2e` | Playwright E2E (auto-starts dev server) |
| `npm run test:e2e:ui` | Playwright UI mode (interactive) |
| `npm run test:ci` | **Full CI suite: unit + E2E** |

### Unit tests cover:
- `calculateRiskScore()` — boundary values, range errors
- `calculateAdjustedRisk()` — formula accuracy, division-by-zero protection
- `classifySeverity()` — threshold classification
- `enrichVulnerability()` — field preservation + real seed data cases

### E2E tests cover:
- Unauthenticated `/dashboard` → redirects to `/login`
- Login form elements and validation
- Invalid credentials show error message
- Dashboard renders vulnerability matrix
- Adjusted risk values are displayed
- Cookie set after auth (middleware validation)

---

## Supabase Configuration

The exact Supabase client helpers from the specification:
- `utils/supabase/server.ts` — SSR server client with `getAll/setAll` cookie methods
- `utils/supabase/client.ts` — Browser client
- `utils/supabase/middleware.ts` — Session refresh middleware

Route protection is implemented in `middleware.ts`:
- `/dashboard/*` → requires authenticated session → redirects to `/login`
- `/login` (when authenticated) → redirects to `/dashboard`
