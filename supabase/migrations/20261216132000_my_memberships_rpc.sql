create or replace function public.get_my_memberships()
returns table(school_id uuid,school_name text,school_status public.school_status,role_key text,membership_status public.membership_status)
language sql stable security definer set search_path = ''
as $$
 select s.id,s.name,s.status,r.role_key,m.status
 from public.memberships m
 join public.schools s on s.id=m.school_id
 join public.roles r on r.id=m.role_id
 where m.user_id=auth.uid() and m.status in ('active','suspended')
 order by s.name
$$;
revoke all on function public.get_my_memberships() from public,anon;
grant execute on function public.get_my_memberships() to authenticated;
