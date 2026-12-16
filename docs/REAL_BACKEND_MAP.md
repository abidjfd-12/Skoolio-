# Real backend implementation map

## Current state — Prompt 5 Phase 1 complete

The platform-core schema, local Supabase Auth flow and school registration/approval foundation are implemented and verified on the Supabase local stack in GitHub Actions. This is not a hosted-project or physical-device certification. `VITE_DATA_MODE=demo` remains the default and the Prompt 1–4 demo continues to work without Supabase credentials.

### Platform core
- Tables: `profiles`, `schools`, `school_settings`, `branches`, `platform_admins`, `roles`, `permissions`, `role_permissions`, `memberships`, `invitations`, `support_access_grants`, and `audit_logs`.
- RLS is enabled on every core table. Profiles have self-only policies. Tenant tables have no broad allow policies yet and remain deny-by-default until Phase 2 installs the live permission helpers and active-school policies.
- RPCs: `register_school`, `list_pending_schools`, `approve_school`, `reject_school`, `get_my_school_status`, and `get_my_memberships`.
- Eleven school system roles are seeded from the demo permission source. Platform Super Admin is a separate `platform_admins` record, never a school role.
- Permission catalog: 217 keys and 471 default role assignments. CI regenerates SQL from `src/shared/permissions.ts` and fails if committed generated SQL/migration drifts.
- Auth shell: Login, Register School, Verify Email notice, Forgot Password, Reset Password, and pending/suspended/rejected status pages. Supabase session refresh and logout are wired. Local Auth mail is captured by Mailpit; production email is deferred to Prompt 9.

## Data mode and repository boundary
- `VITE_DATA_MODE=demo` is the default; demo mode continues to use the existing Dexie/IndexedDB engine.
- `PlatformRepository` is the shared platform-core contract. The demo adapter reads the Dexie stores; the Supabase adapter uses typed RPCs. The factory selects the adapter from `VITE_DATA_MODE`.
- In Supabase mode, the app routes to the Auth/status shell. Module data tables and module repositories are intentionally not introduced in Prompt 5. No demo module data is shown alongside a real school in this stage; later prompts will add module-specific real repositories and explicit demo-data labels for unmigrated areas.
- No module data tables are introduced in Prompt 5.

## Future module data
| Current demo area | Production data model | Required controls |
|---|---|---|
| Students, staff, classes, attendance, timetable, homework | Prompt 6 relational entities | Tenant RLS plus assigned-teacher, linked-parent and own-student record scopes. |
| Fees, payroll, exams, library, transport, inventory, events, storage | Prompt 7 relational entities | Tenant RLS, transaction boundaries, immutable financial history and storage policies. |
| Reports and exports | Prompt 8 read-only views/report endpoints | Tenant-scoped aggregates, role-based row/column access and export authorization. |
| Invitations, support access and audit | Core tables exist; full engine is Phase 2 | Hashed single-use tokens, live permission caps, owner-approved time-boxed read-only support and append-only audit. |

## Security boundary
- Browser-supplied school IDs, user IDs and role IDs are not authorization proof. Registration derives the actor from `auth.uid()`; platform decisions check the separate `platform_admins` table.
- Every core table has RLS enabled. No policy means no access. Tenant data stays inaccessible until Phase 2 adds the active-school gate and live permission policies.
- The service-role key is never included in frontend environment variables or browser bundles. CI uses the local service-role key only in its test process and verifies the built bundle.
- The support-grant table exists, but scoped support use, invitation flows, custom-role escalation protection and immutable audit enforcement are Phase 2 work.
- No email provider, SMS, WhatsApp, payment gateway, calendar sync or other external integration is configured.
