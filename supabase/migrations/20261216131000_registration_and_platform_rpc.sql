create unique index roles_system_role_key_uidx on public.roles(role_key) where school_id is null;
create policy profiles_read_self on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profiles_insert_self on public.profiles for insert to authenticated with check(id=(select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));

create or replace function public.register_school(p_name text,p_slug text,p_email text default null,p_phone text default null,p_address text default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare v_user uuid := auth.uid(); v_school uuid; v_role uuid; v_branch uuid;
begin
 if v_user is null then raise exception using errcode='28000',message='Authentication required'; end if;
 if length(trim(coalesce(p_name,''))) < 2 or length(trim(p_name)) > 160 then raise exception using errcode='22023',message='School name must be 2 to 160 characters'; end if;
 if p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception using errcode='22023',message='Invalid school slug'; end if;
 select id into v_role from public.roles where school_id is null and role_key='school_owner' and is_system and active;
 if v_role is null then raise exception using errcode='55000',message='System roles have not been seeded'; end if;
 insert into public.schools(name,slug,status,email,phone,address,created_by)
 values(trim(p_name),p_slug,'pending',nullif(trim(p_email),''),nullif(trim(p_phone),''),nullif(trim(p_address),''),v_user)
 returning id into v_school;
 insert into public.school_settings(school_id,created_by) values(v_school,v_user);
 insert into public.branches(school_id,name,is_default,created_by) values(v_school,'Main',true,v_user) returning id into v_branch;
 insert into public.memberships(user_id,school_id,role_id,branch_id,status,created_by)
 values(v_user,v_school,v_role,v_branch,'active',v_user);
 insert into public.audit_logs(school_id,actor_id,action,entity_type,entity_id,change_diff)
 values(v_school,v_user,'school.registered','school',v_school,jsonb_build_object('status','pending','slug',p_slug));
 return v_school;
end $$;
revoke all on function public.register_school(text,text,text,text,text) from public,anon;
grant execute on function public.register_school(text,text,text,text,text) to authenticated;

create or replace function public.list_pending_schools()
returns table(id uuid,name text,slug text,email text,created_at timestamptz)
language plpgsql security definer set search_path = ''
as $$
begin
 if not exists(select 1 from public.platform_admins pa where pa.user_id=auth.uid() and pa.active) then raise exception using errcode='42501',message='Platform administrator required'; end if;
 return query select s.id,s.name,s.slug,s.email,s.created_at from public.schools s where s.status='pending' order by s.created_at;
end $$;
revoke all on function public.list_pending_schools() from public,anon;
grant execute on function public.list_pending_schools() to authenticated;

create or replace function public.approve_school(p_school_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
 if not exists(select 1 from public.platform_admins pa where pa.user_id=auth.uid() and pa.active) then raise exception using errcode='42501',message='Platform administrator required'; end if;
 update public.schools set status='active',updated_at=now() where id=p_school_id and status='pending';
 if not found then raise exception using errcode='P0002',message='Pending school not found'; end if;
 insert into public.audit_logs(school_id,actor_id,action,entity_type,entity_id,change_diff) values(p_school_id,auth.uid(),'school.approved','school',p_school_id,'{"status":"active"}'::jsonb);
end $$;
revoke all on function public.approve_school(uuid) from public,anon;
grant execute on function public.approve_school(uuid) to authenticated;

create or replace function public.reject_school(p_school_id uuid,p_reason text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
 if not exists(select 1 from public.platform_admins pa where pa.user_id=auth.uid() and pa.active) then raise exception using errcode='42501',message='Platform administrator required'; end if;
 if length(trim(coalesce(p_reason,''))) < 8 then raise exception using errcode='22023',message='A rejection reason of at least 8 characters is required'; end if;
 update public.schools set status='rejected',updated_at=now() where id=p_school_id and status='pending';
 if not found then raise exception using errcode='P0002',message='Pending school not found'; end if;
 insert into public.audit_logs(school_id,actor_id,action,entity_type,entity_id,change_diff) values(p_school_id,auth.uid(),'school.rejected','school',p_school_id,jsonb_build_object('status','rejected','reason',trim(p_reason)));
end $$;
revoke all on function public.reject_school(uuid,text) from public,anon;
grant execute on function public.reject_school(uuid,text) to authenticated;

create or replace function public.get_my_school_status(p_school_id uuid)
returns public.school_status language sql stable security definer set search_path = ''
as $$
 select s.status from public.schools s
 join public.memberships m on m.school_id=s.id
 where s.id=p_school_id and m.user_id=auth.uid() and m.status='active'
 limit 1
$$;
revoke all on function public.get_my_school_status(uuid) from public,anon;
grant execute on function public.get_my_school_status(uuid) to authenticated;
