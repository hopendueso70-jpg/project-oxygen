"use client";
import { useState } from "react";
import { Field } from "./ui";
import type { AppConfig } from "@/lib/engine/config";
import { aiEdit, summarize, type Change } from "@/lib/ai/edit";
import { AiError, bestModel, listModels, providerById, providers } from "@/lib/ai/providers";
import { activeKey, clearAi, useAi } from "@/lib/ai/settings";

/** Choose a provider, paste your own key, test it and pick a model. Used in Settings and inside the editor. */
export function AiConnect({ compact }: { compact?: boolean }) {
  const [s, save] = useAi(); const p = providerById(s.provider)!; const key = s.keys[s.provider] ?? ""; const model = s.models[s.provider] ?? "";
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null); const [models, setModels] = useState<string[]>([]);
  const setKey = (v: string) => { save({ ...s, keys: { ...s.keys, [s.provider]: v.trim() } }); setMsg(null); setModels([]); };
  async function test() {
    setBusy(true); setMsg(null);
    try {
      const ids = await listModels(p, key.trim()); setModels(ids);
      const cur = model && ids.includes(model) ? model : bestModel(p, ids);
      save({ ...s, models: { ...s.models, [s.provider]: cur } });
      setMsg({ ok: true, t: `Connected. ${ids.length} models available. Using ${cur}.` });
    } catch (e) { setMsg({ ok: false, t: e instanceof AiError ? e.message : "Could not connect." }); }
    setBusy(false);
  }
  return (<div className="space-y-4">
    {!compact && <p className="text-sm text-muted">Add your own key from an AI provider to rewrite text, translate, write search descriptions and restyle your website. You pay the provider directly, or use a free plan where they offer one. Oxygen pays nothing and never sees your key or your text.</p>}
    <div><span className="mb-2 block text-sm text-muted">Provider</span><div className="flex flex-wrap gap-2">{providers.map((x) => <button type="button" key={x.id} aria-pressed={s.provider === x.id} className={`chip ${s.provider === x.id ? "chip-on" : ""}`} onClick={() => { save({ ...s, provider: x.id }); setMsg(null); setModels([]); }}>{x.name}{s.keys[x.id] ? " ✓" : ""}</button>)}</div>
      <p className="mt-2 text-sm text-muted">{p.free} <a className="text-accent underline" href={p.keyUrl} target="_blank" rel="noopener noreferrer">Get a key ↗</a></p></div>
    <Field label={`${p.name} key`}><div className="flex gap-2"><input className="input min-w-0 flex-1" type={show ? "text" : "password"} autoComplete="off" spellCheck={false} placeholder={p.keyHint} maxLength={400} value={key} onChange={(e) => setKey(e.target.value)} /><button type="button" className="chip" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div></Field>
    <div className="flex flex-wrap gap-2"><button type="button" className="btn" disabled={busy || !key.trim()} onClick={test}>{busy ? "Testing…" : "Test connection"}</button>{key && <button type="button" className="btn-2" onClick={() => { save({ ...s, keys: { ...s.keys, [s.provider]: "" }, models: { ...s.models, [s.provider]: "" } }); setMsg(null); setModels([]); }}>Remove this key</button>}</div>
    {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-green-400" : "text-red-400"}`}>{msg.t}</p>}
    {(models.length > 0 || model) && <Field label="Model">
      {models.length > 0 ? <select className="input" value={model} onChange={(e) => save({ ...s, models: { ...s.models, [s.provider]: e.target.value } })}>{models.map((m) => <option key={m}>{m}</option>)}</select>
        : <input className="input" maxLength={120} value={model} onChange={(e) => save({ ...s, models: { ...s.models, [s.provider]: e.target.value.trim() } })} />}</Field>}
    {p.browser === "unconfirmed" && <p className="text-xs text-muted">Not every provider allows requests straight from a website. Test connection tells you whether {p.name} works from your browser. If it does not, try another provider.</p>}
    <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 size-5" checked={s.remember} onChange={(e) => save({ ...s, remember: e.target.checked })} /><span>Remember my key on this device. Turn this off to keep it only until you close this tab.</span></label>
    <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm"><b>Keep your key safe.</b> It is stored only in this browser, as plain text. Anyone who uses this browser could use your key, so never do this on a shared or public computer. It is never saved in your applications, backups or downloaded websites. Your requests go directly from your browser to {p.name}, and your website text is handled under their rules. Set a spending limit in your provider account, and remove or regenerate the key if you lose the device.
      {(Object.values(s.keys).some(Boolean)) && <button type="button" className="mt-2 block text-accent underline" onClick={() => { clearAi(); setMsg(null); setModels([]); }}>Forget all my keys on this device</button>}</div>
  </div>);
}

const quick: [string, string][] = [
  ["Friendlier tone", "Rewrite the tagline, about text and item descriptions in a warmer, friendlier tone. Keep all facts the same."],
  ["Search title and description", "Write a short Google search title and description for this business in seoTitle and seoDescription."],
  ["Shorter and clearer", "Make the about text and every item description shorter and clearer. Keep all facts the same."],
  ["Fresh look", "Change the look to suit this business: choose a different palette, fonts and layouts from the allowed lists. Do not change any text."],
];
const langs = ["French", "Hausa", "Yoruba", "Igbo", "Nigerian Pidgin", "Swahili", "Spanish", "Portuguese", "Arabic"];

export function AiPanel({ value: c, onChange }: { value: AppConfig; onChange: (c: AppConfig) => void }) {
  const [s] = useAi(); const ready = !!activeKey(s) && !!s.models[s.provider];
  const [ask, setAsk] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const [pending, setPending] = useState<{ cfg: AppConfig; changes: Change[] } | null>(null); const [undo, setUndo] = useState<AppConfig | null>(null); const [done, setDone] = useState("");
  async function run(instruction: string) {
    setBusy(true); setErr(""); setPending(null); setDone("");
    try { const cfg = await aiEdit(c, instruction, s); const changes = summarize(c, cfg); if (!changes.length) setErr("The AI made no changes. Try describing the change differently."); else setPending({ cfg, changes }); }
    catch (e) { setErr(e instanceof AiError ? e.message : e instanceof Error && e.name === "ZodError" ? "The AI answer could not be used. Try again." : "Something went wrong. Try again."); }
    setBusy(false);
  }
  return (<div className="space-y-4">
    {!ready && <><p className="text-sm text-muted">Connect your own AI key first. It takes about a minute.</p><AiConnect compact /></>}
    {ready && <>
      <p className="text-sm text-muted">Using <b>{providerById(s.provider)?.name}</b> ({s.models[s.provider]}). Nothing changes until you press <b>Apply</b>. <a className="text-accent underline" href="/app/account/">Change provider</a></p>
      <div className="flex flex-wrap gap-2">{quick.map(([l, t]) => <button type="button" key={l} className="chip" disabled={busy} onClick={() => run(t)}>{l}</button>)}</div>
      <div className="flex gap-2"><select className="input min-w-0 flex-1" aria-label="Language" id="ai-lang" defaultValue="French">{langs.map((l) => <option key={l}>{l}</option>)}</select><button type="button" className="chip" disabled={busy} onClick={() => run(`Translate the whole website into ${(document.getElementById("ai-lang") as HTMLSelectElement).value}.`)}>Translate site</button></div>
      <Field label="Or tell the AI what to change"><textarea className="input min-h-24" maxLength={500} placeholder="Example: add three FAQs about delivery, and make the about text mention that we are family owned" value={ask} onChange={(e) => setAsk(e.target.value)} /></Field>
      <button type="button" className="btn w-full" disabled={busy || ask.trim().length < 3} onClick={() => run(ask.trim())}>{busy ? "Thinking… this can take up to a minute" : "Ask AI"}</button>
    </>}
    {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
    {done && <p role="status" className="text-sm text-green-400">{done}</p>}
    {pending && <div className="rounded-xl border border-accent/50 p-3 text-sm"><b>The AI suggests these changes</b>
      <ul className="mt-2 space-y-2">{pending.changes.map((x, i) => <li key={i} className={x.warn ? "text-amber-400" : ""}><b>{x.label}</b>{x.before !== undefined && <div className="mt-1 break-words text-muted line-through">{x.before.slice(0, 220)}</div>}{x.after !== undefined && <div className="mt-1 break-words">{x.after.slice(0, 220)}</div>}</li>)}</ul>
      <p className="mt-3 text-xs text-muted">AI can make mistakes or invent details. Read everything before you apply it, especially prices and facts about your business.</p>
      <div className="mt-3 flex gap-2"><button type="button" className="btn flex-1" onClick={() => { setUndo(c); onChange(pending.cfg); setPending(null); setDone("Applied. Check the Preview, then press Save. You can undo it below."); }}>Apply</button><button type="button" className="btn-2 flex-1" onClick={() => setPending(null)}>Discard</button></div></div>}
    {undo && <button type="button" className="chip" onClick={() => { onChange(undo); setUndo(null); setDone("Undone."); }}>Undo last AI change</button>}
  </div>);
}
