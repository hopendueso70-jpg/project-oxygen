"use client";
import { useState } from "react";
import { api, status } from "@/lib/api";
import { appConfigSchema, type AppConfig } from "@/lib/engine/config";
import { useLoad } from "./ui";

const ideas = ["Make the design darker and more modern", "Add three questions about delivery", "Rewrite the about text in a warmer tone"];

/** Describe a change in words; Claude returns the updated content. Pictures and contact details are never touched. */
export function AiEdit({ value, onChange }: { value: AppConfig; onChange: (c: AppConfig) => void }) {
  const { data: svc } = useLoad(status);
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [prev, setPrev] = useState<AppConfig | null>(null);
  if (svc?.ai !== true) return null;
  async function run() {
    setBusy(true); setErr("");
    try {
      const { images, ...rest } = value; void images;
      const r = await api("/api/edit", { instruction: text, config: { ...rest, images: {} } });
      const next = appConfigSchema.parse({ ...r.config, images: value.images, prompt: value.prompt, generator: value.generator });
      setPrev(value); onChange(next); setText("");
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  return (
    <section className="card mb-4 space-y-3" aria-label="Ask AI to change this application">
      <b>Ask AI to change this</b>
      <p className="text-sm text-muted">Describe a change in plain words. Your pictures, name and contact details are kept. Check the result before you save.</p>
      <textarea className="input min-h-20" maxLength={500} aria-label="Describe the change" placeholder={ideas[0]} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex flex-wrap gap-2">{ideas.map((i) => <button key={i} type="button" className="chip" onClick={() => setText(i)}>{i}</button>)}</div>
      {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="button" className="btn" disabled={busy || text.trim().length < 3} onClick={run}>{busy ? "Working…" : "Apply change"}</button>
        {prev && <button type="button" className="btn-2" disabled={busy} onClick={() => { onChange(prev); setPrev(null); }}>Undo last AI change</button>}
      </div>
    </section>
  );
}
