"use client";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

/** The project address and the PUBLIC key. Both are designed to sit in a website; what a person can do is limited by the database rules, not by hiding these. Never put a secret key here. */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://toojsiwhayzmiqhdvnyl.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY || "sb_publishable_Yk4c5FWTqB3wlPvhvp_mSw_S_mAqqBB";

export const SUPABASE_URL = URL; export const SUPABASE_KEY = KEY;
let client: SupabaseClient | null = null;
export function cloud(): SupabaseClient {
  return (client ??= createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }));
}

export type Plan = { plan: "free" | "pro"; status: string; billing: string | null; periodEnd: string | null; pro: boolean };
const FREE: Plan = { plan: "free", status: "none", billing: null, periodEnd: null, pro: false };

/** Reads the signed-in person's plan. The database decides who is Pro; the page only displays it. */
export async function loadPlan(): Promise<Plan> {
  const { data, error } = await cloud().from("subscriptions").select("plan,status,billing,current_period_end").maybeSingle();
  if (error || !data) return FREE;
  const end = data.current_period_end as string | null;
  const pro = data.plan === "pro" && (data.status === "active" || data.status === "cancelled") && !!end && new Date(end).getTime() > Date.now();
  return { plan: data.plan, status: data.status, billing: data.billing, periodEnd: end, pro };
}

export type Account = { ready: boolean; session: Session | null; plan: Plan };
export function useAccount(): Account {
  const [s, set] = useState<Account>({ ready: false, session: null, plan: FREE });
  useEffect(() => {
    let live = true;
    const apply = async (session: Session | null) => {
      const plan = session ? await loadPlan().catch(() => FREE) : FREE;
      if (live) set({ ready: true, session, plan });
    };
    cloud().auth.getSession().then(({ data }) => apply(data.session)).catch(() => live && set({ ready: true, session: null, plan: FREE }));
    const { data: sub } = cloud().auth.onAuthStateChange((_e, session) => { setTimeout(() => apply(session), 0); });
    return () => { live = false; sub.subscription.unsubscribe(); };
  }, []);
  return s;
}

export function friendlyAuthError(m: string): string {
  const t = m.toLowerCase();
  if (t.includes("invalid login")) return "That email and password do not match.";
  if (t.includes("already registered") || t.includes("already been registered")) return "That email already has an account. Try signing in.";
  if (t.includes("password") && t.includes("characters")) return "Use a password with at least 8 characters.";
  if (t.includes("rate limit") || t.includes("too many")) return "Too many tries. Please wait a few minutes and try again.";
  if (t.includes("email not confirmed")) return "Please open the confirmation email we sent you, then sign in.";
  if (t.includes("fetch") || t.includes("network")) return "Could not reach the server. Check your internet and try again.";
  return m;
}
