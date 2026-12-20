// Parked code: the account-backed store (Supabase). Not used by the current release. See README in this folder.
import { appConfigSchema } from "@/lib/engine/config";
import type { Store } from "@/lib/store";
import { authMessage } from "./lib/authErrors";
import { supabase } from "./lib/supabase";

/* ---------- Production: Supabase with Row Level Security ---------- */
const messages: Record<string, string> = {
  plan_limit: "You have reached your free allowance for this.", ai_limit: "You have used this month's AI drafts.", image_limit: "You have used this month's AI pictures.",
  registration_closed: "Business registration is currently closed.", not_allowed: "You do not have permission to do that.",
  slug_reserved: "That business name is not allowed.", bad_url: "Enter your website address starting with https://", bad_config: "That application data is not valid.",
};
function check(r: { data: unknown; error: { message: string; code?: string } | null }): any {
  if (r.error) {
    const known = messages[r.error.message]; if (known) throw new Error(known);
    console.error("database error", r.error.message);
    throw new Error(r.error.code === "PGRST301" || /jwt/i.test(r.error.message) ? "Your session has expired. Please sign in again." : "Something went wrong. Please try again.");
  }
  return r.data;
}
async function myId() {
  const { data } = await supabase().auth.getSession();
  if (!data.session) throw new Error("Please sign in again.");
  return data.session.user.id;
}
async function myBusinesses(): Promise<Business[]> {
  const rows = check(await supabase().from("business_members").select("businesses(id,name,industry_slug,status)").eq("user_id", await myId())) as any[];
  return rows.map((r) => ({ id: r.businesses.id, name: r.businesses.name, category: r.businesses.industry_slug, status: r.businesses.status }));
}

const live: Store = {
  async user() {
    const { data } = await supabase().auth.getSession();
    const u = data.session?.user; if (!u) return null;
    const p = check(await supabase().from("profiles").select("full_name,status").eq("id", u.id).single()) as any;
    if (p.status === "suspended") { await supabase().auth.signOut(); return null; }
    return { name: p.full_name || u.email!.split("@")[0], email: u.email! };
  },
  async signUp(name, email, password) {
    const { data, error } = await supabase().auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${location.origin}/app` } });
    if (error) throw new Error(authMessage(error));
    return data.session ? "in" : "confirm";
  },
  async signIn(email, password) { const { error } = await supabase().auth.signInWithPassword({ email, password }); if (error) throw new Error(authMessage(error)); },
  async signOut() { const { error } = await supabase().auth.signOut(); if (error) console.error("sign out", error.message); },
  async apps() {
    const ids = (await myBusinesses()).map((b) => b.id); if (!ids.length) return [];
    const rows = check(await supabase().from("applications")
      .select("id,name,status,live_url,delivery,created_at,application_versions!applications_current_version_id_id_fkey(config)")
      .in("business_id", ids).order("created_at", { ascending: false })) as any[];
    return rows.flatMap((r) => {
      const v = Array.isArray(r.application_versions) ? r.application_versions[0] : r.application_versions;
      const c = appConfigSchema.safeParse(v?.config);
      return c.success ? [{ id: r.id, name: r.name, status: r.status, liveUrl: r.live_url ?? null, delivery: r.delivery ?? {}, config: c.data, createdAt: r.created_at }] : [];
    });
  },
  businesses: myBusinesses,
  async createApp(config, businessId) {
    const c = appConfigSchema.parse(config);
    if (!businessId) {
      const base = c.businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 38) || "business";
      businessId = check(await supabase().rpc("create_business", {
        p_name: c.businessName, p_slug: `${base}-${Math.random().toString(36).slice(2, 7)}`, p_industry: c.category,
        p_description: c.prompt, p_city: c.location.slice(0, 80), p_contact_email: c.contactEmail,
      })) as string;
    }
    return check(await supabase().rpc("create_application", { p_business: businessId, p_name: c.businessName, p_config: c })) as string;
  },
  async saveApp(id, config) { const c = appConfigSchema.parse(config); check(await supabase().rpc("save_application", { p_app: id, p_name: c.businessName, p_config: c })); },
  async deleteApp(id) { check(await supabase().rpc("delete_application", { p_app: id })); },
  async usage() {
    const r = check(await supabase().rpc("my_plan")) as any; const p = Array.isArray(r) ? r[0] : r; if (!p) return [];
    const n = (await supabase().from("applications").select("id", { count: "exact", head: true })).count ?? 0;
    return [["Applications", n, p.max_applications], ["AI generations this month", p.ai_used ?? 0, p.monthly_ai], ["Images this month", p.images_used ?? 0, p.monthly_images]];
  },
  async saveDelivery(id, steps, liveUrl) { check(await supabase().rpc("save_delivery", { p_app: id, p_steps: steps, p_url: liveUrl })); },
  async activity() {
    const rows = check(await supabase().from("notifications").select("id,title,body,created_at").eq("user_id", await myId()).order("created_at", { ascending: false }).limit(50)) as any[];
    return rows.map((r) => ({ id: r.id, title: r.title, body: r.body, at: r.created_at }));
  },
};

export const liveStore = live;
