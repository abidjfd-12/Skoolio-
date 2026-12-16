begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users(id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
('11111111-1111-4111-8111-111111111111','authenticated','authenticated','owner@skoolio.test','',now(),'{}','{"full_name":"School Owner"}',now(),now()),
('22222222-2222-4222-8222-222222222222','authenticated','authenticated','admin@skoolio.test','',now(),'{}','{"full_name":"Platform Admin"}',now(),now());

insert into public.platform_admins(user_id,active,created_by)
values('22222222-2222-4222-8222-222222222222',true,'22222222-2222-4222-8222-222222222222');

select is((select count(*)::int from public.profiles where id='11111111-1111-4111-8111-111111111111'),1,'auth user trigger creates a profile');

select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
set local role authenticated;
select set_config('app.test_school_id',public.register_school('Atomicity Test School','atomicity-test-school','owner@skoolio.test')::text,true);
reset role;

select is((select status::text from public.schools where id=current_setting('app.test_school_id')::uuid),'pending','registration starts pending');
select is((select country from public.school_settings where school_id=current_setting('app.test_school_id')::uuid),'PK','registration defaults country to Pakistan');
select is((select currency from public.school_settings where school_id=current_setting('app.test_school_id')::uuid),'PKR','registration defaults currency to PKR');
select is((select locale from public.school_settings where school_id=current_setting('app.test_school_id')::uuid),'en-PK','registration defaults locale');
select is((select timezone from public.school_settings where school_id=current_setting('app.test_school_id')::uuid),'Asia/Karachi','registration defaults timezone');
select is((select name from public.branches where school_id=current_setting('app.test_school_id')::uuid and is_default),'Main','registration creates one default Main branch');
select is((select r.role_key from public.memberships m join public.roles r on r.id=m.role_id where m.school_id=current_setting('app.test_school_id')::uuid and m.user_id='11111111-1111-4111-8111-111111111111' and m.status='active'),'school_owner','registrant receives active owner membership');
select is((select count(*)::int from public.audit_logs where school_id=current_setting('app.test_school_id')::uuid and action='school.registered'),1,'registration writes an audit entry');
select is(public.get_my_school_status(current_setting('app.test_school_id')::uuid),'pending'::public.school_status,'owner can read pending status through the status RPC');

select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
set local role authenticated;
select public.approve_school(current_setting('app.test_school_id')::uuid);
reset role;
select is((select status::text from public.schools where id=current_setting('app.test_school_id')::uuid),'active','platform admin approval activates school');
select is((select count(*)::int from public.audit_logs where school_id=current_setting('app.test_school_id')::uuid and action='school.approved'),1,'approval is audited');

select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
set local role authenticated;
select set_config('app.test_rejected_school_id',public.register_school('Rejected Test School','rejected-test-school','owner@skoolio.test')::text,true);
select throws_ok($$select public.register_school('Invalid School','NOT A VALID SLUG')$$,'22023','Invalid school slug','invalid slug is rejected atomically');
reset role;

select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
set local role authenticated;
select public.reject_school(current_setting('app.test_rejected_school_id')::uuid,'Registration details could not be verified.');
reset role;
select is((select status::text from public.schools where id=current_setting('app.test_rejected_school_id')::uuid),'rejected','platform admin rejection marks school rejected');
select is((select count(*)::int from public.audit_logs where school_id=current_setting('app.test_rejected_school_id')::uuid and action='school.rejected' and change_diff ? 'reason'),1,'rejection reason is included in audit');

select * from finish();
rollback;
