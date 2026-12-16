alter table public.invitations add column updated_at timestamptz not null default now();
alter table public.support_access_grants add column updated_at timestamptz not null default now();
create trigger invitations_touch_updated_at before update on public.invitations
for each row execute function private.touch_updated_at();
create trigger support_access_grants_touch_updated_at before update on public.support_access_grants
for each row execute function private.touch_updated_at();
