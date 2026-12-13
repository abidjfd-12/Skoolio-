# Foundation architecture

The current phase is UI foundation only: no authenticated identity, tenant context, database client, payment integration or permission enforcement.

Future demo records belong only in `src/mocks` and are consumed through feature hooks, never imported directly by UI components. Later Supabase queries can replace those hooks.

All display formatting uses `src/lib/format.ts`. School settings own currency, locale, date order, timezone and language. Theme preferences are local UI state, not authorization. The current IndexedDB demo rechecks role and school scope in its local service layer, but this is not a security boundary. A production backend must implement server-side tenant and role checks; hiding a control is never security.

CSS custom properties define semantic light/dark tokens. i18next starts with English. Logical CSS properties are used for layout direction readiness.
## Current demo-stage architecture (Prompts 2–3)
The working path is UI → TanStack Query hooks → `src/api` → Zod-validated `src/services` → repository interfaces → Dexie tables. Shared pure rules live in `src/shared`. UI components do not import Dexie. All new records include `id`, `schoolId`, timestamps and creator metadata. Browser demo permissions are rechecked by services but are not a production security boundary.
