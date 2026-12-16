# Skoolio delivery progress

## Prompt 3 — Phase 1 automated QA

- [x] Existing Phase 1 feature implementation is already merged to `main` via PR #2.
- [x] Added Playwright Chromium configuration and `npm run test:e2e`.
- [x] Added automated login coverage for School Administrator, Teacher, Student, Parent and Accountant in Elite Public School.
- [x] Added viewport/theme matrix: 360×740, 390×844, 820×1180 and 1440×900; light and dark themes.
- [x] Added browser checks for horizontal overflow, mobile navigation visibility/count/touch dimensions, key timetable/homework/fees screens, console errors and axe serious/critical violations.
- [x] Added per-screen screenshots and Playwright HTML report artifact upload in GitHub Actions.
- [x] First CI exposed Vitest auto-discovering Playwright specs; fixed by excluding the dedicated `e2e/` tree from Vitest. This keeps the Playwright suite active under its own runner and does not remove coverage.
- [x] CI type-check, lint, unit tests and production build passed on run #150.
- [x] Corrected the test breakpoint: the 820px tablet is tested as tablet/desktop navigation; mobile-only bottom-tab assertions apply to the 360px and 390px viewports.
- [x] First full Playwright run (#150) produced 3 passing and 9 failing tests; it captured screenshots, traces and videos in artifact 16599769574.
- [x] Root causes identified: mobile compact labels use the first word only; School Administrator does not have all admin-only modules; dark theme incorrectly used the light accent navy as the sidebar surface, causing serious contrast failures.
- [x] Corrected mobile label matching, reserved the full screen matrix for School Owner while retaining a dedicated School Administrator login test, and switched dark sidebar/action/avatar foregrounds to high-contrast colors.
- [x] Added a service-level regression test for the same-teacher/same-period hard conflict, including a clear error message assertion.
- [x] Added a browser workflow for teacher draft/publish → student late submission (alert icon + Late text) → teacher review/grading.
- [x] The next accessibility scan isolated a critical unlabeled file input in the Homework study-material panel (and a related student attachment input); both now have visible labels.
- [x] Added a Fees UI smoke test that generates invoices twice and verifies the displayed invoice count does not increase on the second run.
- [x] Strengthened mobile checks to assert invoice rows become vertical cards and the last primary button/invoice row remain above the fixed bottom tab bar.
- [x] Accountant collection-screen assertion was made exact after the page exposed both an H1 and H2 with similar text; no application behavior was changed.
- [x] Added a mobile-wide assertion for every visible button (not only bottom tabs) to enforce 44×44px minimum targets; added matching mobile CSS minimums for buttons and form controls.
- [x] Late-homework browser test now explicitly selects the first available section and teacher-assigned subject before publishing, matching the role-scoped form options.
- [x] Corrected the fee-screen heading assertion to the real accessible heading.
- [x] The invoice UI smoke test now creates a fee structure before generating the monthly invoices, then verifies a second generation does not increase invoice rows.
- [x] The late-homework browser test waits for the saved-submission confirmation and asserts the updated Late chip and alert icon in the same student view, avoiding an unnecessary full reload.
- [x] The late status uses the shared `status-error` chip class with the literal `late` label and alert SVG; the E2E selector now asserts that actual semantic UI rather than assuming a `status-late` CSS class.
- [x] Fixed two further browser-test issues found in CI: restore the 390px viewport after a full page reload before checking mobile navigation, and use an exact label match where the Fees page has both Amount and Flat amount fields.
- [x] Final Playwright matrix and workflow run #175 completed successfully: type-check, lint, unit tests, production build and Playwright E2E all green.
- [x] Playwright result: 15 passed, 0 failed (Chromium emulation).
- [x] Screenshots and HTML report uploaded as artifact [phase-1-playwright-report-and-screenshots](https://github.com/abidjfd-12/Skoolio-/actions/runs/48936653753).
- [x] Automated certification: "Phase 1 verified by automated mobile-viewport, accessibility and smoke tests in CI (emulated browsers, not a physical device)".
- [x] Phase 1 QA PR and merge: PR #2 merged to `main`.
- Known scope note: CI uses emulated Chromium viewports; it does not test a physical device.

## Prompt 3 — Phase 2

- [x] Finance and payroll demo implementation completed and merged to `main` in PR #3.
- [x] Automated QA completed on `prompt-3-phase-2-qa`; no feature implementation was restarted or replaced.
- [x] Type-check, lint, 79 unit tests and production build passed in GitHub Actions run #257.
- [x] 37 Playwright E2E tests passed in run #257.
- [x] Browser report, screenshots and traces uploaded as the [Phase 2 Playwright artifact](https://github.com/abidjfd-12/Skoolio-/actions/runs/49071569988/artifacts/16658248215).
- [x] QA PR #6 merged into `main`.
- Scope note: browser checks use emulated Chromium viewports. No physical phone or tablet testing is claimed.

## Prompt 3 — Phase 2 automated QA

- [x] 2A — Ledger + collection: partial collection, receipt preview and payment history for Elite Public School and Al-Noor Academy across 360×740, 390×844, 820×1180 and 1440×900, in light and dark themes (16 cases).
- [x] 2B — Receipts + refunds: receipt PDF download, Accountant refund request and separate School Owner approval in both schools.
- [x] 2C — Defaulters + reports: overdue defaulter views, in-app reminders and finance CSV export in both schools.
- [x] 2D — Payroll core: HR payroll preparation, separate School Owner approval, payment reference and paid-run locking in both schools.
- [x] 2E — Payslips + wrap-up: Teacher portal own-payslip scope and PDF download in both schools.
- [x] Responsive overflow and axe accessibility checks are included in the browser matrix.
- [x] CI run #257: 37 Playwright E2E tests passed; 79 unit tests passed; type-check, lint and production build passed. Added deterministic randomized partial-payment, refund and reversal reconciliation coverage; the test compares service balances against the shared ledger calculator and verifies entries for the test's own payment IDs.
- [x] Phase 2 Playwright artifact: [report, screenshots and traces](https://github.com/abidjfd-12/Skoolio-/actions/runs/49071569988/artifacts/16658248215).
- [x] Final QA PR #6 merged into `main` (`test(qa): certify Prompt 3 Phase 2 finance and payroll workflows`).
- Functional test evidence in `src/demo/finance.test.ts`, `src/demo/payroll.test.ts` and related shared tests covers duplicate payment idempotency, immutable ledger entries, refund caps and separate approvers, payroll separation/locking, teacher-only payslip scope, reminder deduplication and two-school isolation.

## Prompt 4 — Phase 1 (DONE)

Implementation branch: prompt-4-phase-1 · delivery PR: #8

- [x] 1A Exams: terms/types, class/subject/date/time/room schedules, maximum and passing marks, optional weightage, settings-based grading/GPA, assigned-teacher marks entry, absent/exempt validation, draft-to-submitted lock, reasoned correction permission and audit. Regression tests cover teacher assignment, lock and correction.
- [x] 1B Results: subject/overall totals, percentages, grades, GPA, pass/fail, tied competition ranks, term-wide cumulative performance/history, configurable GPA scale, publish/unpublish permission, published-only family visibility, CSV export, printable marksheet and per-student PDF report cards.
- [x] 1C Calendar: school events, audience filtering, holidays, sports/annual day/deadlines, scheduled exam feed, idempotent in-app reminders, holiday attendance blocking, linked-parent PTM booking and leadership decisions, plus school-scoped timetable holiday exceptions. Calendar event list is chronological and responsive; learner timetable uses an agenda view.
- [x] 1D Parent/Student: linked-child/self-scoped fees and vouchers, payment receipts, published results, attendance, timetable, homework/materials and leave requests. Leadership approval updates attendance and audit history. Parent-to-teacher conversations validate the linked child's active enrollment and assigned teacher; parent report action flags the conversation; school leadership can toggle messaging; flagged threads are returned only to School Owner, Principal and School Administrator. Tests cover unrelated teacher denial, disabled school denial, admin-only flagged visibility and linked receipt privacy.
- [x] 1E Automated QA: run [#357](https://github.com/abidjfd-12/Skoolio-/actions/runs/49078662871) is green on feature commit 7a0ff452a5b0a5965e50d203b7a079f3f12d4520: type-check, lint and production build passed; 21 test files / 98 unit tests passed; 55 Playwright E2E tests passed. Browser QA includes 360×740, 390×844, 820×1180 and 1440×900 viewports, light/dark themes, axe checks, parent message/report flow and admin flagged-thread review.
- [x] Required earlier CI checkpoint [#318](https://github.com/abidjfd-12/Skoolio-/actions/runs/49076447044) passed on commit 59352fa: 20 test files / 94 unit tests and 53 Playwright E2E tests, plus type-check, lint and build.
- [x] Messaging UI checkpoint [#350](https://github.com/abidjfd-12/Skoolio-/actions/runs/49078274322) passed on commit 2f85afb: 21 test files / 97 unit tests and 55 Playwright E2E tests.
- [x] Receipt privacy checkpoint included in [#357](https://github.com/abidjfd-12/Skoolio-/actions/runs/49078662871): linked-parent/student receipt scope is covered by the 98-unit-test suite.
- Certification: **verified by automated tests in CI (emulated browsers, not a physical device)**.
- Scope note: this is still the local IndexedDB browser demo, not production authentication or server-side authorization. Real email, SMS, WhatsApp and payment gateways are not configured.


## Prompt 4 — Phase 2 (implementation complete; final CI pending)

Branch: `prompt-4-phase-2`, based on `main` at the start of this phase.

### Batch 1
- [x] 2A — Library: Librarian-only catalog and circulation; active enrollment validation; transactional copy limits; late-return fine posts one fee invoice, invoice line and immutable finance-ledger charge keyed by loan ID. Unit and responsive Playwright coverage added.
- [x] 2B — Transport: school-scoped vehicles, routes, stops and student assignments; transactional capacity across all routes sharing a vehicle. Unit and responsive Playwright coverage added.
- [x] 2C — Inventory & Assets: append-only stock movements, derived stock totals, negative-stock rejection and asset register. Unit and responsive Playwright coverage added.

### Batch 2
- [x] 2D — Communication: audience-scoped in-app announcements; Email, SMS and WhatsApp are explicitly Not configured and disabled. Unit and responsive Playwright coverage added.
- [x] 2E — Reports & Analytics: school-scoped aggregates and CSV export, with role/tenant checks. Unit and responsive Playwright coverage added.
- [x] 2F — Super Admin & SaaS demo: Starter/Growth/Pro plans, module entitlements, suspension status-only screen and owner-approved time-boxed read-only support grants. Unit and responsive Playwright coverage added.

### Batch 3
- [x] 2G implementation: legacy prompt placeholders and redundant demo badges removed; `docs/DEMO_WALKTHROUGH.md`, `docs/MODULE_STATUS.md`, `docs/REAL_BACKEND_MAP.md` created; full 11 school roles plus Platform Super Admin receive mobile/desktop, light/dark axe smoke coverage.
- [x] Final CI certification on feature commit `847ed3e9e0b0d3492d3fbbf7661c856da3b46610`: GitHub Actions run [#464](https://github.com/abidjfd-12/Skoolio-/actions/runs/49736479508) passed type-check, lint, 27 Vitest files / 113 unit tests, production build, and 153 Playwright E2E tests (0 failed).
- [x] Playwright QA covers all Prompt 4 modules across 360px, 390px, 820px and 1440px Chromium viewports, light/dark themes, axe accessibility checks, all 12 demo roles, and school/plan/support workflows. Artifact: [HTML report, screenshots and traces](https://github.com/abidjfd-12/Skoolio-/actions/runs/49736479508/artifacts/16970238321).
- [x] Lint completed with 12 non-blocking warnings and 0 errors; production build completed with a chunk-size advisory. These warnings are recorded, not hidden.
- [x] PR #9 merged into `main` with merge commit `0bed202957938ab0f623d35cda4ec15337cee4a3`; post-merge `main` CI run [#468](https://github.com/abidjfd-12/Skoolio-/actions/runs/49738190260) passed type-check, lint, 27 Vitest files / 113 unit tests, production build and 153 Playwright E2E tests.

### CI remediation log
- Earlier batch runs exposed an unused import in PlatformPage, duplicate platform table declarations in Dexie, an unused TimetablePage import and an invalid asset purchase-date regex. Each issue was read from its CI job log and corrected in a targeted follow-up commit. These earlier red runs are not certification; only the final green run on the exact final commit will certify this phase.


## Prompt 5 — Phase 1 — DONE

### Task report
- [x] **Task 1 — Supabase foundation:** CLI v3 local configuration, versioned migrations, typed Supabase client, checked-in Database type contract, CI-generated Supabase types artifact and schema drift checks. `VITE_DATA_MODE=demo` remains the default. A shared `PlatformRepository` interface now has Dexie and Supabase adapters behind the same factory.
- [x] **Task 2 — Core schema and RLS:** 12 core tables created: profiles, schools, school_settings, branches, platform_admins, roles, permissions, role_permissions, memberships, invitations, support_access_grants and audit_logs. RLS is enabled on every table. Profiles have self-only policies. All tenant tables remain deny-by-default in Phase 1; Phase 2 must add active-school and live-permission policies before tenant records become readable.
- [x] **Task 3 — System roles and permission catalog:** 11 school system roles seeded; Platform Super Admin remains a separate `platform_admins` row. 217 permission keys and 471 role-permission assignments are generated from `src/shared/permissions.ts`. CI regenerates the seed and migration and fails on drift.
- [x] **Task 4 — Registration and platform onboarding:** transactional `register_school` creates pending school, PK/PKR/en-PK/English/Asia-Karachi settings, Main branch, owner membership and audit record. `list_pending_schools`, `approve_school`, `reject_school`, `get_my_school_status` and `get_my_memberships` are installed and audited where decisions mutate state.
- [x] **Task 5 — Supabase authentication UI:** themed responsive Login, Register School, Verify Email notice, Forgot Password, Reset Password and pending/suspended/rejected status states. Session persistence/auto-refresh, auth state subscription and logout are wired. Production email delivery is explicitly not claimed and remains deferred to Prompt 9.
- [x] **Task 6 — pgTAP:** 29 assertions across 2 SQL test files passed, covering core tables/RLS, role and permission seed, auth profile creation, registration defaults, owner membership, status lookup, invalid slug rejection, platform approval/rejection and audit records.
- [x] **Task 7 — Documentation:** `docs/schema.md`, `docs/SUPABASE_SETUP.md`, `docs/REAL_BACKEND_MAP.md`, `docs/permission-matrix.md`, README, `.env.example` and `docs/PROGRESS.md` updated.
- [x] **Task 8 — Supabase-mode Playwright smoke:** CI local stack completed school registration, platform-admin approval and owner login. Service-role key was used only by the CI test process and the browser-bundle secret check passed.

### Final Phase 1 CI
- **Latest push CI run #498:** SUCCESS — [GitHub Actions run](https://github.com/abidjfd-12/Skoolio-/actions/runs/49758587226), commit `a527f98b807e49a6448e9d11c4ec2332429c01a0`. PR-triggered checks are running against the same head.
- **pgTAP:** 29 passed.
- **Vitest:** 27 files, 113 tests passed.
- **Demo Playwright:** 153 passed; the Supabase-only spec is intentionally skipped in demo mode.
- **Supabase Playwright:** 1 registration/approval/owner-login smoke test passed.
- **Type-check, lint, build, generated type drift, permission-seed drift and service-role bundle check:** passed.
- Earlier CI remediation is preserved in the run history. Initial package JSON, CLI flag and auth TOML issues were fixed; no failing test was deleted or weakened.
- Prompt 4 PR #9 remains merged. Main CI run #468 was green before this phase. Phase 1 PR #10 is open: [feat(backend): supabase schema, auth, tenancy, school registration](https://github.com/abidjfd-12/Skoolio-/pull/10). Merge only after all PR checks are green; then confirm main CI.
- **Phase 2 has not started.** Do not begin Prompt 6.

### Owner actions later
- No hosted Supabase project or credentials are required for this verified local phase.
- When ready to host, create a Supabase Free project, run the documented migration/seed-generation workflow, configure only the project URL and publishable key, and execute the one-time platform-admin bootstrap SQL in `docs/SUPABASE_SETUP.md`.
- Tenant RLS allow policies, live permission helpers, invitations, custom role escalation protection, support access, immutable audit enforcement and tenant module repositories remain Phase 2 or later work.
- No email provider, SMS, WhatsApp, payment gateway, calendar sync or other external integration is configured.
