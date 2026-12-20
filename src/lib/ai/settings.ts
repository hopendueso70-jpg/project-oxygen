import { useEffect, useState } from "react";
import type { ProviderId } from "./providers";

/** The owner's AI key. Stored only in this browser, never in an application, backup or downloaded website. */
export type AiSettings = { provider: ProviderId; keys: Partial<Record<ProviderId, string>>; models: Partial<Record<ProviderId, string>>; remember: boolean };
const KEY = "oxygen.ai.v1";
const empty: AiSettings = { provider: "openai", keys: {}, models: {}, remember: true };
let mem: AiSettings | null = null; const subs = new Set<() => void>();

export function loadAi(): AiSettings {
  if (mem) return mem;
  let out = { ...empty };
  try { const raw = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY); if (raw) { const v = JSON.parse(raw); if (v && typeof v === "object") out = { ...empty, ...v, keys: { ...(v.keys ?? {}) }, models: { ...(v.models ?? {}) } }; } } catch {}
  mem = out; return out;
}
export function saveAi(s: AiSettings) {
  mem = s;
  try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); (s.remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(s)); } catch {}
  subs.forEach((f) => f());
}
export function clearAi() { saveAi({ ...empty }); try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch {} }
export function useAi(): [AiSettings, (s: AiSettings) => void] {
  const [s, setS] = useState<AiSettings>(empty);
  useEffect(() => { const f = () => setS({ ...loadAi() }); f(); subs.add(f); return () => { subs.delete(f); }; }, []);
  return [s, saveAi];
}
export const activeKey = (s: AiSettings) => s.keys[s.provider]?.trim() ?? "";
