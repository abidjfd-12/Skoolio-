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
- [ ] Phase 1 QA PR and merge: pending.
- Known scope note: CI uses emulated Chromium viewports; it does not test a physical device.

## Prompt 3 — Phase 2

- Existing source and README on `main` already contain finance collection, receipts/refunds, defaulters/reports, payroll and payslip features.
- These existing implementations have not yet been independently re-audited against every Phase 2 acceptance criterion in this task.
- Required automated Playwright coverage and per-checkpoint progress/CI verification remain pending.

## Prompt 3 — Phase 2 automated QA

The Phase 2 feature implementation is already merged to `main` in PR #3 (`feat(demo): fee collection, receipts, refunds, finance reports, payroll`). This branch preserves that implementation and adds the requested browser verification; the existing `prompt-3-phase-2` branch is retained unchanged because its PR has already been merged.

- [ ] 2A — Ledger + collection: browser flow for partial collection, receipt preview and payment history across Elite Public School and Al-Noor Academy at all four viewports and both themes. Test written; CI pending. Added the collection-tab reset between viewport/theme iterations, constrained generated invoice due dates to their billing month, aligned school selectors with visible login-card names, and selected the finance Student option by matching the actual student name on the generated invoice. The earlier CI failures exposed two fixture assumptions: the default class is Nursery (which has no seeded enrollments), while demo students are enrolled in Class 1; and the payment form must select the exact student shown on the generated invoice. The browser setup now explicitly selects Class 1 and matches that invoice student before collecting payment. The next run passed collection/receipt flows on desktop but found real overflow at mobile and tablet widths: the five Finance workspace tabs forced their parent cards to a 600px minimum width. Updated the finance tab layout to wrap on tablet and use a compact three-column grid on mobile; all finance cards now declare min-width:0. Earlier locator/fixture issues were also resolved: seeded demo students are enrolled in Class 1 (not Nursery), and the form now selects the exact active Class 1 student whose invoice exists. CI's earlier run had 19 passing and 12 failing tests, all 12 failing on the same responsive overflow assertion; this fix targets that actual UI issue. Removed an unused helper caught by lint and bounded Playwright waits to 10 seconds (60-second case cap). Reduced repeated screenshot/axe work to one axe scan per viewport/theme while retaining screenshots for collection and payment history. Split the 16 school × viewport × theme cases into independent Playwright tests.
- [ ] 2B — Receipts + refunds: pending.
- [ ] 2C — Defaulters + reports: pending.
- [ ] 2D — Payroll core: pending.
- [ ] 2E — Payslips + wrap-up: pending.
- Functional test evidence already present in `src/demo/finance.test.ts` and `src/demo/payroll.test.ts`: duplicate payment idempotency, immutable ledger, refund cap and separate approver, payroll prepare/approve/pay separation and locking, teacher-only payslip scope, reminder deduplication, and two-school finance/payroll walkthrough.
- [ ] Phase 2 Playwright matrix, CI and final PR: pending.
