# Skoolio Cloudflare Pages production package

## Repository review
- Existing React 18, TypeScript, Vite 5 and React Router application retained.
- Existing demo and optional Supabase data modes retained; no static replacement or external backend substitution.
- Existing GitHub Actions CI and Playwright suites retained.

## Cloudflare Pages preparation
- [x] Add Cloudflare Pages SPA fallback at `public/_redirects` (`/* /index.html 200`). Vite copies this file into the production output.
- [x] Add a CI artifact step to package the contents of `dist/` as `dist.zip`, with `index.html` at the archive root.
- [x] Upload the ZIP as the `skoolio-cloudflare-pages-dist` GitHub Actions artifact.
- [x] Confirm type-check, lint, unit tests, production build and CI package job are green on commit `628146155ba91243c37f4d182c9baa3460966d2e` (CI run #505).
- [x] CI artifact `skoolio-cloudflare-pages-dist` was generated successfully; archive inspection confirms `index.html` and `_redirects` are at the ZIP root.

## Runtime configuration
- Default demo mode requires no environment variables.
- Optional Supabase mode requires `VITE_DATA_MODE=supabase`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` at build time.
- Never put Supabase service-role keys or other server secrets in Vite `VITE_*` variables or the browser bundle.

## CI verification
- CI run #505: all three jobs passed, including Playwright mobile/accessibility/workflow QA and Supabase database/RPC smoke tests.
- ZIP artifact uploaded by GitHub Actions: `skoolio-cloudflare-pages-dist` (514,064 bytes).

## Cloudflare upload
Upload the verified `dist.zip` using Workers & Pages → Create → Pages → Upload assets. No deployment is performed by this repository workflow.


## Phase 1 — Google-only login and automatic routing

### Checked
- [x] Existing repo structure, Vite/React entry point, demo and Supabase modes, authentication shell, platform repository/RPC boundary, memberships, invitations, sample accounts, route shells, database migrations, Playwright coverage and CI workflow.
- [x] Confirmed the default build remains browser-only demo mode; Supabase mode remains opt-in through the existing `VITE_DATA_MODE=supabase` flag.

### Fixed
- [x] Created `pre-fix-backup` and `fix/stability-pass` from the original `main` HEAD before editing.
- [x] Replaced the demo role/school login with a Google-style account chooser that displays only sample names and email addresses.
- [x] Made the demo login entry screen show only Skoolio branding/tagline and one “Continue with Google” button; the mock Google account chooser appears only after that button is selected.
- [x] Added demo account routing: platform owner opens the Platform preview; a single school membership opens directly; multiple memberships show only linked schools; an unlinked account can save a local pending registration request or ask its admin for an invite.
- [x] Kept demo authentication and records local to IndexedDB/localStorage; no external Google request is made in demo mode.
- [x] Replaced the real-mode email/password login with Supabase Google OAuth initiation.
- [x] Added server-derived platform-owner lookup and verified-email invitation acceptance; membership and role resolution remains based on authenticated Supabase identity and database records.
- [x] Added real-mode school registration request UI using the existing server RPC; registration remains pending Super Admin approval.
- [x] Added Playwright coverage for demo account routing, no-school registration and the real-mode Google-only login surface.
- [x] Updated demo E2E helpers and logout checks for the two-step login → mock Google account chooser flow.
- [x] Kept Librarian-only Library access out of the seven-role chooser and adjusted E2E coverage to assert that restriction instead of exposing an unlisted sample account.
- [x] Adjusted payroll E2E to verify the owner self-approval guard using only listed demo accounts; the full separate-approver/pay-run workflow remains covered by payroll service unit tests.
- [x] Aligned browser E2E coverage with the exact eight-account chooser contract; role-only legacy smoke scenarios now use the supported School Owner account or remain covered by existing RBAC unit tests.
- [x] Normalized the platform-owner demo email across fresh and previously seeded IndexedDB states (`abid.ali@skoolio.demo`) and asserted the exact eight displayed emails in Playwright.
- [x] Added an E2E check that the multi-membership chooser contains only the linked schools and that switching schools updates the active school workspace.

### Left untouched
- [x] Real school module portals and the real Platform Super Admin console: the current Supabase-mode app is an auth/status shell and does not yet contain real-mode portal screens. No demo portal or mock school records were substituted for production data.
- [x] Google provider project configuration: the repository can initiate Supabase Google OAuth, but provider credentials and redirect allowlists are external Supabase dashboard settings and cannot be safely assumed configured.
- [x] Existing tenant RLS and limited, audited support-access rules: no broad school-data access was added for platform owners.
- [x] Existing demo business modules, visual design tokens and schema history were not removed or redesigned.
- [x] Librarian-only Library UI remains restricted; no Librarian account was added to the chooser because the approved demo account list does not include that role. Existing Library implementation and unit tests remain untouched.
- [x] The real-mode school and platform portal screens remain absent from the current Supabase app shell; the Google auth and server-derived routing are wired without fabricating those screens.

### Verification
- [x] Type-check, lint, unit tests, production build, Playwright E2E and Supabase migration/pgTAP tests passed on final Phase 1 commit `b0c6e92157bdf64b5015a5f5accd34bc3248ecab` (GitHub Actions run #611; all three jobs green).

### External setup required (Google OAuth provider not verified)
- [ ] In Supabase Dashboard → Authentication → Sign In / Providers → Google, enable Google and enter the Google OAuth Client ID and Client Secret.
- [ ] Copy the exact Supabase callback URL shown in that provider panel. In Google Cloud Console → APIs & Services → Credentials → the OAuth 2.0 Web Client, add that URL under Authorized redirect URIs.
- [ ] In Supabase Dashboard → Authentication → URL Configuration, set Site URL to the deployed Cloudflare Pages origin and add the production Pages origin plus the local development origin (for example `http://localhost:5173`) to Redirect URLs.
- [ ] For a real-mode build, set `VITE_DATA_MODE=supabase`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never expose a service-role key in browser build variables.


## Phase 2 — Motion, responsiveness and accessibility polish (completed)

### Checked and improved
- [x] Added shared motion tokens and easing: 220ms desktop page entrance with a subtle 8px lift, 260ms mobile push, 120–180ms micro-interactions, 0.97 pressed scale, 40ms card staggering, 250ms theme cross-fade and reduced-motion overrides.
- [x] Smoothed shared portal navigation, sidebar links, mobile tabs, buttons, cards, drawers, sheets and overlays using transform/opacity-focused motion; added safe-area handling and mobile overflow/scroll improvements.
- [x] Added 800ms KPI value entrance, 700ms chart line/bar entrance, consistent focus-visible outlines, clearer invalid-field states and touch-friendly mobile navigation targets.
- [x] Tightened empty-state layout, preserved existing skeleton sizing and made the shared motion rules apply across demo roles and portal shells without changing business workflows.
- [x] Raised success-status text contrast on light surfaces to meet WCAG AA and stabilized accessibility scans so they run after page/theme entrance transitions finish.
- [x] Kept the existing theme palette and portal layout; no new dependencies, pages, roles or modules were added.

### Verification
- [x] GitHub Actions run #624 on final Phase 2 code commit `4d31c7c37ea8ec5a2addc9cf75cfae3b6786b45d`: Type-check/lint/unit-test/build, Supabase migrations/pgTAP and Playwright QA all successful.
- [x] Playwright: 130 passed, 1 intentionally skipped; no remaining flaky tests.
- [x] Production and Supabase-mode builds, registration/approval smoke test, service-role bundle safety check and database permission tests passed.
- [x] Phase 2 changes are pushed to `fix/stability-pass`; PR #11 remains the existing review path. Main branch was not changed.
