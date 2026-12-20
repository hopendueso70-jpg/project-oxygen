import { isLive, supabase } from "./supabase";
export type Status = { ai: boolean; images: boolean };
export async function status(): Promise<Status> {
  const off = { ai: false, images: false };
  if (!isLive) return off;
  try { const r = await fetch("/api/status"); return r.ok ? await r.json() : off; } catch { return off; }
}
export async function api(path: string, body?: object) {
  const { data } = await supabase().auth.getSession();
  const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` }, body: JSON.stringify(body ?? {}) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? "Request failed");
  return j;
}
export async function apiGet(path: string) {
  const { data } = await supabase().auth.getSession();
  const r = await fetch(path, { headers: { Authorization: `Bearer ${data.session?.access_token}` }, cache: "no-store" });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? "Request failed");
  return j;
}
