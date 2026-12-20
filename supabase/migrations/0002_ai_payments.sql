-- AI usage limits and one-off 30-day Pro payments. Run after 0001.
-- Pro limits below are starting values; change them to suit your pricing.
insert into public.plans values ('pro','Pro',10,50,200);
alter table public.subscriptions add column current_period_end timestamptz;

create table public.ai_generations (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.ai_generations(user_id,created_at);

create table public.payments (
  reference text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount bigint not null check (amount > 0),
  currency text not null,
  status text not null default 'pending' check (status in ('pending','success')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create function private.plan_for(u uuid) returns public.plans
language sql stable security definer set search_path = '' as $$
  select p.* from public.plans p where p.id = coalesce(
    (select s.plan_id from public.subscriptions s where s.user_id = u and s.status = 'active'
       and (s.current_period_end is null or s.current_period_end > now())), 'foundation') $$;

-- Plan limits now respect expiry
create or replace function private.enforce_limits() returns trigger
language plpgsql security definer set search_path = '' as $$
declare owner uuid; n int;
begin
  if tg_table_name = 'businesses' then
    owner := new.owner_id;
    perform 1 from public.subscriptions where user_id = owner for update;
    select count(*) into n from public.businesses where owner_id = owner;
    if n >= (private.plan_for(owner)).max_businesses then raise exception 'plan_limit'; end if;
  else
    select owner_id into owner from public.businesses where id = new.business_id;
    perform 1 from public.subscriptions where user_id = owner for update;
    select count(*) into n from public.applications a join public.businesses b on b.id = a.business_id where b.owner_id = owner;
    if n >= (private.plan_for(owner)).max_applications then raise exception 'plan_limit'; end if;
  end if;
  return new;
end $$;

create trigger businesses_limit before insert on public.businesses
  for each row execute function private.enforce_limits();
create trigger applications_limit before insert on public.applications
  for each row execute function private.enforce_limits();

create or replace function public.create_business(
  p_name text, p_slug text, p_industry text, p_description text default '',
  p_country text default '', p_city text default '', p_contact_email text default '', p_phone text default ''
) returns uuid language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); new_id uuid;
begin
  if uid is null or not private.is_active_user() then raise exception 'not_allowed'; end if;
  if not (select business_registration_open from public.platform_settings) then raise exception 'registration_closed'; end if;
  if p_slug in ('www','app','api','admin','auth','login','signup','dashboard','oxygen','mail','support') then
    raise exception 'slug_reserved';
  end if;
  insert into public.businesses(owner_id,name,slug,industry_slug,description,country,city,contact_email,phone)
  values (uid,btrim(p_name),p_slug,p_industry,p_description,p_country,p_city,p_contact_email,p_phone)
  returning id into new_id;
  insert into public.business_members(business_id,user_id,role) values (new_id,uid,'owner');
  insert into public.notifications(user_id,title,body)
  values (uid,'Business registered', btrim(p_name) || ' is ready.');
  insert into public.audit_logs(actor_id,action,target) values (uid,'business.created',new_id::text);
  return new_id;
end $$;

create or replace function public.create_application(p_business uuid, p_name text, p_config jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare a uuid; v uuid;
begin
  if not (private.has_business_role(p_business, array['owner','admin']) and private.business_is_active(p_business)) then
    raise exception 'not_allowed'; end if;
  if jsonb_typeof(p_config) <> 'object' or pg_column_size(p_config) > 100000 then raise exception 'bad_config'; end if;
  insert into public.applications(business_id,name) values (p_business,left(p_name,120)) returning id into a;
  insert into public.application_versions(application_id,business_id,version,config) values (a,p_business,1,p_config) returning id into v;
  update public.applications set current_version_id = v where id = a;
  insert into public.notifications(user_id,title,body) values (auth.uid(),'Application created',left(p_name,120));
  return a;
end $$;

create function public.my_plan() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('name', p.name, 'id', p.id, 'max_businesses', p.max_businesses,
    'max_applications', p.max_applications, 'monthly_ai', p.monthly_ai_generations,
    'ai_used', (select count(*) from public.ai_generations g where g.user_id = auth.uid() and g.created_at >= date_trunc('month', now())),
    'ends', (select current_period_end from public.subscriptions where user_id = auth.uid()))
  from private.plan_for(auth.uid()) p $$;

create function public.consume_ai_generation() returns void
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if auth.uid() is null or not private.is_active_user() then raise exception 'not_allowed'; end if;
  perform 1 from public.subscriptions where user_id = auth.uid() for update;
  select count(*) into n from public.ai_generations where user_id = auth.uid() and created_at >= date_trunc('month', now());
  if n >= (private.plan_for(auth.uid())).monthly_ai_generations then raise exception 'ai_limit'; end if;
  insert into public.ai_generations(user_id) values (auth.uid());
end $$;

-- Called only by the server, after it has verified the payment with Paystack
create function public.apply_payment(p_reference text) returns void
language plpgsql security definer set search_path = '' as $$
declare pay public.payments;
begin
  update public.payments set status = 'success', paid_at = now()
    where reference = p_reference and status = 'pending' returning * into pay;
  if pay.reference is null then return; end if;
  update public.subscriptions set plan_id = 'pro', status = 'active',
    current_period_end = greatest(coalesce(current_period_end, now()), now()) + interval '30 days'
    where user_id = pay.user_id;
  insert into public.notifications(user_id,title,body) values (pay.user_id,'Payment received','Pro is active for 30 more days.');
  insert into public.audit_logs(actor_id,action,target) values (pay.user_id,'payment.success',p_reference);
end $$;

alter table public.ai_generations enable row level security;
alter table public.payments enable row level security;
revoke all on public.ai_generations, public.payments from anon, authenticated;
grant select on public.payments to authenticated;
grant select, insert, update on public.payments to service_role;
create policy own_or_admin on public.payments for select to authenticated
  using (user_id = auth.uid() or private.is_platform_admin());
revoke execute on function public.my_plan(), public.consume_ai_generation(), public.apply_payment(text) from public, anon, authenticated;
grant execute on function public.my_plan(), public.consume_ai_generation() to authenticated;
grant execute on function public.apply_payment(text) to service_role;
revoke execute on function private.plan_for(uuid), private.enforce_limits() from public;
