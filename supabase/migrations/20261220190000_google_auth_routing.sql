-- Verified Google sign-in resolves invitations and platform ownership from trusted auth/database records.
create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.platform_admins pa
    where pa.user_id = (select auth.uid()) and pa.active
  );
$$;
revoke all on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;

create or replace function private.accept_pending_invitations_for_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_verified boolean;
  v_invitation record;
begin
  if p_user_id is null or p_user_id <> (select auth.uid()) then
    raise exception using errcode = '42501', message = 'Authenticated user required';
  end if;

  select u.email, u.email_confirmed_at is not null
    into v_email, v_verified
    from auth.users u
    where u.id = p_user_id;
  if v_email is null or not coalesce(v_verified, false) then
    return;
  end if;

  for v_invitation in
    select i.id, i.school_id, i.role_id, i.branch_id, i.created_by
    from public.invitations i
    join public.schools s on s.id = i.school_id
    join public.roles r on r.id = i.role_id and r.active
    where lower(i.email) = lower(v_email)
      and i.status = 'pending'
      and i.expires_at > pg_catalog.now()
      and s.status = 'active'
    for update of i
  loop
    insert into public.memberships(user_id, school_id, role_id, branch_id, status, created_by)
    values (p_user_id, v_invitation.school_id, v_invitation.role_id, v_invitation.branch_id, 'active', v_invitation.created_by)
    on conflict (user_id, school_id) do update
      set role_id = excluded.role_id,
          branch_id = excluded.branch_id,
          status = 'active',
          updated_at = pg_catalog.now()
      where memberships.status in ('invited', 'revoked');

    update public.invitations
      set status = 'accepted', accepted_at = pg_catalog.now(), updated_at = pg_catalog.now()
      where id = v_invitation.id and status = 'pending';

    insert into public.audit_logs(school_id, actor_id, action, entity_type, entity_id, change_diff)
    values (v_invitation.school_id, p_user_id, 'invitation.accepted', 'invitation', v_invitation.id,
      pg_catalog.jsonb_build_object('email', lower(v_email), 'membership_status', 'active'));
  end loop;
end;
$$;
revoke all on function private.accept_pending_invitations_for_user(uuid) from public, anon, authenticated;

create or replace function private.accept_verified_email_invitations()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null and new.email_confirmed_at is not null then
    perform private.accept_pending_invitations_for_user(new.id);
  end if;
  return new;
end;
$$;
revoke all on function private.accept_verified_email_invitations() from public, anon, authenticated;
drop trigger if exists on_verified_auth_user_accept_invitations on auth.users;
create trigger on_verified_auth_user_accept_invitations
after insert or update of email_confirmed_at on auth.users
for each row execute function private.accept_verified_email_invitations();

-- Run invitation acceptance on each authenticated membership lookup as well, so existing Google accounts
-- receive invitations that were created after their auth.users row already existed.
create or replace function public.get_my_memberships()
returns table(school_id uuid, school_name text, school_status public.school_status, role_key text, membership_status public.membership_status)
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform private.accept_pending_invitations_for_user((select auth.uid()));
  return query
    select s.id, s.name, s.status, r.role_key, m.status
    from public.memberships m
    join public.schools s on s.id = m.school_id
    join public.roles r on r.id = m.role_id
    where m.user_id = (select auth.uid()) and m.status in ('active', 'suspended')
    order by s.name;
end;
$$;
revoke all on function public.get_my_memberships() from public, anon;
grant execute on function public.get_my_memberships() to authenticated;
