-- Oxygen, Phase 1 foundation. Run once on a fresh Supabase project.
create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '' check (char_length(full_name) <= 120),
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now()
);

-- Platform owners. No client policy can write here; add rows in the SQL editor.
create table public.platform_admins (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.platform_settings (
  id boolean primary key default true check (id),
  business_registration_open boolean not null default true
);
insert into public.platform_settings default values;

create table public.industries (
  slug text primary key,
  name text not null,
  sort int not null default 0
);
insert into public.industries (slug,name,sort) values
 ('construction-real-estate','Construction and real estate',1),
 ('retail-ecommerce','Retail and e-commerce',2),
 ('hospitality','Hospitality',3),
 ('education','Education',4),
 ('healthcare','Healthcare',5),
 ('professional-services','Professional services',6),
 ('entertainment','Entertainment',7),
 ('logistics','Logistics',8);

create table public.plans (
  id text primary key,
  name text not null,
  max_businesses int not null,
  max_applications int not null,
  monthly_ai_generations int not null
);
insert into public.plans values ('foundation','Foundation',3,10,20);

create table public.subscriptions (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  plan_id text not null default 'foundation' references public.plans(id),
  status text not null default 'active' check (status in ('active','past_due','cancelled')),
  created_at timestamptz not null default now()
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{1,46}[a-z0-9])$'),
  industry_slug text not null references public.industries(slug),
  description text not null default '' check (char_length(description) <= 2000),
  country text not null default '' check (char_length(country) <= 80),
  city text not null default '' check (char_length(city) <= 80),
  contact_email text not null default '' check (char_length(contact_email) <= 200),
  phone text not null default '' check (char_length(phone) <= 40),
  brand_color text not null default '#0e7c86' check (brand_color ~ '^#[0-9a-fA-F]{6}$'),
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.businesses(owner_id);

create table public.business_members (
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner','admin','staff')),
  created_at timestamptz not null default now(),
  primary key (business_id,user_id)
);
create index on public.business_members(user_id);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  subdomain text unique,
  status text not null default 'draft' check (status in ('draft','pending_approval','approved','published','suspended')),
  current_version_id uuid,
  created_at timestamptz not null default now(),
  unique (id,business_id)
);
create index on public.applications(business_id);

create table public.application_versions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null,
  business_id uuid not null,
  version int not null,
  config jsonb not null,
  created_at timestamptz not null default now(),
  unique (application_id,version),
  unique (id,application_id),
  foreign key (application_id,business_id) references public.applications(id,business_id) on delete cascade
);
alter table public.applications add foreign key (current_version_id,id)
  references public.application_versions(id,application_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications(user_id,created_at desc);

create table public.usage_events (
  id bigint generated always as identity primary key,
  business_id uuid not null references public.businesses(id) on delete cascade,
  kind text not null,
  quantity int not null default 1,
  created_at timestamptz not null default now()
);
create index on public.usage_events(business_id,created_at);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);

-- Access helpers (private schema: not exposed through the API)
create function private.is_active_user() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists(select 1 from public.profiles where id = auth.uid() and status = 'active') $$;

create function private.is_platform_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select private.is_active_user() and exists(select 1 from public.platform_admins where user_id = auth.uid()) $$;

create function private.has_business_role(b uuid, roles text[]) returns boolean
language sql stable security definer set search_path = '' as
$$ select private.is_active_user() and exists(
     select 1 from public.business_members where business_id = b and user_id = auth.uid() and role = any(roles)) $$;

create function private.business_is_active(b uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists(select 1 from public.businesses where id = b and status = 'active') $$;

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,email,full_name)
  values (new.id, coalesce(new.email,''), left(coalesce(new.raw_user_meta_data->>'full_name',''),120));
  insert into public.subscriptions(user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.touch_updated_at() returns trigger language plpgsql set search_path = '' as
$$ begin new.updated_at = now(); return new; end $$;
create trigger businesses_touch before update on public.businesses
  for each row execute function private.touch_updated_at();

-- Controlled write operations
create function public.create_business(
  p_name text, p_slug text, p_industry text, p_description text default '',
  p_country text default '', p_city text default '', p_contact_email text default '', p_phone text default ''
) returns uuid language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); new_id uuid; lim int;
begin
  if uid is null or not private.is_active_user() then raise exception 'not_allowed'; end if;
  if not (select business_registration_open from public.platform_settings) then raise exception 'registration_closed'; end if;
  -- lock the subscription row so parallel requests cannot exceed the plan limit
  select p.max_businesses into lim from public.subscriptions s join public.plans p on p.id = s.plan_id
    where s.user_id = uid for update of s;
  if lim is null or (select count(*) from public.businesses where owner_id = uid) >= lim then
    raise exception 'plan_limit';
  end if;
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

create function public.admin_set_business_status(p_business uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
declare b public.businesses;
begin
  if not private.is_platform_admin() then raise exception 'not_allowed'; end if;
  update public.businesses set status = p_status where id = p_business returning * into b;
  if b.id is null then raise exception 'not_found'; end if;
  insert into public.notifications(user_id,title,body)
  values (b.owner_id,'Business status changed', b.name || ' is now ' || p_status || '.');
  insert into public.audit_logs(actor_id,action,target) values (auth.uid(),'business.' || p_status,p_business::text);
end $$;

create function public.admin_set_user_status(p_user uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_platform_admin() then raise exception 'not_allowed'; end if;
  if exists(select 1 from public.platform_admins where user_id = p_user) then raise exception 'cannot_change_admin'; end if;
  update public.profiles set status = p_status where id = p_user;
  if not found then raise exception 'not_found'; end if;
  insert into public.audit_logs(actor_id,action,target) values (auth.uid(),'user.' || p_status,p_user::text);
end $$;

create function public.admin_set_registration(p_open boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_platform_admin() then raise exception 'not_allowed'; end if;
  update public.platform_settings set business_registration_open = p_open where id;
  insert into public.audit_logs(actor_id,action,target)
  values (auth.uid(),'settings.registration', p_open::text);
end $$;

create function public.am_i_platform_admin() returns boolean
language sql stable security definer set search_path = '' as $$ select private.is_platform_admin() $$;

-- Privileges: remove Supabase's broad defaults, then grant only what is needed
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.is_active_user(), private.is_platform_admin(),
  private.has_business_role(uuid,text[]), private.business_is_active(uuid) to authenticated;
grant execute on function public.create_business(text,text,text,text,text,text,text,text),
  public.admin_set_business_status(uuid,text), public.admin_set_user_status(uuid,text),
  public.admin_set_registration(boolean), public.am_i_platform_admin() to authenticated;

grant select on public.industries, public.plans to anon, authenticated;
grant select on public.profiles, public.platform_settings, public.subscriptions, public.businesses,
  public.business_members, public.applications, public.application_versions, public.notifications,
  public.usage_events, public.audit_logs to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant update (name,industry_slug,description,country,city,contact_email,phone,brand_color) on public.businesses to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.platform_admins enable row level security;
alter table public.platform_settings enable row level security;
alter table public.industries enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.applications enable row level security;
alter table public.application_versions enable row level security;
alter table public.notifications enable row level security;
alter table public.usage_events enable row level security;
alter table public.audit_logs enable row level security;

create policy read_all on public.industries for select using (true);
create policy read_all on public.plans for select using (true);
create policy read_all on public.platform_settings for select to authenticated using (true);
create policy own_or_admin on public.profiles for select to authenticated
  using (id = auth.uid() or private.is_platform_admin());
create policy own_update on public.profiles for update to authenticated
  using (id = auth.uid() and private.is_active_user()) with check (id = auth.uid());
create policy own_or_admin on public.subscriptions for select to authenticated
  using (user_id = auth.uid() or private.is_platform_admin());
create policy member_or_admin on public.businesses for select to authenticated
  using (private.has_business_role(id, array['owner','admin','staff']) or private.is_platform_admin());
create policy manager_update on public.businesses for update to authenticated
  using (status = 'active' and private.has_business_role(id, array['owner','admin']))
  with check (private.has_business_role(id, array['owner','admin']));
create policy member_or_admin on public.business_members for select to authenticated
  using (private.has_business_role(business_id, array['owner','admin','staff']) or private.is_platform_admin());
create policy member_or_admin on public.applications for select to authenticated
  using (private.has_business_role(business_id, array['owner','admin','staff']) or private.is_platform_admin());
create policy member_or_admin on public.application_versions for select to authenticated
  using (private.has_business_role(business_id, array['owner','admin','staff']) or private.is_platform_admin());
create policy own_read on public.notifications for select to authenticated
  using (user_id = auth.uid() and private.is_active_user());
create policy own_mark on public.notifications for update to authenticated
  using (user_id = auth.uid() and private.is_active_user()) with check (user_id = auth.uid());
create policy member_or_admin on public.usage_events for select to authenticated
  using (private.has_business_role(business_id, array['owner','admin','staff']) or private.is_platform_admin());
create policy admin_read on public.audit_logs for select to authenticated using (private.is_platform_admin());

-- Applications: all writes go through these functions
create function public.create_application(p_business uuid, p_name text, p_config jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare a uuid; v uuid; owner uuid; lim int;
begin
  if not (private.has_business_role(p_business, array['owner','admin']) and private.business_is_active(p_business)) then
    raise exception 'not_allowed'; end if;
  if jsonb_typeof(p_config) <> 'object' or pg_column_size(p_config) > 100000 then raise exception 'bad_config'; end if;
  select owner_id into owner from public.businesses where id = p_business;
  select p.max_applications into lim from public.subscriptions s join public.plans p on p.id = s.plan_id
    where s.user_id = owner for update of s;
  if lim is null or (select count(*) from public.applications x join public.businesses b on b.id = x.business_id
      where b.owner_id = owner) >= lim then raise exception 'plan_limit'; end if;
  insert into public.applications(business_id,name) values (p_business,left(p_name,120)) returning id into a;
  insert into public.application_versions(application_id,business_id,version,config) values (a,p_business,1,p_config) returning id into v;
  update public.applications set current_version_id = v where id = a;
  insert into public.notifications(user_id,title,body) values (auth.uid(),'Application created',left(p_name,120));
  return a;
end $$;

create function public.save_application(p_app uuid, p_name text, p_config jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare a public.applications; v uuid; n int;
begin
  select * into a from public.applications where id = p_app for update;
  if a.id is null or a.status = 'suspended'
     or not (private.has_business_role(a.business_id, array['owner','admin']) and private.business_is_active(a.business_id)) then
    raise exception 'not_allowed'; end if;
  if jsonb_typeof(p_config) <> 'object' or pg_column_size(p_config) > 100000 then raise exception 'bad_config'; end if;
  select coalesce(max(version),0)+1 into n from public.application_versions where application_id = p_app;
  insert into public.application_versions(application_id,business_id,version,config) values (p_app,a.business_id,n,p_config) returning id into v;
  update public.applications set name = left(p_name,120), current_version_id = v where id = p_app;
  insert into public.notifications(user_id,title,body) values (auth.uid(),'Application saved',left(p_name,120) || ' (version ' || n || ')');
end $$;

create function public.delete_application(p_app uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare a public.applications;
begin
  select * into a from public.applications where id = p_app;
  if a.id is null or not (private.has_business_role(a.business_id, array['owner','admin']) and private.business_is_active(a.business_id)) then
    raise exception 'not_allowed'; end if;
  update public.applications set current_version_id = null where id = p_app;
  delete from public.applications where id = p_app;
end $$;

revoke execute on function public.create_application(uuid,text,jsonb), public.save_application(uuid,text,jsonb),
  public.delete_application(uuid) from public, anon, authenticated;
grant execute on function public.create_application(uuid,text,jsonb), public.save_application(uuid,text,jsonb),
  public.delete_application(uuid) to authenticated;
