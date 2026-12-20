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

create or replace function private.accept_verified_email_invitations()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitation record;
begin
  if new.email is null or new.email_confirmed_at is null then
    return new;
  end if;

  for v_invitation in
    select i.id, i.school_id, i.role_id, i.branch_id, i.created_by
    from public.invitations i
    join public.schools s on s.id = i.school_id
    join public.roles r on r.id = i.role_id and r.active
    where lower(i.email) = lower(new.email)
      and i.status = 'pending'
      and i.expires_at > pg_catalog.now()
      and s.status = 'active'
    for update of i
  loop
    insert into public.memberships(user_id, school_id, role_id, branch_id, status, created_by)
    values (new.id, v_invitation.school_id, v_invitation.role_id, v_invitation.branch_id, 'active', v_invitation.created_by)
    on conflict (user_id, school_id) do update
      set role_id = excluded.role_id,
          branch_id = excluded.branch_id,
          status = 'active',
          updated_at = pg_catalog.now()
      where public.memberships.status in ('invited', 'revoked');

    update public.invitations
      set status = 'accepted', accepted_at = pg_catalog.now(), updated_at = pg_catalog.now()
      where id = v_invitation.id and status = 'pending';

    insert into public.audit_logs(school_id, actor_id, action, entity_type, entity_id, change_diff)
    values (v_invitation.school_id, new.id, 'invitation.accepted', 'invitation', v_invitation.id,
      pg_catalog.jsonb_build_object('email', lower(new.email), 'membership_status', 'active'));
  end loop;
  return new;
end;
$$;
revoke all on function private.accept_verified_email_invitations() from public, anon, authenticated;
drop trigger if exists on_verified_auth_user_accept_invitations on auth.users;
create trigger on_verified_auth_user_accept_invitations
after insert or update of email_confirmed_at on auth.users
for each row execute function private.accept_verified_email_invitations();
