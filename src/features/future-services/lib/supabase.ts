import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
/** True when the Supabase project URL and anon key are set. */
export const isLive = Boolean(url && key);
/** Development and review builds only: keeps accounts in this browser so the interface can be tried without a database. */
export const isLocalPreview = !isLive && process.env.NEXT_PUBLIC_LOCAL_PREVIEW === "1";
/** A production build without Supabase settings cannot offer accounts. */
export const needsSetup = !isLive && !isLocalPreview;

let client: SupabaseClient | null = null;
export function supabase() {
  if (!isLive) throw new Error("Supabase is not configured");
  return (client ??= createClient(url!, key!, { auth: { flowType: "implicit", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }));
}
