# Skoolio
**Smarter Schools. Simpler Management.**

Multi-tenant school ERP for schools, academies and learning centres. Launch defaults: Pakistan, PKR, English.

## Delivery status
- Prompt 1: completed — design system, theme tokens, reusable UI, formatters, i18n, five portal shells and initial demo dashboard patterns.
- Prompt 2 / Phase 1: completed — browser-only demo engine, local demo login, school memberships, demo permissions, settings, academic structure, audit and notification foundations.
- Prompt 2 / Phase 2: completed — staff directory, teaching assignments, student applications/admissions/promotions, daily attendance, role-based portal screens and linked parent/student data views.
- Prompt 3 / Phase 1: completed — school-scoped timetable and conflict checks, homework/submissions/grading, fee heads/structures, idempotent invoices, concessions/waiver approvals, late-fee preview/run, student/parent fee views and lazy-loaded invoice PDFs. GitHub Actions CI is green for the phase branch.
- This stage uses IndexedDB in the current browser only. It does not connect to Supabase, email, SMS, payments or any external service. It is not production authentication or security.
- A future production-backend delivery will replace the local repository layer with server-side authentication, authorization and database RLS. Do not treat demo permissions as a security boundary.

## Stack
React 18, Vite, strict TypeScript, Tailwind CSS, React Router, TanStack Query, Zustand, React Hook Form, Zod, Dexie/IndexedDB, Recharts, lucide-react, Framer Motion, i18next and Vitest.

## Demo login
Run `npm install` then `npm run dev`. Choose one of the two sample schools and a role on the demo login screen. Each school has demo accounts for all 11 school roles; Platform Super Admin is a separate platform-only demo account. Demo account selection does not use passwords or send email.

## Demo data and reset
- `Elite Public School, Quetta`
- `Al-Noor Academy, Dera Allah Yar`
- Academic session 2026–27, Nursery–Class 10, sections A/B and 12 seeded subjects per class.
- Records are persisted in this browser's IndexedDB and do not sync to another device or user.
- Reset local demo records in Settings → Demo, or clear this site's browser storage.

## Local commands
Requires Node.js 20+ and npm.
```bash
npm install
npm run dev
npm run type-check
npm run lint
npm test
npm run test:e2e
npm run build
```

## Environment and secrets
Copy `.env.example` to `.env.local`. The demo stage needs no credentials or external service keys. Never commit secrets.

## Architecture
The demo data path is UI → TanStack Query hooks → typed API functions → Zod-validated services → repository interfaces → Dexie tables. Shared permission rules and school-scoped data conventions live under `src/shared`. UI code does not import mock dashboard records as its source of truth for the new demo workspace.

## Security and honesty
Client-side role checks are for demonstrating navigation and workflows only. A user can inspect or modify browser storage. Production authorization, tenant isolation, audit integrity and sensitive access must be enforced by server-side checks and database RLS before launch. Demo login does not verify identity.

## Additions
- Seeded two demo schools with the same role account able to switch between their memberships.
- Added local error/latency switches for exercising loading and failure states.
- Added a school-scoped Dexie data layer and audit entries for settings and academic writes.
- Added logo file type/size validation before storing the preview as a local data URL.
- Added timetable periods, working days, rooms, class/teacher schedule views and hard-blocked teacher/class conflicts with room warnings.
- Added homework drafts/publication, validated attachments, linked student submissions, grading/returns, study materials and idempotent in-app deadline notices.
- Added standard/custom fee heads, class/session structures, student overrides, paisa-based invoice lines, sequential invoice numbers, idempotent generation, typed adjustments and capped late-fee cycles.
- Added a lazily loaded PDF invoice generator. Fee collection, payment gateways, SMS and email are not part of Prompt 3 Phase 1.
- Added a teacher Overview card for today's assigned classes, using the Asia/Karachi timetable and shared 12-hour time formatter.
- Added librarian-only library catalogue and circulation, transactional copy-capacity validation, and one fee invoice/line/immutable ledger charge per late fine.
- Added transport vehicles, routes/stops, student assignments and vehicle-wide transactional capacity checks.
- Added inventory and asset register; stock is calculated from append-only movements and negative stock is rejected.
- Added in-app announcements with audience filtering. Email, SMS and WhatsApp remain Not configured and disabled.
- Added school-scoped Reports & Analytics aggregates and CSV export.
- Added Starter/Growth/Pro SaaS demo plans, module gating, suspension status-only access, and owner-approved time-boxed read-only platform support grants.

## Prompt 2 Phase 2 delivery
- Staff records support school-scoped creation, editing, unique employee numbers and employment status.
- Teaching assignments validate active staff, class, matching section, subject and academic-session relationships.
- Student applications receive school-scoped admission numbers; admission approval checks active sessions and section capacity; active students can be promoted.
- Attendance supports present, absent, late and leave; it validates the enrolled roster and academic-session date range. Previously saved attendance corrections require the dedicated permission.
- Teacher data is limited to assigned class sections. Parent and student portal data is limited to explicitly linked student records.
- Both demo schools include sample staff, teaching assignments, student records, enrollments and attendance. Existing browser demo data is backfilled when Phase 2 is first opened.
- All workflows remain browser-local demonstrations. Production identity, authorization, tenant isolation and audit integrity must be implemented server-side in later prompts.

## Prompt 3 Phase 1 delivery
- Timetable setup supports Monday–Saturday working days, lesson periods, breaks/lunch and rooms. Weekly class/section and teacher views support drag/drop editing, mobile agenda/sheet editing, copy-day and print layouts. Teacher/class overlaps block saves; room overlaps display warnings.
- Homework supports teacher-assignment-scoped drafts/publication, validated file attachments, student text/file submissions, late detection, resubmission rules, grading/feedback/returns, study materials, pending counts and idempotent in-app deadline notices.
- Fees support standard/custom heads, class/session/section structures, student-specific overrides, monthly/one-time/per-exam billing, invoice filters and bulk generation. Invoice numbering is per school/year; invoice lines are idempotent by student/session/period/head and all amounts are integer paisa.
- Concessions, scholarships, discounts and waivers are separate adjustment lines with reasons. The waiver threshold is configurable; high-value waivers require approval by a different user. Late fees support flat/per-day rules, grace days, caps, preview and once-per-cycle audited application.
- Student and parent fee views are read-only and scoped to the student's or linked children's records. Invoice PDFs are generated with a lazy-loaded pdf-lib import.
- This remains a browser-only demo. No payment gateway, email, SMS, WhatsApp, bank API or external provider is connected.
- Verification: GitHub Actions CI runs type-check, lint, tests and production build on every push and pull request. The final phase-branch commit is verified by its latest green Actions run. Responsive and theme-aware styles are included; manual visual QA on physical mobile devices is not represented as an automated CI check.

## Prompt 3 Phase 2 delivery
- Added a school-scoped financial ledger model for fee payments, invoice allocations, receipts, refund requests, approved refunds, reversals and reconciliation entries. Cash, bank transfer and manually recorded online payments are distinguished; no payment gateway is connected.
- Added payment idempotency keys and oldest-due-first allocation logic. Overpayments are rejected rather than silently converted into credits.
- Added refund request/approval and payment-reversal service boundaries with distinct permissions and audit records.

## Prompt 3 Phase 2 payroll additions
- HR Manager prepares payroll from school-scoped staff attendance, approved unpaid leave, effective-dated salary structures, bonuses, advances/loans and next-month adjustment lines. Attendance deductions use the documented rule: (basic + allowances) ÷ scheduled working days × (absent days + approved unpaid-leave days), rounded to the nearest paisa.
- Payroll runs are idempotent per school/month and staff payslips are numbered sequentially. A different authorized user must approve the preparer's run; paid runs are locked and advance/loan installments are recovered only when a run is marked paid.
- Teachers can see only their own payslips. Salary structures and full payroll records are limited to HR Manager and School Owner. Payroll remains browser-local demo data; no bank or payment provider is connected.

- Fee collection supports student search, chosen-invoice and oldest-first allocation, partial payments, required bank references, and blocked overpayments. Online-recorded is a manual ledger entry only; no payment gateway is connected.
- Payment records, allocations and ledger entries are append-only. Idempotency keys prevent duplicate submissions; reversals and refunds create new audited entries. Refund approval is separated from the requester.
- Receipts use per-school RCPT-YYYY numbering, Settings branding, PDF download/print and persisted duplicate-copy tracking. Receipts include invoice allocations, method, collector and remaining balances.
- Defaulter reminders are in-app only and idempotent by school, invoice, linked parent and month. Finance reports include daily/monthly totals, class/method/collector breakdowns, ageing, discounts, waivers and refunds, with CSV and print layouts.
- Accountant and School Owner dashboards read Fee Collected Today, Outstanding Dues, Fee Share and Monthly Fee Collection from the real browser demo ledger. Parent and Student fee data is linked-record scoped; other non-finance roles receive no finance records.
- Payroll includes effective-dated salary history, attendance/leave deductions, advances/loans, bonuses, adjustments, sequential payslips, prepare/review/approve/pay states, PDF payslips, department/monthly reports and bank-transfer CSV. HR Manager prepares; a different authorized user approves; paid runs are locked.
- Payroll visibility is restricted to HR Manager and School Owner; Teachers receive only payslips for their linked staff record. Optional staff bank details support the transfer CSV. No bank provider is connected.
- Payroll deductions use (basic + allowances) ÷ scheduled working days × (absent days + approved unpaid-leave days), rounded to the nearest paisa. A calendar day recorded both absent and as approved unpaid leave is deducted once. Paid-run corrections must target the immediately following month.
- Added deterministic randomized ledger reconciliation coverage, idempotency and duplicate-receipt tests, refund-cap/approver tests, role/school isolation tests, and a two-school invoice → partial payments → refund → payroll approval/payment workflow.
- Verification: GitHub Actions run #134 on commit `75d05d9` passed type-check, lint, tests and production build. Responsive mobile layouts, theme-token styling and print layouts are implemented; CI does not claim physical-device visual QA.

## Automated browser QA
- Playwright Chromium runs in GitHub Actions against the production Vite preview. It covers Elite Public School demo logins for School Administrator, Teacher, Student, Parent and Accountant.
- Responsive matrix: 360×740, 390×844, 820×1180 and 1440×900 in light and dark themes. Automated checks cover horizontal overflow, mobile navigation, touch target dimensions, key timetable/homework/fees screens, browser console errors and axe serious/critical accessibility violations.
- CI uploads the Playwright HTML report, screenshots, traces and other test results as the `phase-1-playwright-report-and-screenshots` artifact.
- **Phase 1 verified by automated mobile-viewport, accessibility and smoke tests in CI (emulated browsers, not a physical device).** GitHub Actions run #175 passed all 15 Playwright E2E tests; report and screenshots are available in the [Phase 1 QA artifact](https://github.com/abidjfd-12/Skoolio-/actions/runs/48936653753). No physical phone or tablet is claimed as tested.


## Prompt 3 — Phase 2 automated QA

The Phase 2 finance/payroll implementation is already merged to `main` in PR #3. PR #6 adds browser-level verification without replacing that implementation and is now merged to `main`.

- **2A — Ledger + collection:** 16 Playwright cases cover partial collection, receipt preview and payment history for Elite Public School and Al-Noor Academy across 360×740, 390×844, 820×1180 and 1440×900, in light and dark themes.
- **2B — Receipts + refunds:** both schools exercise receipt PDF download, refund request by Accountant and separate approval by School Owner.
- **2C — Defaulters + reports:** both schools exercise overdue defaulter views, in-app reminders and finance CSV export.
- **2D — Payroll core:** both schools exercise HR preparation, separate School Owner approval, payment reference and locked paid run.
- **2E — Payslips:** both schools verify the Teacher portal's own payslip view and PDF download.
- GitHub Actions run #257 passed **37 Playwright E2E tests**, **79 unit tests**, type-check, lint and production build. [Phase 2 Playwright report, screenshots and traces](https://github.com/abidjfd-12/Skoolio-/actions/runs/49071569988/artifacts/16658248215).
- Automated browser checks use emulated Chromium viewports; no physical phone or tablet testing is claimed. PR #6 is merged to `main`.

## Prompt 4 — Phase 1 (completed)

Implementation branch: prompt-4-phase-1 · PR #8

- **1A Exams:** exam terms and types, class/subject/date/time/room schedules, max/pass marks, weightage, settings-based grading/GPA, assigned-teacher marks entry, absent/exempt states, draft/submission lock and reasoned audited corrections.
- **1B Results:** subject and overall totals, percentages, grades, GPA, pass/fail, tied class ranks, cumulative term history, configurable GPA scale, publish/unpublish controls, parent/student published-only visibility, CSV export, printable marksheet and per-student PDF report cards.
- **1C Calendar:** audience-scoped events, holidays, sports/annual days/deadlines, scheduled exam feed, idempotent in-app reminders, holiday attendance blocking, parent PTM booking/leadership decisions and timetable holiday exceptions. Mobile calendar uses a chronological agenda/list.
- **1D Parent/Student:** school- and linked-child-scoped fees, payment receipts, published results, attendance, timetable, homework/materials and leave requests. Approved leave updates attendance and audit history. Parent messaging is limited to teachers assigned to a linked child's class; parents can report conversations, school leadership can disable messaging, and flagged threads are visible only to school admin roles.
- **1E QA:** GitHub Actions run [#357](https://github.com/abidjfd-12/Skoolio-/actions/runs/49078662871) passed **98 unit tests** (21 test files) and **55 Playwright E2E tests**, including 360×740, 390×844, 820×1180 and 1440×900 viewports, light/dark themes, axe checks, parent messaging/report flow and admin flagged-thread review. Type-check, lint and production build passed.
- Earlier checkpoints: [run #318](https://github.com/abidjfd-12/Skoolio-/actions/runs/49076447044) passed 94 unit tests and 53 Playwright tests on its commit; [run #350](https://github.com/abidjfd-12/Skoolio-/actions/runs/49078274322) passed 97 unit tests and 55 Playwright tests on the messaging UI commit.
- **Certification:** verified by automated tests in CI (emulated browsers, not a physical device).
- This remains a browser-only IndexedDB demo. No real backend, production authentication, email, SMS, WhatsApp or payment gateway is connected; external integrations remain not configured.

**Phase 1 status: DONE.** PR #8 contains the complete Phase 1 delivery.


## Prompt 4 — Phase 2 delivery

Implementation branch: `prompt-4-phase-2`. The delivery covers Library, Transport, Inventory & Assets, in-app Communication, Reports & Analytics and Platform/SaaS demo controls. Final CI and PR merge status are recorded in `docs/PROGRESS.md`.

- Library is restricted to Librarian; a returned overdue loan creates a single idempotent fine invoice, invoice line and immutable fee-ledger entry.
- Transport validates active vehicle capacity across all routes using that vehicle. Inventory stock is derived only from append-only movements.
- Announcements are audience-scoped and in-app only. Email/SMS/WhatsApp show Not configured and cannot be enabled from the demo.
- Platform Super Admin sees only school/subscription metadata by default. Operational aggregates require a named school owner's time-limited, read-only grant; school owners can revoke access.
- Suspended schools receive only the suspension status screen; plan module entitlements filter the workspace navigation.
- Detailed role/module status, demo steps and the production-backend migration map are in `docs/MODULE_STATUS.md`, `docs/DEMO_WALKTHROUGH.md` and `docs/REAL_BACKEND_MAP.md`.
- **No external integration is connected.** This is IndexedDB demo behavior, not production server-side security.


## Prompt 5 — Phase 1 complete
- Supabase local-stack schema, Auth, school registration/approval RPCs, 11 system roles, 217 permissions and the platform-core Dexie/Supabase repository boundary are implemented.
- RLS is enabled on every core table; tenant access remains deny-by-default until Phase 2 live-permission policies are installed.
- `VITE_DATA_MODE=demo` remains the default and the existing IndexedDB demo remains operational.
- CI verifies 29 pgTAP assertions, 153 demo Playwright tests, one Supabase registration/approval smoke test, generated type/permission drift and absence of service-role credentials in the browser bundle.
- Hosted Supabase is optional until owner setup. Production email and all external integrations remain unconfigured; no integrations exist.
