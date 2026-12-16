# Supabase setup (free project)
A hosted project is not required for local development or CI. Do not upgrade to a paid plan for this stage.

## Local
Install Docker and Supabase CLI v3, then run `npm install`, `npm run db:permissions:generate`, `supabase start`, `supabase db reset`, and `supabase test db`. The permission seed and hosted system-role/permission migration are generated from `src/shared/permissions.ts` before reset or deployment, so demo and SQL permission definitions stay aligned. Commit the generated migration before pushing it to a hosted project. Local Auth messages are captured by Mailpit at `http://127.0.0.1:54324`. Local Auth mail is captured by the local SMTP test inbox (Mailpit in CLI v3); it is not delivered to real mailboxes. Keep `VITE_DATA_MODE=demo` until the Supabase UI/auth flow is completed.

## Hosted free project later
Create a Supabase Free project, link with `supabase link --project-ref YOUR_PROJECT_REF`, preview with `supabase db push --dry-run`, then apply reviewed migrations with `supabase db push`. Configure only the project URL and publishable key in frontend hosting. Never put service-role/secret keys in VITE variables, browser bundles or repository files. Add GitHub secrets only when a later deployment workflow requires them.

## First platform admin bootstrap
As project owner, after a verified administrator has registered, run once:
```sql
insert into public.platform_admins(user_id,active,created_by)
select id,true,id from auth.users where lower(email)=lower('admin@example.com');
```
Confirm exactly one row was inserted. This is a privileged one-time SQL action; no credentials belong in the repository.

Production email delivery is not configured in this stage. Local auth emails are captured by the local test inbox. The UI must not claim an email was delivered; production provider setup is deferred to Prompt 9.
