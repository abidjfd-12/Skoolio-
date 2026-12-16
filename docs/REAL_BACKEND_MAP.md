# Real backend implementation map

## Current state — no real integration
Prompt 4 Phase 2 is a browser-only demo. The following are **not connected**: Supabase, PostgreSQL, production authentication, server-side authorization, database RLS, object storage, email, SMS, WhatsApp, payment gateways, bank APIs or external reporting providers. Dexie/IndexedDB is the current persistence layer and data exists only in the browser profile.

## Recommended production mapping

| Current demo area | Production data model | Required server/database controls |
|---|---|---|
| Schools, users, memberships, roles | `schools`, `users/profiles`, `memberships`, `roles`, `role_permissions` | Verified auth identity; tenant membership; least-privilege RBAC; owner bootstrap; no client role elevation. |
| School settings and subscription | `school_settings`, `school_subscriptions`, `plans`, `plan_modules` | Owner/admin policies; platform-only plan writes; suspended-school read restriction. |
| Exams, marks, results | `exam_terms`, `exams`, `exam_marks`, `exam_results` | Tenant RLS; assigned-teacher checks; submitted-mark locks; reasoned corrections; publish visibility. |
| Events, announcements, messages | `events`, `announcements`, `message_threads`, `messages`, `support_flags` | Audience predicates; linked-child and assigned-teacher participant checks; admin moderation; audit trail. |
| Library | `library_books`, `library_loans`, `fee_invoices`, `fee_invoice_lines`, `finance_ledger` | Librarian-only circulation; transactionally idempotent fine posting; immutable ledger. |
| Transport | `transport_vehicles`, `transport_routes`, `transport_stops`, `transport_assignments` | Tenant ownership; transaction/constraint for capacity; prevent duplicate active assignment. |
| Inventory and assets | `inventory_items`, append-only `inventory_movements`, `assets` | No stock overwrite; compute stock from movement log; immutable audit and negative-stock transaction guard. |
| Finance and payroll | Existing finance/payroll demo entities mapped to relational tables | Integer minor currency units; immutable ledger; idempotency keys; separated preparer/approver; transaction boundaries. |
| Reports | Read-only SQL views/materialized views or server report endpoints | Tenant-scoped aggregates; role-based column/row access; export authorization. |
| Platform support | `support_access_requests`, `support_grants`, `audit_logs` | School owner approval, strict expiry, revocation, read-only database role, support reason and access audit. |

## Implementation sequence for a future backend phase
1. Establish production identity and server-side tenant context. Never accept `schoolId`, role or user identity as trusted client authority.
2. Create SQL schema and migrations, tenant foreign keys, unique idempotency constraints and immutable ledger/movement rules.
3. Add RLS for every tenant table and negative cross-tenant tests.
4. Move all writes into authenticated server actions/API endpoints or database functions with Zod-equivalent validation and authorization checks.
5. Add object storage with signed upload/download policies for homework and study materials.
6. Connect email/SMS/WhatsApp/payment providers only after explicit configuration, credentials, webhooks, retries and audit are designed. Until then they remain Not configured.
7. Replace the demo repository adapter while preserving the current service contracts and UI.

## Security boundary
The current browser demo can be modified by its user and is not secure against devtools, local database editing or a malicious client. The support-access view is a demo simulation of owner-approved time-boxed read-only access; production must use a separately scoped read-only credential/role, enforce expiry server-side, log every read, and support immediate revocation.
