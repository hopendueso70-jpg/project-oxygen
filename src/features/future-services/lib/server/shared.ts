// Server only. These variables have no NEXT_PUBLIC_ prefix, so they never reach the browser.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const hasDb = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const aiReady = () => hasDb && Boolean(process.env.ANTHROPIC_API_KEY);

export const fail = (error: string, status: number) => Response.json({ error }, { status });
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

/** Verifies the caller's token and returns a client that acts as that user (RLS applies). */
export async function caller(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token || !hasDb) return null;
  const db = createClient(url, anon, { ...noSession, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data } = await db.auth.getUser(token);
  return data.user ? { db, user: data.user } : null;
}
export const admin = () => createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, noSession);

/* ---------- Higgsfield images ---------- */
export const imagesReady = () => hasDb && Boolean(process.env.HIGGSFIELD_KEY_ID && process.env.HIGGSFIELD_KEY_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY);
const HF = "https://api.higgsfield.ai";
const hfHeaders = () => ({ Authorization: `Key ${process.env.HIGGSFIELD_KEY_ID}:${process.env.HIGGSFIELD_KEY_SECRET}`, "Content-Type": "application/json", Accept: "application/json" });
const hfHost = (u: string) => { try { const x = new URL(u); return x.protocol === "https:" && (x.hostname === "api.higgsfield.ai" || x.hostname.endsWith(".higgsfield.ai")); } catch { return false; } };

export async function hfSubmit(prompt: string, aspect: string): Promise<{ request_id: string; status_url: string }> {
  const model = (process.env.HIGGSFIELD_MODEL || "higgsfield-ai/soul/v2/standard").replace(/^\/+/, "");
  const r = await fetch(`${HF}/${model}`, { method: "POST", headers: hfHeaders(), body: JSON.stringify({ prompt, aspect_ratio: aspect }), signal: AbortSignal.timeout(20000), cache: "no-store" });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.request_id || !j?.status_url || !hfHost(j.status_url)) { console.error("higgsfield submit", r.status, JSON.stringify(j)?.slice(0, 300)); throw new Error("submit"); }
  return { request_id: String(j.request_id), status_url: String(j.status_url) };
}
export async function hfPoll(statusUrl: string): Promise<{ state: "pending" | "failed" | "nsfw" | "completed"; url?: string }> {
  if (!hfHost(statusUrl)) throw new Error("bad status url");
  const r = await fetch(statusUrl, { headers: hfHeaders(), signal: AbortSignal.timeout(15000), cache: "no-store" });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw new Error("poll");
  if (j.status === "completed") { const u = j.images?.[0]?.url ?? j.output?.images?.[0]?.url; return u ? { state: "completed", url: String(u) } : { state: "failed" }; }
  if (j.status === "nsfw") return { state: "nsfw" };
  if (["failed", "canceled"].includes(j.status)) return { state: "failed" };
  return { state: "pending" };
}
/** Higgsfield result links expire, so the picture is copied into our own storage. */
export async function saveRemoteImage(url: string, userId: string): Promise<string> {
  const u = new URL(url);
  if (u.protocol !== "https:" || /^(localhost|\[|\d+\.\d+\.\d+\.\d+$)/.test(u.hostname)) throw new Error("bad image url");
  const r = await fetch(u, { signal: AbortSignal.timeout(25000), cache: "no-store" });
  const type = (r.headers.get("content-type") ?? "").split(";")[0];
  if (!r.ok || !/^image\/(png|jpeg|webp)$/.test(type)) throw new Error("bad image");
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 5_000_000 || buf.length < 100) throw new Error("bad image size");
  const path = `${userId}/${crypto.randomUUID()}.${type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg"}`;
  const up = await admin().storage.from("app-images").upload(path, buf, { contentType: type });
  if (up.error) throw new Error("storage");
  return admin().storage.from("app-images").getPublicUrl(path).data.publicUrl;
}
