# Real backend implementation map

## Current state — Prompt 5 Phase 1 in progress

The project now contains a versioned Supabase platform-core schema and local Auth/RPC foundation. This is verified against a local Supabase stack in GitHub Actions, not a hosted project. `VITE_DATA_MODE=demo` remains the default, so the Prompt 1–4 browser demo continues to run without Supabase credentials.

### Platform core now present
- `profiles`, `schools`, `school_settings`, `branches`, `platform_admins`, `roles`, `permissions`, `role_permissions`, `memberships`, `invitations`, `support_access_grants`, and `audit_logs`.
- RLS is enabled on every core table. Profiles have self-only policies; other tenant tables intentionally have no allow policies yet and remain closed until Phase 2 adds live permission helpers.
- RPCs: `register_school`, `list_pending_schools`, `approve_school`, `reject_school`, `get_my_school_status`, and `get_my_memberships`.
- Eleven school system roles are seeded from the existing demo permission model. Platform Super Admin is a separate `platform_admins` record, never a school role.
- Supabase-mode authentication shell supports login, school registration, verification notice, forgot/reset password and pending/suspended/rejected status. Local auth mail is captured by Mailpit. Production email delivery is not configured.
- Typed browser client uses only `VITE_SUPABASE_PUBLISHABLE_KEY`; service-role credentials are reserved for local CI test code and must never enter frontend bundles.

## Current demo areas and future real tables

| Current demo area | Production data model | Required server/database controls |
|---|---|---|
| Schools, users, memberships, roles | Existing platform-core tables above | Live membership and permission checks; tenant RLS; owner bootstrap; no client role elevation. |
| School settings and subscription | `school_settings`, later `school_subscriptions`, `plans`, `plan_modules` | Owner/admin policies; platform-only plan writes; suspended-school status restriction. |
| Students, staff, classes, attendance, timetable, homework | Prompt 6 relational entities | Tenant RLS plus assigned-teacher, linked-parent and own-student record scopes. |
| Fees, payroll, exams, library, transport, inventory, events, storage | Prompt 7 relational entities | Tenant RLS, transaction boundaries, immutable financial history and storage policies. |
| Reports and exports | Prompt 8 read-only SQL views/report endpoints | Tenant-scoped aggregates; role-based row/column access; export authorization. |
| Invitations, support access and audit | Core tables exist; full policy/RPC engine is Phase 2 | Hashed single-use tokens, live permission caps, owner-approved time-boxed read-only support and append-only audit. |

## Data mode and repository boundary
- `VITE_DATA_MODE=demo` is the default; demo mode continues to use Dexie/IndexedDB.
- A generic repository adapter factory is present, but the repository interfaces described in the earlier project plan were not found in the current repository tree. Same-interface Dexie/Supabase implementations are therefore not yet complete.
- Supabase mode currently routes to the Auth/status shell. Module repositories and explicit per-module demo-data badges remain to be completed before the portals are enabled against mixed data sources.
- No module data tables are introduced in Prompt 5 Phase 1.

## Security boundary
- Browser-supplied school IDs, user IDs and role IDs are not accepted as authorization proof. Registration derives the actor from `auth.uid()`; platform decisions check the separate `platform_admins` table.
- All core tables have RLS enabled. No policy means no access. Tenant data remains inaccessible until Phase 2 adds the live permission helpers and school-active gate.
- Permissions are seeded from `src/shared/permissions.ts`; the browser does not receive a service-role key.
- The support-grant table exists, but scoped support use, invitation flows, custom role escalation protection and immutable audit enforcement are Phase 2 work.
- No email provider, SMS, WhatsApp, payment gateway, calendar sync, storage integration or other external integration is configured.
