# Skoolio Cloudflare Pages production package

## Repository review
- Existing React 18, TypeScript, Vite 5 and React Router application retained.
- Existing demo and optional Supabase data modes retained; no static replacement or external backend substitution.
- Existing GitHub Actions CI and Playwright suites retained.

## Cloudflare Pages preparation
- [x] Add Cloudflare Pages SPA fallback at `public/_redirects` (`/* /index.html 200`). Vite copies this file into the production output.
- [x] Add a CI artifact step to package the contents of `dist/` as `dist.zip`, with `index.html` at the archive root.
- [x] Upload the ZIP as the `skoolio-cloudflare-pages-dist` GitHub Actions artifact.
- [ ] Confirm type-check, lint, unit tests, production build and CI package job are green on the final commit.
- [ ] Download and inspect the final CI artifact; verify the archive root contains `index.html` and `_redirects`.

## Runtime configuration
- Default demo mode requires no environment variables.
- Optional Supabase mode requires `VITE_DATA_MODE=supabase`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` at build time.
- Never put Supabase service-role keys or other server secrets in Vite `VITE_*` variables or the browser bundle.

## Cloudflare upload
Upload the verified `dist.zip` using Workers & Pages → Create → Pages → Upload assets. No deployment is performed by this repository workflow.
