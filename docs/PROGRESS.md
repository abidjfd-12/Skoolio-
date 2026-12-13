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

## Prompt 4 — Phase 1 (PARTIAL)

Implementation branch: `prompt-4-phase-1`

- [x] 1A core exams and marks entry: term and schedule forms, marks grid, absent/exempt validation, teacher assignment check, draft/submit lock and reasoned correction audit. Automated regression tests now cover assigned/unassigned teacher, lock and correction.
- [x] 1A room selector is exposed in the exam schedule UI and records active school rooms; exam rows show the selected room. Remaining roster edge cases are still tracked.
- [x] 1B core results: calculation helpers cover total, percentage, grade, GPA lookup, pass/fail and tied competition ranks; publication is permission-gated and requires marks for every active enrollee; linked portal exposes published results only; CSV, print and per-student PDF report card exist.
- [x] 1B term-wide cumulative result/performance table aggregates assessments in a selected term; regression test covers multiple assessments and GPA band mapping. [x] School Owner can configure grade-to-GPA values in the Results workspace; service validates the 0–4 range, persists school-scoped settings and audits changes. Test covers owner save and teacher denial.
- [x] 1C core calendar: event create/cancel, audience filtering, idempotent in-app reminders, holiday attendance block and scheduled-exam calendar feed. Tests cover reminder deduplication and holiday attendance rejection.
- [x] 1C PTM slot booking now supports linked-parent requests, one booking per slot, leadership confirmation/decline and audit records; service test covers linked-parent enforcement and duplicate prevention. [x] Timetable service now returns scheduled school holiday exceptions in the school-scoped timetable payload; the timetable UI clearly identifies dates when recurring lessons are suspended. Test covers cancellation filtering and school isolation.
- [x] 1D core parent/student self-service: service-level self/linked-child scoping for fee invoices, published results, attendance, homework/materials, timetable and leave requests; leadership leave approvals update attendance and create an audit event. Tests cover cross-school scope and leave approval.
- [ ] 1D remaining: parent-to-linked-child-teacher messaging, school-level messaging disable and admin flagged-thread view are not implemented.
- [x] 1E automated QA: 90 unit tests and 53 Playwright E2E tests passed in run #299. The browser suite includes the 360×740, 390×844, 820×1180 and 1440×900 viewports, light/dark portal checks, axe serious/critical checks and workflow coverage. Type-check, lint and production build passed.
- [ ] Follow-up scope commit CI pending. Run #302 exposed a test-fixture mismatch in cumulative result aggregation; the test now keys each mark to its assessment. Subsequent checkpoints add PTM booking and visible timetable holiday exceptions. Run #305/#306 showed the PTM UI helper lines contained literal escaped newline sequences, causing TS1127; the source was corrected to real line breaks. The GPA scale editor and service validation are now added. A literal escaped newline in the editor callback was caught by source inspection and corrected before the next CI run.
- Implementation commits: 1D `a5becc8`; 1E `0c818ab`; targeted CI/type/test fixes through `70c2e6b`.
- Certification wording: **verified by automated tests in CI (emulated browsers, not a physical device)**.

