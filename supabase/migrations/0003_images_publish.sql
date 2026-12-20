-- Images (Higgsfield + uploads), publishing, public enquiries. Run after 0002.
alter table public.plans add column monthly_images int not null default 10;
update public.plans set monthly_images = 100 where id = 'pro';

create table public.image_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  request_id text, status_url text,
  status text not null default 'reserved' check (status in ('reserved','pending','completed','failed')),
  url text,
  created_at timestamptz not null default now()
);
create index on public.image_jobs(user_id, created_at);
alter table public.image_jobs enable row level security;
revoke all on public.image_jobs from anon, authenticated;
grant select, insert, update on public.image_jobs to service_role;

create function public.reserve_image_job() returns uuid
language plpgsql security definer set search_path = '' as $$
declare n int; j uuid;
begin
  if auth.uid() is null or not private.is_active_user() then raise exception 'not_allowed'; end if;
  perform 1 from public.subscriptions where user_id = auth.uid() for update;
  select count(*) into n from public.image_jobs
    where user_id = auth.uid() and status <> 'failed' and created_at >= date_trunc('month', now());
  if n >= (private.plan_for(auth.uid())).monthly_images then raise exception 'image_limit'; end if;
  insert into public.image_jobs(user_id) values (auth.uid()) returning id into j;
  return j;
end $$;

create or replace function public.my_plan() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('name', p.name, 'id', p.id, 'max_businesses', p.max_businesses,
    'max_applications', p.max_applications, 'monthly_ai', p.monthly_ai_generations, 'monthly_images', p.monthly_images,
    'ai_used', (select count(*) from public.ai_generations g where g.user_id = auth.uid() and g.created_at >= date_trunc('month', now())),
    'images_used', (select count(*) from public.image_jobs j where j.user_id = auth.uid() and j.status <> 'failed' and j.created_at >= date_trunc('month', now())),
    'ends', (select current_period_end from public.subscriptions where user_id = auth.uid()))
  from private.plan_for(auth.uid()) p $$;

-- Enquiries submitted through published applications
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  kind text not null check (kind in ('enquiry','booking','appointment','order')),
  name text not null check (char_length(name) between 1 and 120),
  contact text not null check (char_length(contact) between 3 and 200),
  message text not null default '' check (char_length(message) <= 2000),
  status text not null default 'new' check (status in ('new','handled')),
  created_at timestamptz not null default now()
);
create index on public.enquiries(business_id, created_at desc);
create index on public.enquiries(application_id, created_at);
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
grant select on public.enquiries to authenticated;
grant update (status) on public.enquiries to authenticated;
create policy member_or_admin on public.enquiries for select to authenticated
  using (private.has_business_role(business_id, array['owner','admin','staff']) or private.is_platform_admin());
create policy member_update on public.enquiries for update to authenticated
  using (private.has_business_role(business_id, array['owner','admin','staff']))
  with check (private.has_business_role(business_id, array['owner','admin','staff']));

create function public.publish_application(p_app uuid, p_slug text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.applications;
begin
  select * into a from public.applications where id = p_app for update;
  if a.id is null or a.status = 'suspended'
     or not (private.has_business_role(a.business_id, array['owner','admin']) and private.business_is_active(a.business_id)) then
    raise exception 'not_allowed'; end if;
  if a.current_version_id is null then raise exception 'bad_config'; end if;
  if p_slug !~ '^[a-z0-9]([a-z0-9-]{1,46}[a-z0-9])$' or p_slug in
     ('www','app','api','admin','auth','login','signup','dashboard','oxygen','mail','support','site','s','reset') then
    raise exception 'slug_reserved'; end if;
  begin
    update public.applications set status = 'published', subdomain = p_slug where id = p_app;
  exception when unique_violation then raise exception 'slug_taken';
  end;
  insert into public.notifications(user_id,title,body) values (auth.uid(),'Application published', a.name || ' is live.');
  insert into public.audit_logs(actor_id,action,target) values (auth.uid(),'application.published',p_app::text);
end $$;

create function public.unpublish_application(p_app uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.applications;
begin
  select * into a from public.applications where id = p_app for update;
  if a.id is null or a.status = 'suspended'
     or not private.has_business_role(a.business_id, array['owner','admin']) then raise exception 'not_allowed'; end if;
  update public.applications set status = 'draft', subdomain = null where id = p_app;
  insert into public.audit_logs(actor_id,action,target) values (auth.uid(),'application.unpublished',p_app::text);
end $$;

-- Public read of a published application (no login needed)
create function public.get_published_app(p_slug text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('name', a.name, 'config', v.config)
  from public.applications a
  join public.application_versions v on v.id = a.current_version_id
  join public.businesses b on b.id = a.business_id
  join public.profiles p on p.id = b.owner_id
  where a.subdomain = p_slug and a.status = 'published' and b.status = 'active' and p.status = 'active' $$;

create function public.submit_enquiry(p_slug text, p_kind text, p_name text, p_contact text, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
declare a record; n int;
begin
  select ap.id as app_id, ap.business_id, b.owner_id, ap.name into a
  from public.applications ap join public.businesses b on b.id = ap.business_id
  join public.profiles p on p.id = b.owner_id
  where ap.subdomain = p_slug and ap.status = 'published' and b.status = 'active' and p.status = 'active';
  if not found then raise exception 'not_found'; end if;
  select count(*) into n from public.enquiries where application_id = a.app_id and created_at > now() - interval '1 hour';
  if n >= 30 then raise exception 'rate_limited'; end if;
  insert into public.enquiries(application_id,business_id,kind,name,contact,message)
  values (a.app_id, a.business_id, p_kind, btrim(p_name), btrim(p_contact), left(coalesce(p_message,''), 2000));
  insert into public.notifications(user_id,title,body) values (a.owner_id, 'New ' || p_kind, left(btrim(p_name), 60) || ' via ' || left(a.name, 60));
end $$;

revoke execute on function public.reserve_image_job(), public.publish_application(uuid,text), public.unpublish_application(uuid),
  public.get_published_app(text), public.submit_enquiry(text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.reserve_image_job(), public.publish_application(uuid,text), public.unpublish_application(uuid) to authenticated;
grant execute on function public.get_published_app(text), public.submit_enquiry(text,text,text,text,text) to anon, authenticated;

-- Photo storage: public read, writes only inside your own folder
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('app-images','app-images', true, 5242880, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
create policy "app-images upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'app-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "app-images delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'app-images' and (storage.foldername(name))[1] = auth.uid()::text);
