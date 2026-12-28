"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Editor } from "@/components/Editor";
import { Preview } from "@/components/Preview";
import { Err, Field, Head } from "@/components/ui";
import { categories, isFreeCategory } from "@/lib/engine/catalog";
import { useAccount } from "@/lib/cloud";
import { whyInvalid, type AppConfig } from "@/lib/engine/config";
import { generateFromTemplate } from "@/lib/engine/template";
import { aiEdit } from "@/lib/ai/edit";
import { activeKey, useAi } from "@/lib/ai/settings";
import { track } from "@/lib/analytics";
import { store } from "@/lib/store";
import { suggestNames } from "@/lib/fun";

const example = "I own a construction and real estate company. I want customers to browse available land, search by location, compare prices, view property images and submit enquiries.";

export default function Create() {
  const router = useRouter();
  const [form, setForm] = useState({ prompt: "", category: "construction-real-estate", businessName: "", location: "", contactEmail: "", whatsapp: "", phone: "" });
  const [stage, setStage] = useState(""); const [config, setConfig] = useState<AppConfig>();
  const [tab, setTab] = useState<"preview" | "edit">("preview");
  const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const acc = useAccount(); const locked = !isFreeCategory(form.category) && !acc.plan.pro;
  const [ai] = useAi(); const aiReady = !!activeKey(ai) && !!ai.models[ai.provider]; const [useAiDraft, setUseAiDraft] = useState(true); const [note, setNote] = useState("");
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => { // "Template of the week" links here with a category and a starter description
    const q = new URLSearchParams(location.search); const cat = q.get("category"); const p = q.get("prompt");
    if (cat && cat in categories) setForm((f) => ({ ...f, category: cat, prompt: p ? p.slice(0, 600) : f.prompt }));
  }, []);
  const bind = (k: keyof typeof form) => ({ value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value }) });

  async function generate(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try {
      let result = generateFromTemplate(form); setNote("");
      for (const s of ["Reading your description", "Matching your category", "Selecting modules"]) { setStage(s); await new Promise((r) => setTimeout(r, 400)); }
      if (aiReady && useAiDraft) {
        setStage("Your AI is writing the draft (up to a minute)");
        try { result = await aiEdit(result, `Rewrite this first draft so it speaks specifically about this business, using only what the owner wrote: "${form.prompt.slice(0, 600)}". Replace generic wording. Do not invent facts. Choose a look that suits the business.`, ai); }
        catch (e) { setNote(`The AI step did not work (${(e as Error).message}) so this is the standard template draft. You can retry from the AI assistant in the editor.`); }
      }
      setConfig(result); track("draft_generated", { category: result.category }); setTab("preview"); window.scrollTo(0, 0);
    } catch { setError("Please check your business name and details."); }
    setStage("");
  }
  async function save() {
    if (!config) return; setSaving(true); setError("");
    { const why = whyInvalid(config); if (why) { setError(why); setSaving(false); return; } }
    try { const id = await store.createApp(config); track("app_created", { category: config.category }); router.push(`/app/edit?id=${id}`); }
    catch (e) { setError((e as Error).message); setSaving(false); }
  }

  if (stage) return <div className="card flex min-h-72 flex-col items-center justify-center gap-4 text-center" role="status"><div className="size-12 animate-spin rounded-full border-2 border-line border-t-cyan" /><p>{stage}…</p><p className="text-sm text-muted">Building your draft</p></div>;

  if (config) return (<>
    <Head title="Your application draft" sub="Built from your category and keywords. Review and edit every detail." />
    {note && <p role="status" className="card mb-4 border-amber-500/40 text-sm">{note}</p>}
    <div className="mb-4 flex flex-wrap gap-2">
      <button className={`chip ${tab === "preview" ? "chip-on" : ""}`} onClick={() => setTab("preview")}>Preview</button>
      <button className={`chip ${tab === "edit" ? "chip-on" : ""}`} onClick={() => setTab("edit")}>Edit</button>
      <button className="chip" onClick={() => setConfig(undefined)}>Start over</button>
    </div>
    <div hidden={tab !== "edit"}><Editor value={config} onChange={setConfig} /></div>{tab === "preview" && <Preview config={config} />}
    <div className="mt-4 space-y-3"><Err msg={error} /><button className="btn w-full" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save and continue editing"}</button></div>
  </>);

  return (<>
    <Head title="Create an application" sub="Describe what you need and get an editable draft." />
    <p className="card mb-4 border-cyan/40 text-sm">Pick your category and describe your business. Oxygen builds an editable draft from templates and the keywords in your description, then you change anything you like.</p>
    <form onSubmit={generate} className="card space-y-4">
      <Field label="Describe your business and what the app should do"><textarea required minLength={10} maxLength={2000} className="input min-h-36" placeholder={example} {...bind("prompt")} /></Field>
      <button type="button" className="min-h-11 text-sm text-accent" onClick={() => setForm({ ...form, prompt: example, category: "construction-real-estate" })}>Use the example</button>
      <Field label="Business name"><input required maxLength={120} className="input" {...bind("businessName")} /></Field>
      <div className="-mt-2 flex flex-wrap items-center gap-2"><button type="button" className="chip" onClick={() => setNames(suggestNames(form.category, form.prompt, form.location))}>💡 {names.length ? "More name ideas" : "Need a name? Get ideas"}</button>
        {names.map((n) => <button key={n} type="button" className="chip chip-on" onClick={() => setForm({ ...form, businessName: n })}>{n}</button>)}</div>
      <Field label="Business category"><select className="input" {...bind("category")}>{Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v.name}{isFreeCategory(k) ? "" : " (Pro)"}</option>)}</select></Field>
      {locked && <p role="status" className="text-sm text-muted">This category is part of Pro, which opens soon. Choose one of the free categories, or <a className="text-accent underline" href="/app/account/">sign in</a> if you already have Pro.</p>}
      <Field label="Location (optional)"><input maxLength={80} className="input" {...bind("location")} /></Field>
      <Field label="Contact email (optional)"><input type="email" maxLength={200} className="input" {...bind("contactEmail")} /></Field>
      <Field label="WhatsApp number with country code (optional)"><input type="tel" inputMode="tel" maxLength={19} placeholder="2348012345678" className="input" {...bind("whatsapp")} /></Field>
      <Field label="Phone number (optional)"><input type="tel" inputMode="tel" maxLength={24} className="input" {...bind("phone")} /></Field>
      <p className="text-sm text-muted">Customers can only reach you through the details you add. You can add Instagram, Facebook and other links in the editor.</p>
      {aiReady && <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 size-5" checked={useAiDraft} onChange={(e) => setUseAiDraft(e.target.checked)} /><span>Write the draft with my AI key ({ai.provider}). Uses a little of your allowance.</span></label>}
      <Err msg={error} /><button className="btn w-full" disabled={locked}>Generate application</button>
    </form>
  </>);
}
