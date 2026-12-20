-- Oxygen is free to use. Run after 0003.
-- 1. Remove payments and paid plans. Usage allowances remain as fair-use limits (plan row "foundation").
-- 2. Remove Oxygen-managed publishing (public sites, subdomains, enquiry inbox).
-- 3. Add delivery tracking: the checklist and the live address the owner saves after deploying on their own host.

drop function if exists public.apply_payment(text);
drop table if exists public.payments;

create or replace function private.plan_for(u uuid) returns public.plans
language sql stable security definer set search_path = '' as $$
  select p.* from public.plans p where p.id = 'foundation' $$;

update public.subscriptions set plan_id = 'foundation', status = 'active';
delete from public.plans where id <> 'foundation';
update public.plans set name = 'Free allowance', max_businesses = 5, max_applications = 20,
  monthly_ai_generations = 30, monthly_images = 20 where id = 'foundation';
alter table public.subscriptions drop column if exists current_period_end;

create or replace function public.my_plan() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('max_businesses', p.max_businesses, 'max_applications', p.max_applications,
    'monthly_ai', p.monthly_ai_generations, 'monthly_images', p.monthly_images,
    'ai_used', (select count(*) from public.ai_generations g where g.user_id = auth.uid() and g.created_at >= date_trunc('month', now())),
    'images_used', (select count(*) from public.image_jobs j where j.user_id = auth.uid() and j.status <> 'failed' and j.created_at >= date_trunc('month', now())))
  from private.plan_for(auth.uid()) p $$;

drop function if exists public.publish_application(uuid, text);
drop function if exists public.unpublish_application(uuid);
drop function if exists public.get_published_app(text);
drop function if exists public.submit_enquiry(text, text, text, text, text);
drop table if exists public.enquiries;

update public.applications set status = 'draft' where status in ('published','pending_approval','approved');
alter table public.applications drop constraint if exists applications_status_check;
alter table public.applications add constraint applications_status_check check (status in ('draft','suspended'));
alter table public.applications drop column if exists subdomain;
alter table public.applications add column live_url text check (live_url is null or live_url ~ '^https://[^[:space:]]{4,255}$');
alter table public.applications add column delivery jsonb not null default '{}'
  check (jsonb_typeof(delivery) = 'object' and pg_column_size(delivery) < 2000);

create function public.save_delivery(p_app uuid, p_steps jsonb, p_url text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.applications; k text;
begin
  select * into a from public.applications where id = p_app for update;
  if a.id is null or a.status = 'suspended'
     or not (private.has_business_role(a.business_id, array['owner','admin']) and private.business_is_active(a.business_id)) then
    raise exception 'not_allowed'; end if;
  if jsonb_typeof(p_steps) <> 'object' or pg_column_size(p_steps) > 1500 then raise exception 'bad_config'; end if;
  for k in select jsonb_object_keys(p_steps) loop
    if k !~ '^[a-z_]{1,30}$' or jsonb_typeof(p_steps -> k) <> 'boolean' then raise exception 'bad_config'; end if;
  end loop;
  if p_url is not null and btrim(p_url) <> '' and btrim(p_url) !~ '^https://[^[:space:]]{4,255}$' then raise exception 'bad_url'; end if;
  update public.applications set delivery = p_steps, live_url = nullif(btrim(coalesce(p_url, '')), '') where id = p_app;
end $$;
revoke execute on function public.save_delivery(uuid, jsonb, text) from public, anon, authenticated;
grant execute on function public.save_delivery(uuid, jsonb, text) to authenticated;
