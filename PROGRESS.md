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
