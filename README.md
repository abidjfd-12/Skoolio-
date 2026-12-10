# Skoolio
**Smarter Schools. Simpler Management.**

Multi-tenant school ERP for schools, academies and learning centres. Launch defaults: Pakistan, PKR, English.

## Delivery status
- Prompt 1 / Phase 1: foundation scaffold, theme system, English i18n, school-aware formatters, reusable UI/chart primitives, and interactive component showcase.
- Prompt 1 / Phase 2: portal shells and dashboard UI — not started.
- No backend, authentication, tenant authorization, payment integration or production data exists in this phase. No UI claims a live integration.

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
- Added a simple foundation landing view so the initial scaffold has a clear entry point before Phase 2.
- Supabase folder remains intentionally empty; no fake connection status or credentials were added.

## Verification
A GitHub Actions workflow runs type-check, lint, tests and production build on pushes and pull requests. Do not treat a commit as verified until its workflow run reports success.