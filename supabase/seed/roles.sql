insert into public.roles(school_id,role_key,name,description,is_system,active,created_by)
values
(null,'school_owner','School Owner','Full school-level authority',true,true,null),
(null,'principal','Principal','Academic and school leadership',true,true,null),
(null,'school_admin','School Administrator','School administration',true,true,null),
(null,'accountant','Accountant','Finance and fee operations',true,true,null),
(null,'teacher','Teacher','Teaching and assigned class operations',true,true,null),
(null,'parent','Parent','Linked child portal access',true,true,null),
(null,'student','Student','Own student portal access',true,true,null),
(null,'librarian','Librarian','Library operations',true,true,null),
(null,'transport_manager','Transport Manager','Transport operations',true,true,null),
(null,'hr_manager','HR Manager','Staff and payroll operations',true,true,null),
(null,'receptionist','Admission Officer','Reception and admissions',true,true,null)
on conflict do nothing;
