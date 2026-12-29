"use client";
import { useRef, useState } from "react";
import { categories, imagePromptFor, modules } from "@/lib/engine/catalog";
import { moduleIds, newId, type AppConfig } from "@/lib/engine/config";
import { uploadImage, type Aspect } from "@/lib/images";
import { Art } from "./Art";
import { Field } from "./ui";
import { AiPanel } from "./AiPanel";
import { limits } from "@/lib/pro";
import { readiness, surprise } from "@/lib/fun";
import { dietTags } from "@/lib/engine/config";
import { useAccount } from "@/lib/cloud";
import { LegalPanel, Model3DPanel, ContactPanel, OrderSystemPanel, PortfolioPanel, StorePanel, PaymentsPanel, TrackingPanel, LogoPanel, LookPanel, OrderPanel, PricePanel, ShareAndStats } from "./DesignEditor";

type Props = { value: AppConfig; onChange: (c: AppConfig) => void };
const Section = ({ title, hint, children, open }: { title: string; hint?: string; children: React.ReactNode; open?: boolean }) => (
  <details open={open} className="card group">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3"><span><b>{title}</b>{hint && <span className="block text-sm text-muted">{hint}</span>}</span><span aria-hidden className="text-muted transition group-open:rotate-90">›</span></summary>
    <div className="mt-4 space-y-4">{children}</div>
  </details>
);

function Slot({ c, slot, onImage, label }: { c: AppConfig; slot: string; onImage: (u: string | null) => void; label: string }) {
  const [busy, setBusy] = useState(""); const [err, setErr] = useState(""); const file = useRef<HTMLInputElement>(null);
  const img = c.images[slot]; const motif = categories[c.category]?.motif ?? "shapes";
  async function run(kind: "up", f: File) {
    setBusy(kind); setErr("");
    try { onImage(await uploadImage(f)); } catch (e) { setErr((e as Error).message); }
    setBusy("");
  }
  return (
    <div className="rounded-xl border border-line p-3">
      <div className="flex items-center gap-3">
        <div className="size-14 shrink-0 overflow-hidden rounded-lg">{img ? <img src={img} alt="" className="size-full object-cover" /> : <Art seed={c.businessName + slot} color={c.brandColor} motif={motif} dark />}</div>
        <div className="min-w-0 flex-1"><b className="block truncate text-sm">{label}</b><span className="text-xs text-muted">{img ? "Picture set" : "Designed artwork"}</span></div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="chip" disabled={!!busy} onClick={() => file.current?.click()}>{busy === "up" ? "Uploading…" : "Upload photo"}</button>
        {img && <button type="button" className="chip" disabled={!!busy} onClick={() => onImage(null)}>Remove</button>}
        <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) run("up", f); }} />
      </div>
      {err && <p role="alert" className="mt-2 text-sm text-red-400">{err}</p>}
    </div>
  );
}

export function Editor({ value: c, onChange }: Props) {
  const isPro = useAccount().plan.pro;
  const latest = useRef(c); latest.current = c;
  const set = (p: Partial<AppConfig>) => onChange({ ...c, ...p });
  const setImage = (slot: string, url: string | null) => { const cur = latest.current; const images = { ...cur.images }; if (url) images[slot] = url; else delete images[slot]; onChange({ ...cur, images }); };
  const text = (k: "businessName" | "tagline" | "location" | "contactEmail" | "cta" | "hours" | "whatsapp", label: string, max: number, type = "text") => (
    <Field label={label}><input type={type} inputMode={k === "whatsapp" ? "tel" : undefined} className="input" maxLength={max} value={c[k]} onChange={(e) => set({ [k]: k === "whatsapp" ? e.target.value.replace(/[^\d+]/g, "") : e.target.value })} /></Field>
  );
  const upd = <K extends "items" | "gallery" | "faqs" | "stats" | "testimonials" | "team">(k: K, id: string, p: Partial<AppConfig[K][number]>) => set({ [k]: (c[k] as any[]).map((x) => (x.id === id ? { ...x, ...p } : x)) } as any);
  const del = (k: "items" | "gallery" | "faqs" | "stats" | "testimonials" | "team", id: string) => { const images = { ...c.images }; for (const key of Object.keys(images)) if (key.endsWith(`-${id}`)) delete images[key]; set({ [k]: (c[k] as any[]).filter((x) => x.id !== id), images } as any); };
  const Del = ({ onClick }: { onClick: () => void }) => <button type="button" className="chip text-red-400" onClick={onClick}>Remove</button>;
  const itemsLabel = categories[c.category]?.itemsLabel ?? "Items";

  const rd = readiness(c); const R = 22, C = 2 * Math.PI * R;
  return (
    <div className="space-y-3">
      <div className="card flex items-center gap-4" role="status">
        <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden className="shrink-0 -rotate-90"><circle cx="28" cy="28" r={R} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="6" /><circle cx="28" cy="28" r={R} fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - rd.pct / 100)} style={{ transition: "stroke-dashoffset .5s ease" }} /></svg>
        <div className="min-w-0 flex-1"><b>Your site is {rd.pct}% ready</b><p className="text-sm text-muted">Next: {rd.tip}</p></div>
        <button type="button" className="chip shrink-0" onClick={() => onChange({ ...c, ...surprise(c, isPro) })} title="Try a random new look">🎲 Surprise me</button>
      </div>
      <Section title="Basics" open>
        {text("businessName", "Business name", 120)}{text("tagline", "Headline", 160)}
        <Field label="About"><textarea className="input min-h-24" maxLength={1000} value={c.about} onChange={(e) => set({ about: e.target.value })} /></Field>
        {text("cta", "Main button text", 40)}{text("location", "Location", 120)}{text("hours", "Opening hours (optional)", 120)}
        <p className="text-sm text-muted">Email, phone, WhatsApp and social links are in “Contact and social links” below.</p>
      </Section>

      <Section title="AI assistant" hint="Use your own AI key to rewrite, translate or restyle"><AiPanel value={c} onChange={onChange} /></Section>

      <Section title="Logo and icon" hint="Upload or design your logo, and set your browser tab icon"><LogoPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Look" hint="Style, colours, fonts and layouts"><LookPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="3D products and scene (Pro)" hint="Orbit layout: turn products into 3D, pick the background"><Model3DPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Terms, privacy, refund and copyright" hint="Upload a PDF or type it; copyright line on or off"><LegalPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Home page sections" hint="Choose and reorder what appears"><OrderPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Contact and social links" hint="How customers reach you"><ContactPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Online payments" hint="PayPal and Paystack buttons on your Orders page"><PaymentsPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Order system (Pro)" hint="Save orders, give customers an order number, track status"><OrderSystemPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Portfolio: rate, skills, videos (Pro)" hint="For freelancers and creatives"><PortfolioPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Store extras (Pro)" hint="Delivery, pay on delivery, bank accounts, share link"><StorePanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Order tracking" hint="Let customers check an order status"><TrackingPanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Prices and currency"><PricePanel c={c} set={set} setImage={setImage} /></Section>

      <Section title="Search, sharing and statistics" hint="Google title, share picture, your own analytics"><ShareAndStats c={c} set={set} setImage={setImage} /></Section>

      <Section title="Pictures" hint="Upload your own photos">
        <p className="text-sm text-muted">Each picture slot shows designed artwork until you upload your own photo. Photos stay in your browser and go into the downloaded source code.</p>
        <Slot c={c} slot="hero" label="Home picture" onImage={(u) => setImage("hero", u)} />
        {c.items.map((i) => <Slot key={i.id} c={c} slot={`item-${i.id}`} label={i.title || "Item"} onImage={(u) => setImage(`item-${i.id}`, u)} />)}
        {c.gallery.map((g) => <Slot key={g.id} c={c} slot={`gallery-${g.id}`} label={g.caption || "Gallery picture"} onImage={(u) => setImage(`gallery-${g.id}`, u)} />)}
        {c.team.map((m) => <Slot key={m.id} c={c} slot={`team-${m.id}`} label={m.name || "Team member"} onImage={(u) => setImage(`team-${m.id}`, u)} />)}
      </Section>

      <Section title="Modules" hint="Pages your site has">
        <div className="flex flex-wrap gap-2">{moduleIds.map((m) => { const on = c.modules.includes(m); return (
          <button type="button" key={m} aria-pressed={on} className={`chip ${on ? "chip-on" : ""}`} onClick={() => { const next = moduleIds.filter((x) => (x === m ? !on : c.modules.includes(x))); if (next.length) set({ modules: next }); }}>{modules[m].label}</button>); })}</div>
      </Section>

      <Section title={itemsLabel} hint={`${c.items.length} of ${limits(isPro).items}. Prices are yours to enter.`}>
        {c.items.map((i) => (
          <div key={i.id} className="space-y-3 rounded-xl border border-line p-3">
            {i.sample && <p className="text-xs text-cyan">Sample content. Replace it with your real details.</p>}
            <Field label="Title"><input className="input" maxLength={80} value={i.title} onChange={(e) => upd("items", i.id, { title: e.target.value, sample: false })} /></Field>
            <Field label="Description"><textarea className="input min-h-20" maxLength={300} value={i.description} onChange={(e) => upd("items", i.id, { description: e.target.value, sample: false })} /></Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Price (leave empty for on request)"><input className="input" maxLength={40} value={i.price} onChange={(e) => upd("items", i.id, { price: e.target.value, sample: false })} /></Field>
              <Field label="Type"><input className="input" maxLength={30} value={i.tag} onChange={(e) => upd("items", i.id, { tag: e.target.value, sample: false })} /></Field>
              <Field label="Place or date"><input className="input" maxLength={60} value={i.meta} onChange={(e) => upd("items", i.id, { meta: e.target.value, sample: false })} /></Field>
            </div>
            <div><span className="mb-2 block text-sm text-muted">Dietary tags (food and retail) {!isPro && <b>· Pro</b>}</span><div className="flex flex-wrap gap-2">{dietTags.map((t) => { const on = i.diet.includes(t); return <button type="button" key={t} disabled={!isPro} aria-pressed={on} className={`chip ${on ? "chip-on" : ""}`} onClick={() => upd("items", i.id, { diet: on ? i.diet.filter((x) => x !== t) : [...i.diet, t], sample: false })}>{t}</button>; })}</div></div>
            <Del onClick={() => del("items", i.id)} />
          </div>))}
        {c.items.length < limits(isPro).items && <button type="button" className="btn-2 w-full" onClick={() => set({ items: [...c.items, { id: newId(), title: "New item", description: "", price: "", tag: "", meta: "", imagePrompt: imagePromptFor(c.category, "New item", c.businessName), sample: false, diet: [], model: "auto", modelColor: "", modelAccent: "" }] })}>＋ Add item</button>}
      </Section>

      <Section title="Gallery" hint={`${c.gallery.length} of ${limits(isPro).gallery}`}>
        {c.gallery.map((g) => <div key={g.id} className="flex items-end gap-2"><div className="flex-1"><Field label="Caption"><input className="input" maxLength={80} value={g.caption} onChange={(e) => upd("gallery", g.id, { caption: e.target.value })} /></Field></div><Del onClick={() => del("gallery", g.id)} /></div>)}
        {c.gallery.length < limits(isPro).gallery && <button type="button" className="btn-2 w-full" onClick={() => set({ gallery: [...c.gallery, { id: newId(), caption: "New picture", imagePrompt: imagePromptFor(c.category, "New picture", c.businessName) }] })}>＋ Add gallery picture</button>}
      </Section>

      <Section title="Questions and answers" hint={`${c.faqs.length} of 8`}>
        {c.faqs.map((f) => <div key={f.id} className="space-y-3 rounded-xl border border-line p-3"><Field label="Question"><input className="input" maxLength={120} value={f.q} onChange={(e) => upd("faqs", f.id, { q: e.target.value })} /></Field><Field label="Answer"><textarea className="input min-h-20" maxLength={400} value={f.a} onChange={(e) => upd("faqs", f.id, { a: e.target.value })} /></Field><Del onClick={() => del("faqs", f.id)} /></div>)}
        {c.faqs.length < 8 && <button type="button" className="btn-2 w-full" onClick={() => set({ faqs: [...c.faqs, { id: newId(), q: "", a: "" }] })}>＋ Add question</button>}
      </Section>

      <Section title="Numbers about your business" hint="Only add figures that are true and that you can back up">
        {c.stats.map((s) => <div key={s.id} className="flex items-end gap-2"><div className="flex-1"><Field label="Number"><input className="input" maxLength={20} value={s.value} onChange={(e) => upd("stats", s.id, { value: e.target.value })} /></Field></div><div className="flex-[2]"><Field label="Label"><input className="input" maxLength={30} value={s.label} onChange={(e) => upd("stats", s.id, { label: e.target.value })} /></Field></div><Del onClick={() => del("stats", s.id)} /></div>)}
        {c.stats.length < 4 && <button type="button" className="btn-2 w-full" onClick={() => set({ stats: [...c.stats, { id: newId(), value: "", label: "" }] })}>＋ Add number</button>}
      </Section>

      <Section title="Customer reviews" hint="Only real reviews, with permission">
        {c.testimonials.map((t) => <div key={t.id} className="space-y-3 rounded-xl border border-line p-3"><Field label="Review"><textarea className="input min-h-20" maxLength={300} value={t.quote} onChange={(e) => upd("testimonials", t.id, { quote: e.target.value })} /></Field><Field label="Name"><input className="input" maxLength={60} value={t.author} onChange={(e) => upd("testimonials", t.id, { author: e.target.value })} /></Field><Del onClick={() => del("testimonials", t.id)} /></div>)}
        {c.testimonials.length < 6 && <button type="button" className="btn-2 w-full" onClick={() => set({ testimonials: [...c.testimonials, { id: newId(), quote: "", author: "" }] })}>＋ Add review</button>}
      </Section>

      <Section title="Team" hint={`${c.team.length} of 8`}>
        {c.team.map((m) => <div key={m.id} className="flex items-end gap-2"><div className="flex-1"><Field label="Name"><input className="input" maxLength={60} value={m.name} onChange={(e) => upd("team", m.id, { name: e.target.value })} /></Field></div><div className="flex-1"><Field label="Role"><input className="input" maxLength={60} value={m.role} onChange={(e) => upd("team", m.id, { role: e.target.value })} /></Field></div><Del onClick={() => del("team", m.id)} /></div>)}
        {c.team.length < 8 && <button type="button" className="btn-2 w-full" onClick={() => set({ team: [...c.team, { id: newId(), name: "", role: "" }] })}>＋ Add team member</button>}
      </Section>
    </div>
  );
}
