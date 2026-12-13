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
- [x] Type-check, lint, 80 unit tests and production build passed in GitHub Actions run #287.
- [x] 53 Playwright E2E tests passed in run #287.
- [x] Browser report, screenshots and traces uploaded as the [Phase 2 Playwright artifact](https://github.com/abidjfd-12/Skoolio-/actions/runs/49074078037/artifacts/16659173583).
- [x] QA PR #6 merged into `main`.
- Scope note: browser checks use emulated Chromium viewports. No physical phone or tablet testing is claimed.

## Prompt 3 — Phase 2 automated QA

- [x] 2A — Ledger + collection: fee heads/structures, partial collection, receipt preview/PDF and payment history for both schools at 360×740, 390×844, 820×1180 and 1440×900 in light/dark themes. Fee setup, collection and receipt screens pass overflow and serious/critical axe checks.
- [x] 2B — Receipts + refunds: receipt PDF download, Accountant refund request and separate School Owner approval in both schools; refund caps and requester/approver separation are covered by unit tests.
- [x] 2C — Defaulters + reports + dashboard wiring: overdue views, deduplicated reminders, finance CSV export, dashboard collection/outstanding KPIs and parent linked-child fee statement isolation across schools.
- [x] 2D — Payroll core: HR preparation, separate School Owner approval, payment reference and paid-run locking across both schools. Payroll Runs and Payroll Review pass overflow and serious/critical axe checks at 390px and 1440px in light/dark themes.
- [x] 2E — Payslips + wrap-up: teacher-only payslip scope and PDF download across both schools. My Payslips passes overflow and serious/critical axe checks at 390px and 1440px in light/dark themes.
- [x] Required finance/payroll regression coverage: idempotent double-submitted payment, deterministic randomized payments with refund/reversal ledger reconciliation, immutable ledger, refund cap, distinct refund/payroll approvers, paid-run lock, teacher-only payslip, parent linked-child fee scope and cross-school isolation.
- [x] Final CI run #275: 53 Playwright E2E tests passed; 80 unit tests passed; type-check, lint and production build passed. [Run #275](https://github.com/abidjfd-12/Skoolio-/actions/runs/49074078037); [report, screenshots and traces](https://github.com/abidjfd-12/Skoolio-/actions/runs/49073262767/artifacts/16658803220).
- [x] PR #3 (Phase 2 implementation) and PR #6 (initial QA) are merged into main. PR #7 contains the follow-up responsive fee/payroll checks, linked-child fee scope test and mobile payroll-tab fix.
- Certification: **verified by automated tests in CI (emulated browsers, not a physical device)**.
