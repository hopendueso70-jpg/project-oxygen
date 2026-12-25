"use client";
import { cloud, loadPlan } from "./cloud";
import { appConfigSchema, type AppConfig } from "./engine/config";

/** Cloud save for Pro accounts. Pictures go to private-folder storage, the rest of the app is a small row in the database. The database refuses non-Pro writes. */
export const syncState = { message: "", error: "" };
const uploaded = new Map<string, string>();

async function who(): Promise<string | null> {
  const { data } = await cloud().auth.getSession(); if (!data.session) return null;
  const p = await loadPlan().catch(() => null); return p?.pro ? data.session.user.id : null;
}
function hash(s: string) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

async function toStorage(userId: string, appId: string, images: AppConfig["images"]): Promise<AppConfig["images"]> {
  const out: AppConfig["images"] = {};
  for (const [slot, url] of Object.entries(images)) {
    if (!url.startsWith("data:")) { out[slot] = url; continue; }
    const key = `${appId}:${slot}:${hash(url)}`; const hit = uploaded.get(key); if (hit) { out[slot] = hit; continue; }
    const mime = url.slice(5, url.indexOf(";")); const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
    const blob = await (await fetch(url)).blob(); const path = `${userId}/${appId}/${slot.replace(/[^a-z0-9-]/gi, "_")}-${hash(url)}.${ext}`;
    const { error } = await cloud().storage.from("pictures").upload(path, blob, { upsert: true, contentType: mime }); if (error) throw new Error(error.message);
    const pub = cloud().storage.from("pictures").getPublicUrl(path).data.publicUrl; uploaded.set(key, pub); out[slot] = pub;
  }
  return out;
}

export async function pushApp(localId: string, config: AppConfig): Promise<void> {
  try {
    const userId = await who(); if (!userId) return;
    const images = await toStorage(userId, localId, config.images);
    const { error } = await cloud().from("apps").upsert({ user_id: userId, local_id: localId, name: config.businessName.slice(0, 120), config: { ...config, images }, updated_at: new Date().toISOString() }, { onConflict: "user_id,local_id" });
    if (error) throw new Error(error.message);
    syncState.message = "Saved to your account"; syncState.error = "";
  } catch (e) { syncState.error = `Cloud save failed: ${(e as Error).message}`; }
}
export async function removeApp(localId: string): Promise<void> {
  try { const userId = await who(); if (!userId) return; await cloud().from("apps").delete().eq("user_id", userId).eq("local_id", localId); } catch {}
}
/** Apps that exist in the account but not on this device. Nothing already on this device is overwritten. */
export async function pullMissing(have: string[]): Promise<{ id: string; config: AppConfig }[]> {
  const userId = await who(); if (!userId) return [];
  const { data, error } = await cloud().from("apps").select("local_id,config").eq("user_id", userId).limit(200);
  if (error || !data) return [];
  return data.flatMap((r) => { if (!r.local_id || have.includes(r.local_id)) return []; const c = appConfigSchema.safeParse(r.config); return c.success ? [{ id: r.local_id as string, config: c.data }] : []; });
}
