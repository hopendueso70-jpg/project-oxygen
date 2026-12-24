"use client";
import { cloud } from "./cloud";
import type { AppConfig } from "./engine/config";

export type Note = { id: string; kind: "idea" | "preset"; title: string; body: string; preset: Record<string, unknown> | null; updated_at: string };

/** Notes live in the person's Pro cloud account. The database refuses writes from anyone who is not Pro. */
export async function listNotes(): Promise<Note[]> {
  const { data, error } = await cloud().from("notes").select("id,kind,title,body,preset,updated_at").order("updated_at", { ascending: false }).limit(200);
  if (error) throw new Error(error.message); return (data ?? []) as Note[];
}
export async function addNote(n: { kind: "idea" | "preset"; title: string; body?: string; preset?: Record<string, unknown> }) {
  const { data: u } = await cloud().auth.getUser(); if (!u.user) throw new Error("Please sign in first.");
  const { error } = await cloud().from("notes").insert({ user_id: u.user.id, kind: n.kind, title: n.title.slice(0, 120), body: (n.body ?? "").slice(0, 4000), preset: n.preset ?? null });
  if (error) throw new Error(error.message.includes("row-level") ? "Notes are part of Pro." : error.message);
}
export async function saveNote(id: string, p: { title: string; body: string }) {
  const { error } = await cloud().from("notes").update({ title: p.title.slice(0, 120), body: p.body.slice(0, 4000), updated_at: new Date().toISOString() }).eq("id", id); if (error) throw new Error(error.message);
}
export async function deleteNote(id: string) { const { error } = await cloud().from("notes").delete().eq("id", id); if (error) throw new Error(error.message); }

/** The look of an app, without its words or pictures. */
export const lookPreset = (c: AppConfig) => ({ design: c.design, theme: c.theme, heroLayout: c.heroLayout, brandColor: c.brandColor });
export function applyPreset(c: AppConfig, p: Record<string, unknown>): AppConfig {
  const d = (p.design ?? {}) as Partial<AppConfig["design"]>;
  return { ...c, theme: (p.theme as AppConfig["theme"]) ?? c.theme, heroLayout: (p.heroLayout as AppConfig["heroLayout"]) ?? c.heroLayout, brandColor: (p.brandColor as string) ?? c.brandColor, design: { ...c.design, ...d } };
}
