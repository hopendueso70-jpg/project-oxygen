"use client";
import { useState } from "react";
import { Err, Head, Loading, useLoad } from "@/components/ui";
import { isLive, supabase } from "@/lib/supabase";

async function load() {
  if (!isLive) return null;
  const db = supabase();
  if ((await db.rpc("am_i_platform_admin")).data !== true) return null;
  const [b, u, a, s] = await Promise.all([
    db.from("businesses").select("id,name,status").order("created_at", { ascending: false }).limit(100),
    db.from("profiles").select("id,email,status").order("created_at", { ascending: false }).limit(100),
    db.from("applications").select("id", { count: "exact", head: true }),
    db.from("platform_settings").select("business_registration_open").single(),
  ]);
  return { businesses: b.data ?? [], users: u.data ?? [], apps: a.count ?? 0, open: s.data?.business_registration_open as boolean };
}
export default function Admin() {
  const { data, error, reload } = useLoad(load); const [failed, setFailed] = useState("");
  async function call(fn: string, args: object) { const { error } = await supabase().rpc(fn, args); setFailed(error?.message ?? ""); reload(); }
  if (error) return <Err msg={error} />; if (data === undefined) return <Loading />;
  if (data === null) return <><Head title="Super admin" /><p className="card">Available only to the platform owner when Supabase is connected.</p></>;
  const section = (title: string, rows: { id: string; status: string; label: string }[], fn: string, key: string) => (
    <section className="mt-6"><h2 className="mb-2 font-semibold">{title}</h2><ul className="card divide-y divide-line !py-1">{rows.map((r) => <li key={r.id} className="flex items-center gap-3 py-2"><span className="min-w-0 flex-1 truncate text-sm">{r.label}<span className="block font-mono text-xs text-muted">{r.status}</span></span><button className="btn-2" onClick={() => call(fn, { [key]: r.id, p_status: r.status === "active" ? "suspended" : "active" })}>{r.status === "active" ? "Suspend" : "Restore"}</button></li>)}</ul></section>);
  return (<>
    <Head title="Super admin" sub={`${data.users.length} users · ${data.businesses.length} businesses · ${data.apps} applications (lists show latest 100)`} />
    <Err msg={failed} />
    <button className="btn-2 w-full" onClick={() => call("admin_set_registration", { p_open: !data.open })}>Business registration: {data.open ? "open (tap to close)" : "closed (tap to open)"}</button>
    {section("Businesses", data.businesses.map((b) => ({ ...b, label: b.name })), "admin_set_business_status", "p_business")}
    {section("Accounts", data.users.map((u) => ({ ...u, label: u.email })), "admin_set_user_status", "p_user")}
  </>);
}
