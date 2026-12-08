\set ON_ERROR_STOP on
insert into auth.users(id,email) values
 ('00000000-0000-0000-0000-00000000000a','a@test.dev'),
 ('00000000-0000-0000-0000-00000000000b','b@test.dev'),
 ('00000000-0000-0000-0000-00000000000c','admin@test.dev');
insert into public.platform_admins(user_id) values ('00000000-0000-0000-0000-00000000000c');

create function public.expect_fail(q text, label text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then raise notice 'PASS %', label; return; end;
  raise exception 'FAIL %', label;
end $$;
create function public.expect(ok boolean, label text) returns void language plpgsql as $$
begin if ok then raise notice 'PASS %', label; else raise exception 'FAIL %', label; end if; end $$;
grant execute on function public.expect_fail(text,text), public.expect(boolean,text) to anon, authenticated;

set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000a';
select public.create_business('Alpha Co','alpha-co','logistics');
set test.uid = '00000000-0000-0000-0000-00000000000b';
select public.create_business('Beta Co','beta-co','education');
select expect((select count(*) from businesses)=1,'B sees only own business');
select expect((select count(*) from profiles)=1,'B sees only own profile');
select expect((select count(*) from notifications)=1,'B sees only own notifications');
select expect((select count(*) from audit_logs)=0,'B cannot read audit log');
update businesses set name='Hacked' where slug='alpha-co';
select expect_fail($q$update businesses set status='active'$q$,'owner cannot set business status');
select expect_fail($q$update profiles set status='active'$q$,'user cannot set own status');
select expect_fail($q$insert into platform_admins values (auth.uid())$q$,'cannot self-promote');
select expect_fail($q$update subscriptions set plan_id='foundation'$q$,'cannot edit subscription');
select expect_fail($q$select admin_set_user_status('00000000-0000-0000-0000-00000000000a','suspended')$q$,'non-admin cannot suspend');
select expect_fail($q$select create_business('Dup','alpha-co','education')$q$,'duplicate slug rejected');
select expect_fail($q$select create_business('Res','admin','education')$q$,'reserved slug rejected');
select create_business('B2','beta-two','education');
select create_business('B3','beta-three','education');
select create_business('B4','beta-four','education');
select create_business('B5','beta-five','education');
select expect_fail($q$select create_business('B6','beta-six','education')$q$,'business allowance enforced');

select create_application((select id from businesses where slug='beta-co'),'Beta App','{"v":1}');
select save_application((select id from applications limit 1),'Beta App 2','{"v":2}');
select expect((select count(*) from application_versions)=2,'saving creates a new version');
set test.uid = '00000000-0000-0000-0000-00000000000a';
select expect((select count(*) from applications)=0 and (select count(*) from application_versions)=0,'A cannot see B applications');
set test.uid = '00000000-0000-0000-0000-00000000000c';
create temp table ids as select id, business_id from applications;
set test.uid = '00000000-0000-0000-0000-00000000000a';
select expect_fail(format('select save_application(%L,%L,%L)',(select id from ids),'x','{}'),'A cannot save B application');
select expect_fail(format('select delete_application(%L)',(select id from ids)),'A cannot delete B application');
select expect_fail(format('select create_application(%L,%L,%L)',(select business_id from ids),'x','{}'),'A cannot create in B business');
set test.uid = '00000000-0000-0000-0000-00000000000b';
select delete_application((select id from ids));
select expect((select count(*) from applications)=0,'owner can delete own application');
set test.uid = '00000000-0000-0000-0000-00000000000c';
select expect((select name from businesses where slug='alpha-co')='Alpha Co','cross-tenant update had no effect');
select expect((select count(*) from businesses)=6,'admin sees all businesses');
select admin_set_business_status((select id from businesses where slug='alpha-co'),'suspended');
set test.uid = '00000000-0000-0000-0000-00000000000a';
update businesses set name='Edited' where slug='alpha-co';
select expect((select name from businesses where slug='alpha-co')='Alpha Co','suspended business is read only');
set test.uid = '00000000-0000-0000-0000-00000000000c';
select admin_set_user_status('00000000-0000-0000-0000-00000000000a','suspended');
set test.uid = '00000000-0000-0000-0000-00000000000a';
select expect((select count(*) from businesses)=0,'suspended user loses business access');
select expect_fail($q$select create_business('X','x-co','education')$q$,'suspended user cannot create');
set test.uid = '00000000-0000-0000-0000-00000000000c';
select admin_set_registration(false);
set test.uid = '00000000-0000-0000-0000-00000000000b';
select expect_fail($q$select create_business('Y','y-co','education')$q$,'closed registration enforced');
reset role; set role anon; set test.uid = '';
select expect_fail($q$select * from businesses$q$,'anonymous cannot read businesses');
select expect_fail($q$select create_business('Z','z-co','education')$q$,'anonymous cannot create');

reset role;
set role authenticated; set test.uid = '00000000-0000-0000-0000-00000000000b';
do $$ begin for i in 1..30 loop perform public.consume_ai_generation(); end loop; end $$;
select expect_fail('select consume_ai_generation()','AI monthly limit enforced');
