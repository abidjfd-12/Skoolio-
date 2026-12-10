# Skoolio
**Smarter Schools. Simpler Management.**

Multi-tenant school ERP for schools, academies and learning centres. Launch defaults: Pakistan, PKR, English.

## Delivery status
- Prompt 1 / Phase 1: foundation scaffold, theme system, English i18n, school-aware formatters, reusable UI/chart primitives, and interactive component showcase.
- Prompt 1 / Phase 2: completed — five portal shells, role-based navigation, responsive desktop/mobile navigation, and demo dashboards for School Administration, Teacher, Student, Parent and Platform Super Admin.
- Both Prompt 1 phases are frontend-only. No backend, authentication, tenant authorization, payment integration or production data exists yet. Demo role switching is explicitly illustrative and does not enforce real permissions. Sign-out and school/branch switching are presentation-only controls until authentication and tenant management are implemented.

## Stack
React 18, Vite, strict TypeScript, Tailwind CSS, React Router, TanStack Query, Zustand, React Hook Form, Zod, Recharts, lucide-react, Framer Motion, i18next, Vitest and Testing Library.

## Structure
- `src/app`: providers and app entry views; `src/components/ui`: reusable primitives; `src/components/charts`: chart wrappers.
- `src/features`: future feature modules; `src/lib`: shared formatters; `src/i18n`: translations; `src/mocks`: isolated future demo data.
- `src/styles`: semantic theme tokens; `src/types`: shared contracts; `docs`: architecture; `supabase`: reserved for later prompts.

## Local commands
Requires Node.js 20+ and npm.
```bash
npm install
npm run dev
npm run type-check
npm run lint
npm test
npm run build
```

## Environment and secrets
Copy `.env.example` to `.env.local`. Only public browser values belong in `VITE_*` variables. Never commit secrets or service-role keys.

## Design and formatting
CSS variables in `src/styles/globals.css` own light/dark semantic tokens. Theme defaults to system preference. i18next starts with English. All school-aware currency, number, percent, date and time formatting is centralized in `src/lib/format.ts` and accepts a `SchoolSettings` object.

## Additions
- Introduced a typed school-settings contract so each tenant can later configure currency, locale, date format, timezone and language.
- Added five role-specific portal home screens, an admin dashboard with KPI cards and charts, and role-specific navigation groups.\n- Added a floating desktop sidebar, compact/tablet navigation, mobile bottom tabs and More sheet, mobile tab scroll restoration, Android/browser back handling, long-press quick actions, global search shortcut and demo-only role switcher.\n- Kept all portal sample records and dashboard metrics isolated in `src/mocks/portal.ts`.\n- Preserved the development-only `/dev/components` design-system showcase.
- Supabase folder remains intentionally empty; no fake connection status or credentials were added.

## Verification
A GitHub Actions workflow runs type-check, lint, unit tests and production build on pushes and pull requests. Prompt 1 / Phase 2 quality checks passed on commit `5b8354802cec8b105f3043d8195cf87dc61ee1cf`.\n\n`npm install` currently reports 10 dependency advisories (5 moderate, 3 high, 2 critical). They have not been force-upgraded because that could introduce breaking dependency changes; review and resolve them before production release. The production build also reports a large JavaScript chunk (~833 kB minified); code-splitting should be part of the later performance pass.