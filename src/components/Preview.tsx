"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { categories, modules } from "@/lib/engine/catalog";
import { resolveTheme } from "@/lib/engine/design";
import { fmtOrderNo, placeOrder, statusLabel, trackOrder } from "@/lib/engine/orderApi";
import { folioLabels } from "@/lib/engine/design";
import { videoEmbed, contactLinks, digits, findTracking, floatingLink, fmtPrice, paypalId, paystackKey, parseCsv, trackingUrl } from "@/lib/engine/links";
import { dietTags, type AppConfig, type Item, type ModuleId } from "@/lib/engine/config";
import { Art } from "./Art";
import { Stage3D } from "./Stage3D";
import { stageItems } from "@/lib/engine/three/items";
import type { StageHandle } from "@/lib/engine/three/stage";
import { Mark, onColor } from "./Logo";
import { PayBox } from "./Pay";
import { siteCss } from "./siteCss";

type Kind = "enquiry" | "booking" | "appointment" | "order";
export type Submit = (kind: Kind, p: { name: string; contact: string; message: string }) => Promise<void>;
type Page = "home" | ModuleId | "about" | "faqs" | "terms" | "privacy" | "refund";

const num = (p: string) => { const v = parseFloat(p.replace(/,/g, "").replace(/[^0-9.]/g, "")); return Number.isFinite(v) && p.trim() ? v : null; };

/** Counts a number up when it scrolls into view (Pro lively motion). Text such as "120+" or "₦5M" keeps its symbols. */
function Count({ v, on }: { v: string; on: boolean }) {
  const ref = useRef<HTMLElement>(null); const m = v.match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/); const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    if (!on || !m || !ref.current || typeof IntersectionObserver === "undefined") return;
    const target = parseFloat(m[2].replace(/,/g, "")); const dec = (m[2].split(".")[1] ?? "").length; const comma = m[2].includes(",");
    let raf = 0; let started = false;
    const io = new IntersectionObserver((es) => { if (!es[0].isIntersecting || started) return; started = true; io.disconnect();
      const t0 = performance.now(); const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1200); const e = 1 - Math.pow(1 - k, 3); const n = target * e;
        setShown(m[1] + (comma ? n.toLocaleString("en-US", { maximumFractionDigits: dec, minimumFractionDigits: dec }) : n.toFixed(dec)) + m[3]); if (k < 1) raf = requestAnimationFrame(tick); else setShown(null); };
      raf = requestAnimationFrame(tick); }, { threshold: 0.4 });
    io.observe(ref.current); return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [on, v]); // eslint-disable-line react-hooks/exhaustive-deps
  return <b ref={ref}>{shown ?? v}</b>;
}

/** Shows a business's own policy: typed text and/or an uploaded PDF. The PDF opens in a new tab and can be saved. */
function LegalDoc({ text, pdf, name }: { text: string; pdf: string; name: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!pdf) { setUrl(""); return; }
    try { const bin = atob(pdf.split(",")[1] ?? ""); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); const u = URL.createObjectURL(new Blob([a], { type: "application/pdf" })); setUrl(u); return () => URL.revokeObjectURL(u); } catch { setUrl(""); }
  }, [pdf]);
  return <>{text && <p style={{ marginTop: 12, maxWidth: "46em", whiteSpace: "pre-line" }}>{text}</p>}
    {url && <div style={{ marginTop: 14 }}><div className="sx-row"><a className="sx-btn sm" href={url} target="_blank" rel="noopener noreferrer">Open the PDF</a><a className="sx-btn sm ghost" href={url} download={`${name}.pdf`}>Download</a></div>
      <object data={url} type="application/pdf" aria-label={name} style={{ width: "100%", height: 560, marginTop: 14, border: "1px solid var(--s-line)", borderRadius: "var(--s-r)" }}><p className="sx-msg">Your browser cannot show the PDF here. Use the buttons above.</p></object></div>}</>;
}
function PicBox({ slot, label, c, motif, dark }: { slot: string; label: string; c: AppConfig; motif: string; dark: boolean }) {
  const src = c.images[slot];
  return <div className="sx-pic" data-slot={slot} data-label={label} data-empty={src ? undefined : ""}>{src ? <img src={src} alt={label} loading="lazy" /> : <Art seed={`${c.businessName}${slot}`} color={c.brandColor} motif={motif} dark={dark} />}</div>;
}
function Track({ sheet }: { sheet: string }) {
  const [v, setV] = useState(""); const [st, setSt] = useState<{ s: "idle" | "busy" | "found" | "none" | "err" | "off"; status?: string; details?: string }>({ s: "idle" });
  async function check(e: React.FormEvent) {
    e.preventDefault(); if (!sheet) { setSt({ s: "off" }); return; }
    setSt({ s: "busy" });
    try { const r = await fetch(sheet, { cache: "no-store" }); if (!r.ok) throw new Error(); const hit = findTracking(parseCsv(await r.text()), v); setSt(hit ? { s: "found", ...hit } : { s: "none" }); }
    catch { setSt({ s: "err" }); }
  }
  return <form className="sx-form" onSubmit={check}><label>Tracking number<input className="sx-in" value={v} maxLength={60} onChange={(e) => { setV(e.target.value); setSt({ s: "idle" }); }} /></label><button className="sx-btn" disabled={st.s === "busy"}>{st.s === "busy" ? "Checking…" : "Check status"}</button>
    {st.s === "off" && <p className="sx-msg" role="status">Order tracking is not set up yet. Please contact the business for an update.</p>}
    {st.s === "none" && <p className="sx-msg" role="status">No order was found for that number. Check it and try again, or contact the business.</p>}
    {st.s === "err" && <p className="sx-msg" role="status">The status could not be loaded right now. Please try again later.</p>}
    {st.s === "found" && <p className="sx-msg" role="status"><b>{st.status || "Found"}</b>{st.details ? <><br />{st.details}</> : null}</p>}</form>;
}
function OrderLookup() {
  const [no, setNo] = useState(""); const [contact, setContact] = useState(""); const [st, setSt] = useState<{ s: "idle" | "busy" | "found" | "none" | "busy2" | "err"; status?: string; note?: string }>({ s: "idle" });
  async function go(e: React.FormEvent) {
    e.preventDefault(); setSt({ s: "busy" });
    try { const r = await trackOrder(no, contact); setSt(r.result === "found" ? { s: "found", status: r.status ?? "", note: r.note ?? "" } : r.result === "busy" ? { s: "busy2" } : { s: "none" }); } catch { setSt({ s: "err" }); }
  }
  return <form className="sx-form" onSubmit={go}><b>Check my order</b>
    <label>Order number<input className="sx-in" required maxLength={12} autoCapitalize="characters" value={no} onChange={(e) => { setNo(e.target.value); setSt({ s: "idle" }); }} /></label>
    <label>Phone or email you used<input className="sx-in" required maxLength={200} value={contact} onChange={(e) => { setContact(e.target.value); setSt({ s: "idle" }); }} /></label>
    <button className="sx-btn" disabled={st.s === "busy"}>{st.s === "busy" ? "Checking…" : "Check status"}</button>
    {st.s === "none" && <p className="sx-msg" role="status">No order matches that number and contact. Check both and try again.</p>}
    {st.s === "busy2" && <p className="sx-msg" role="status">Too many checks right now. Please try again in a few minutes.</p>}
    {st.s === "err" && <p className="sx-msg" role="status">The status could not be loaded right now. Please try again later.</p>}
    {st.s === "found" && <p className="sx-msg" role="status"><b>{statusLabel[st.status ?? ""] ?? st.status}</b>{st.note ? <><br />{st.note}</> : null}</p>}</form>;
}
type Line = { i: Item; qty: number };
function FormBox({ c, kind, fields = [], intro, button, prefill, lines, note = "", onSubmit, onSent }: { note?: string; c: AppConfig; kind: Kind; fields?: ("item" | "date" | "time" | "guests")[]; intro?: React.ReactNode; button: string; prefill: string; lines: Line[]; onSubmit?: Submit; onSent: () => void }) {
  const [state, setState] = useState<{ s: "idle" | "busy" | "done" | "err"; m?: string }>({ s: "idle" });
  const [serviceId, setServiceId] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  function collect() {
    const f = new FormData(formRef.current!); const g = (k: string) => String(f.get(k) ?? "").trim();
    const text = [g("message"), note, serviceId && `Item: ${c.items.find((i) => i.id === serviceId)?.title}`, g("date") && `Date: ${g("date")}`, g("time") && `Time: ${g("time")}`, g("guests") && `People: ${g("guests")}`,
      kind === "order" ? lines.map((l) => `${l.qty} x ${l.i.title}${l.i.price ? ` (${fmtPrice(l.i.price, c.currency)})` : ""}`).join("\n") : ""].filter(Boolean).join("\n");
    return { hp: g("website"), name: g("name"), contact: g("contact"), text };
  }
  const heading = kind === "order" ? "New order request" : kind === "booking" ? "New booking request" : kind === "appointment" ? "New appointment request" : "New enquiry";
  /** Opens the customer's own WhatsApp or email app with the message already written to the owner. Nothing passes through any server. */
  function direct(via: "whatsapp" | "email") {
    const x = collect(); if (!formRef.current?.reportValidity()) return;
    const body = `${heading} from ${c.businessName} website\n\nName: ${x.name}\nContact: ${x.contact}\n\n${x.text}`;
    const href = via === "whatsapp" ? `https://wa.me/${digits(c.whatsapp)}?text=${encodeURIComponent(body)}` : `mailto:${c.contactEmail.trim()}?subject=${encodeURIComponent(`${heading} - ${x.name}`)}&body=${encodeURIComponent(body)}`;
    if (via === "whatsapp") window.open(href, "_blank", "noopener,noreferrer"); else window.location.href = href;
    setState({ s: "done", m: via === "whatsapp" ? "WhatsApp is opening with your message ready. Press send there to finish." : "Your email app is opening with your message ready. Press send there to finish." });
  }
  const canWa = digits(c.whatsapp).length >= 7; const canMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.contactEmail.trim());
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const x = collect();
    if (x.hp) { setState({ s: "done" }); return; }
    if (!onSubmit) { setState({ s: "done", m: "This is a preview, so nothing was sent." }); return; }
    setState({ s: "busy" });
    try { await onSubmit(kind, { name: x.name, contact: x.contact, message: x.text }); setState({ s: "done", m: "Thank you. Your message has been sent." }); (e.target as HTMLFormElement).reset?.(); onSent(); }
    catch (err) { setState({ s: "err", m: (err as Error).message }); }
  }
  return (
    <form className="sx-form" ref={formRef} onSubmit={submit}>
      {intro}
      <label>Your name<input name="name" className="sx-in" required maxLength={120} autoComplete="name" /></label>
      <label>Phone or email<input name="contact" className="sx-in" required minLength={3} maxLength={200} autoComplete="email" /></label>
      {fields.includes("item") && c.items.length > 0 && <label>{kind === "booking" ? "Choose one" : "Service"}<select className="sx-in" value={serviceId} onChange={(e) => setServiceId(e.target.value)}><option value="">Not sure yet</option>{c.items.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}</select></label>}
      {fields.includes("date") && <label>Preferred date<input name="date" type="date" className="sx-in" /></label>}
      {fields.includes("time") && <label>Preferred time<input name="time" type="time" className="sx-in" /></label>}
      {fields.includes("guests") && <label>Number of people<input name="guests" type="number" min={1} max={500} className="sx-in" /></label>}
      <label>Message<textarea name="message" className="sx-in" maxLength={1500} defaultValue={prefill} /></label>
      <input name="website" className="sx-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="sx-btn" disabled={state.s === "busy" || (kind === "order" && lines.length === 0)}>{state.s === "busy" ? "Sending…" : button}</button>
      {(canWa || canMail) && <div className="sx-direct"><p>Or send it straight to {c.businessName}:</p><div className="sx-row" style={{ marginTop: 6 }}>
        {canWa && <button type="button" className="sx-btn ghost" disabled={kind === "order" && lines.length === 0} onClick={() => direct("whatsapp")}>Send on WhatsApp</button>}
        {canMail && <button type="button" className="sx-btn ghost" disabled={kind === "order" && lines.length === 0} onClick={() => direct("email")}>Send by email</button>}</div></div>}
      {state.m && <p className="sx-msg" role="status">{state.m}</p>}
    </form>
  );
}

export function Preview({ config: c, mode = "preview", onSubmit }: { config: AppConfig; mode?: "preview" | "public"; onSubmit?: Submit }) {
  const t = resolveTheme(c); const cat = categories[c.category];
  const pub = mode === "public";
  const rootRef = useRef<HTMLDivElement>(null); const motion = c.design.motion;
  const calm = useMemo(() => typeof window !== "undefined" && typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const live = motion !== "off" && !calm;
  const layout = c.design.layout; const summit = layout === "summit"; const orbit = layout === "orbit";
  const slides = useMemo(() => ["hero", ...(c.design.heroVideo ? [] : c.gallery.slice(0, 2).map((g) => `gallery-${g.id}`))].filter((k, n) => n === 0 || c.images[k]), [c.gallery, c.images, c.design.heroVideo]);
  useEffect(() => { if (!summit || calm || slides.length < 2) return; const t = setInterval(() => setSlide((x) => (x + 1) % slides.length), 6500); return () => clearInterval(t); }, [summit, calm, slides.length]);
  // Pro motion: elements fade up as they scroll into view. The hidden starting state only exists once this script has run.
  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    if (!live || typeof IntersectionObserver === "undefined") { root.classList.remove("sx-m"); return; }
    root.classList.add("sx-m");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("sxr-in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    const seen = new Set<Element>();
    root.querySelectorAll<HTMLElement>(".sx-sec>h2,.sx-sec>.sx-sub,.sx-card,.sx-tile,.sx-stats,.sx-gal>button,.sx-quotes>*,.sx-faq details,.sx-hero .txt>*,.sx-cta>*,.sx-form").forEach((el, i) => {
      if (seen.has(el)) return; seen.add(el);
      const sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : i;
      el.style.setProperty("--d", `${Math.min(sib, 8) * 70}ms`); el.classList.add("sxr"); io.observe(el);
    });
    return () => io.disconnect();
  });
  const [page, setPage] = useState<Page>("home");
  // A link such as your-site.com/#privacy opens that page directly (Google Play asks for a privacy policy address).
  useEffect(() => {
    const go = () => { const h = location.hash.replace("#", ""); if (h === "privacy" || h === "terms" || h === "refund") setPage(h); };
    go(); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go);
  }, []);
  const [q, setQ] = useState(""); const [tag, setTag] = useState(""); const [sort, setSort] = useState("");
  const [cmp, setCmp] = useState<string[]>([]); const [cart, setCart] = useState<Record<string, number>>({});
  const [detail, setDetail] = useState<string>(""); const [light, setLight] = useState(-1); const [showCmp, setShowCmp] = useState(false);
  const [prefill, setPrefill] = useState(""); const [paid, setPaid] = useState(""); const [diet, setDiet] = useState(""); const [placed, setPlaced] = useState(""); const [slide, setSlide] = useState(0); const [menu, setMenu] = useState(false); const [how, setHow] = useState(""); const [shared, setShared] = useState("");
  const pages = c.modules.filter((m) => m !== "search") as ModuleId[];
  const nav: [Page, string][] = [["home", "Home"], ...pages.map((m) => [m, m === "catalogue" ? cat?.itemsLabel ?? modules[m].label : modules[m].label] as [Page, string])];
  const extras: [Page, string][] = [...(c.about ? [["about", "About us"] as [Page, string]] : []), ...(c.faqs.length ? [["faqs", "FAQs"] as [Page, string]] : []), ...(c.legal.terms || c.legal.termsPdf ? [["terms", "Terms"] as [Page, string]] : []), ...(c.legal.privacy || c.legal.privacyPdf ? [["privacy", "Privacy policy"] as [Page, string]] : []), ...(c.legal.refund || c.legal.refundPdf ? [["refund", "Refund policy"] as [Page, string]] : [])];
  const cur: Page = page === "home" || pages.includes(page as ModuleId) || extras.some(([k]) => k === page) ? page : "home";
  const dd = c.design.header === "dropdown"; const fh = summit || orbit || dd; const [act, setAct] = useState(0); const h3 = useRef<StageHandle | null>(null);
  const go = (p: Page) => { setPage(p); setDetail(""); try { document.querySelector(".sx")?.scrollIntoView({ block: "start" }); } catch {} };
  const vars = { "--s-bg": t.bg, "--s-fg": t.fg, "--s-mut": t.mut, "--s-card": t.card, "--s-line": t.line, "--s-r": t.r, "--s-head": t.head, "--s-body": t.body, "--s-hw": t.hw, "--s-ls": t.ls, "--s-gap": t.gap, "--s-sec": t.sec, "--s-pad": t.pad, "--s-p": c.brandColor, "--s-dim": String((c.design.heroDim ?? 72) / 100), "--s-onp": onColor(c.brandColor) } as React.CSSProperties;
  const item = c.items.find((i) => i.id === detail);
  const cartLines = c.items.filter((i) => cart[i.id]); const cartCount = cartLines.reduce((n, i) => n + cart[i.id], 0);
  const motif = cat?.motif ?? "shapes";

  const Pic = useMemo(() => function Pic(p: { slot: string; label: string }) { return <PicBox {...p} c={c} motif={motif} dark={t.dark} />; }, [c, motif, t.dark]);
  const Price = ({ i }: { i: Item }) => <span className="sx-price">{fmtPrice(i.price, c.currency) || <span style={{ color: t.mut, fontWeight: 400, fontSize: 14 }}>Price on request</span>}</span>;
  const enquire = (i: Item) => { setPrefill(`I am interested in: ${i.title}`); setDetail(""); go(c.modules.includes("enquiries") ? "enquiries" : c.modules.includes("appointments") ? "appointments" : c.modules.includes("bookings") ? "bookings" : "contact"); };

  const tags = useMemo(() => [...new Set(c.items.map((i) => i.tag).filter(Boolean))], [c.items]);
  const shown = useMemo(() => {
    let l = c.items.filter((i) => (!tag || i.tag === tag) && (!diet || (i.diet as string[]).includes(diet)) && `${i.title} ${i.description} ${i.tag} ${i.meta}`.toLowerCase().includes(q.toLowerCase()));
    if (sort) l = [...l].sort((a, b) => ((num(a.price) ?? Infinity) - (num(b.price) ?? Infinity)) * (sort === "up" ? 1 : -1));
    return l;
  }, [c.items, q, tag, sort, diet]);
  const dietsUsed = useMemo(() => dietTags.filter((t) => c.items.some((i) => (i.diet as string[]).includes(t))), [c.items]);

  const card = ({ i, cta, onCta, compare }: { i: Item; cta?: string; onCta?: () => void; compare?: boolean }) => (
    <article key={i.id} className="sx-card">
      <button onClick={() => setDetail(i.id)} aria-label={`View ${i.title}`} style={{ all: "unset", cursor: "pointer", display: "block" }}>
        <div style={{ position: "relative" }}><Pic slot={`item-${i.id}`} label={i.title} />{i.sample && <span className="sx-badge">Sample</span>}</div>
      </button>
      <div className="body">
        {i.tag && <span className="sx-tag">{i.tag}</span>}<h3>{i.title}</h3>
        {i.diet.length > 0 && <p className="d" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{i.diet.map((t) => <span key={t} className="sx-tag">{t}</span>)}</p>}
        {i.meta && <p className="d">{i.meta}</p>}<p className="d">{i.description}</p>
        <div style={{ marginTop: "auto", paddingTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
          <Price i={i} />
          <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {compare && <button className="sx-chip" aria-pressed={cmp.includes(i.id)} onClick={() => setCmp(cmp.includes(i.id) ? cmp.filter((x) => x !== i.id) : [...cmp, i.id].slice(-3))}>Compare</button>}
            {onCta && <button className="sx-btn sm" onClick={onCta}>{cta}</button>}
          </span>
        </div>
      </div>
    </article>
  );
  const ordering = c.modules.includes("orders");
  const addBtn = (i: Item) => ordering ? { cta: "Add", onCta: () => setCart({ ...cart, [i.id]: (cart[i.id] ?? 0) + 1 }) } : { cta: "Enquire", onCta: () => enquire(i) };

  const lines: Line[] = cartLines.map((i) => ({ i, qty: cart[i.id] }));
  const ordersOn = !!pub && c.orders.enabled && !!c.orders.ownerId;
  const submit: Submit | undefined = ordersOn ? async (kind, p) => {
    if (kind !== "order") { if (onSubmit) return onSubmit(kind, p); throw new Error("Please use WhatsApp or email to contact the business."); }
    const ps = lines.map((l) => num(l.i.price)); const total = lines.length > 0 && ps.every((x) => x !== null) ? lines.reduce((t, l) => t + (num(l.i.price) ?? 0) * l.qty, 0) : null;
    const no = await placeOrder({ owner: c.orders.ownerId, site: c.orders.siteKey, name: p.name, contact: p.contact, message: p.message, items: lines.map((l) => ({ title: l.i.title, qty: l.qty, price: l.i.price })), total: total === null ? "" : `${c.currency || ""}${total.toLocaleString()}`, pay: /PAID ONLINE/.test(p.message) ? "Paid online" : (p.message.match(/Payment: ([^\n]+)/)?.[1] ?? "") });
    setPlaced(no);
  } : onSubmit;
  const Form = (p: { kind: Kind; fields?: ("item" | "date" | "time" | "guests")[]; intro?: React.ReactNode; button: string }) => <FormBox key={p.kind} c={c} prefill={prefill} lines={lines} note={how} onSubmit={submit} onSent={() => setCart({})} {...p} />;

  const links = contactLinks(c); const flt = floatingLink(c);
  const contactBlock = (
    <>
      <div className="sx-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))" }}>
        {[["Location", c.location], ["Hours", c.hours]].map(([k, v]) => <div key={k} className="sx-card"><div className="body"><span className="sx-tag">{k}</span><p style={{ overflowWrap: "anywhere" }}>{v || "Not added yet"}</p></div></div>)}
        {links.filter((l) => ["whatsapp", "phone", "email", "catalogue"].includes(l.key)).map((l) => <div key={l.key} className="sx-card"><div className="body"><span className="sx-tag">{l.label}</span><p style={{ overflowWrap: "anywhere" }}>{l.text}</p><a className="sx-btn sm" style={{ marginTop: 6 }} href={l.href} target={l.href.startsWith("https") ? "_blank" : undefined} rel="noopener noreferrer">{l.key === "phone" ? "Call us" : l.key === "email" ? "Send an email" : l.key === "catalogue" ? "Open catalogue" : "Message us"}</a></div></div>)}
      </div>
      {links.some((l) => ["instagram", "facebook", "tiktok", "x", "linkedin", "telegram", "youtube", "map"].includes(l.key)) && <div className="sx-soc" style={{ marginTop: 18 }}>{links.filter((l) => !["whatsapp", "phone", "email", "catalogue"].includes(l.key)).map((l) => <a key={l.key} className="sx-chip" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}</div>}
    </>
  );

  const label = (m: ModuleId) => c.labels[`m-${m}`] || (m === "catalogue" ? cat?.itemsLabel ?? "Browse" : modules[m].label);

  // Folio layout: a different home page for portfolios, with big type, numbered work and optional picture backgrounds.
  const folio = () => {
    const L = (k: string) => c.labels[k] || folioLabels[k];
    const bgSrc = (k: string) => c.images[`bg-${k}`];
    const sec = (k: string, cls: string, kids: React.ReactNode) => { const b = bgSrc(k); return <section key={k} className={`fo-sec ${cls} ${b ? "has-bg" : ""}`} data-bgkey={k} style={b ? ({ "--bgi": `url(${JSON.stringify(b)})`, "--bgd": c.design.bgDim / 100 } as React.CSSProperties) : undefined}><div className="fo-in">{kids}</div></section>; };
    const act = c.modules.find((m) => ["enquiries", "bookings", "appointments", "orders"].includes(m)) ?? pages[0] ?? "home";
    const lvl = (v: string) => { const x = v.toLowerCase(); const n = parseInt(x, 10); if (!isNaN(n) && n > 0 && n <= 100) return n; return /expert|master|pro|senior/.test(x) ? 95 : /advanc/.test(x) ? 82 : /inter|mid/.test(x) ? 65 : /begin|junior|learn/.test(x) ? 42 : 75; };
    const work = c.items.slice(0, 6); const sk = c.portfolio.skills; const em = links.find((l) => l.key === "email"); const wa = links.find((l) => l.key === "whatsapp");
    return <div className="fo">
      {sec("hero", "fo-hero", <div className="fo-hgrid">
        <div>
          <p className="fo-eyebrow"><i /> {L("avail")}{c.location ? ` · ${c.location}` : ""}</p>
          <h1>{live && motion === "lively" ? c.tagline.split(" ").map((w, i) => <span key={i} className="sx-w" style={{ "--i": i } as React.CSSProperties}>{w}</span>) : c.tagline}</h1>
          <p className="fo-by">By <b>{c.businessName}</b></p>
          <p className="fo-lead">{c.about.length > 220 ? c.about.slice(0, 217).replace(/\s+\S*$/, "") + "…" : c.about}</p>
          <div className="sx-row"><button className="sx-btn" onClick={() => go(act)}>{c.cta}</button>{pages.includes("catalogue") && <button className="sx-btn ghost" onClick={() => go("catalogue")}>{L("seeWork")}</button>}</div>
        </div>
        <div className="fo-portrait"><Pic slot="hero" label={c.businessName} /></div>
      </div>)}
      {sk.length > 0 && <div className="fo-mq" aria-hidden="true"><div className="tk">{[0, 1].map((n) => sk.map((k) => <span key={`${n}-${k.id}`}>{k.name} <i>✦</i></span>))}</div></div>}
      {work.length > 0 && sec("work", "fo-work", <>
        <div className="fo-head"><h2>{L("work")}</h2><p>{String(c.items.length).padStart(2, "0")} project{c.items.length === 1 ? "" : "s"}</p></div>
        <div className="fo-proj">{work.map((i, n) => <article key={i.id} className={`fo-row ${n % 2 ? "alt" : ""}`}>
          <button className="fo-img" onClick={() => setDetail(i.id)} aria-label={`View ${i.title}`}><Pic slot={`item-${i.id}`} label={i.title} />{i.sample && <span className="sx-badge">Sample</span>}</button>
          <div className="fo-meta"><span className="fo-num">{String(n + 1).padStart(2, "0")}</span>{i.tag && <span className="sx-tag">{i.tag}</span>}<h3>{i.title}</h3>{i.meta && <p className="fo-m">{i.meta}</p>}<p>{i.description}</p>
            <div className="sx-row" style={{ alignItems: "center" }}>{i.price && <Price i={i} />}<button className="sx-btn sm" onClick={() => setDetail(i.id)}>{L("viewProject")}</button></div></div>
        </article>)}</div>
        {c.items.length > 6 && <div style={{ marginTop: 28 }}><button className="sx-btn ghost" onClick={() => go("catalogue")}>All {c.items.length} projects</button></div>}</>)}
      {sec("about", "fo-about", <div className="fo-two"><h2>{L("aboutH")}</h2><div><p style={{ whiteSpace: "pre-line" }}>{c.about}</p>
        {c.stats.length > 0 && <div className="fo-stats">{c.stats.map((x) => <div key={x.id}><Count v={x.value} on={live && motion === "lively"} /><span>{x.label}</span></div>)}</div>}</div></div>)}
      {(sk.length > 0 || c.portfolio.rate) && sec("skills", "fo-skills", <div className="fo-two"><h2>{L("skillsH")}</h2><div>
        {sk.map((k) => <div key={k.id} className="fo-bar"><div><b>{k.name}</b>{k.level && <span>{k.level}</span>}</div><i><u style={{ width: `${lvl(k.level)}%` }} /></i></div>)}
        {(c.portfolio.rate || c.portfolio.rateNote) && <div className="fo-rate"><span className="sx-tag">{L("rates")}</span><h3>{c.portfolio.rate}</h3>{c.portfolio.rateNote && <p>{c.portfolio.rateNote}</p>}</div>}</div></div>)}
      {c.portfolio.videos.length > 0 && sec("reel", "fo-reel", <><div className="fo-head"><h2>{L("reel")}</h2><p>{c.portfolio.videos.length} video{c.portfolio.videos.length === 1 ? "" : "s"}</p></div>
        <div className="fo-vids">{c.portfolio.videos.map((v) => { const e = videoEmbed(v.url); return <div key={v.id} className="fo-vid" data-video={v.id}><div className="fo-vf">{e ? (e.kind === "iframe" ? <iframe src={e.src} title={v.title || "Video"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <video src={e.src} controls preload="metadata" playsInline />) : <p className="sx-msg">This video link is not supported. Use a YouTube or Vimeo link.</p>}</div>{v.title && <h3>{v.title}</h3>}</div>; })}</div></>)}
      {pages.includes("gallery") && c.gallery.length > 0 && sec("gallery", "fo-gal", <><div className="fo-head"><h2>{L("galH")}</h2></div><div className="fo-strip">{c.gallery.map((g, n) => <button key={g.id} onClick={() => setLight(n)}><Pic slot={`gallery-${g.id}`} label={g.caption} /><span>{g.caption}</span></button>)}</div></>)}
      {pages.includes("testimonials") && c.testimonials.length > 0 && sec("reviews", "fo-rev", <><div className="fo-head"><h2>{L("kind")}</h2></div><div className="fo-q">{c.testimonials.map((x) => <figure key={x.id}><blockquote>{`“${x.quote}”`}</blockquote><figcaption>{x.author}</figcaption></figure>)}</div></>)}
      {sec("contact", "fo-contact", <><h2>{L("contactH")}</h2><p>{L("contactP")}</p>
        <div className="sx-row" style={{ justifyContent: "center" }}><button className="sx-btn" onClick={() => go(act)}>{c.cta}</button>{wa && <a className="sx-btn ghost" href={wa.href} target="_blank" rel="noopener noreferrer">WhatsApp</a>}{em && <a className="sx-btn ghost" href={em.href}>{em.text}</a>}</div></>)}
    </div>;
  };
  // Blueprint build style (a second Folio look): mono labels, a spec table, numbered capabilities and a black closing section.
  const blueprint = () => {
    const L = (k: string) => c.labels[k] || folioLabels[k];
    const bgSrc = (k: string) => c.images[`bg-${k}`];
    const sec = (k: string, cls: string, kids: React.ReactNode) => { const b = bgSrc(k); return <section key={k} className={`bp-sec ${cls} ${b ? "has-bg" : ""}`} data-bgkey={k} style={b ? ({ "--bgi": `url(${JSON.stringify(b)})`, "--bgd": c.design.bgDim / 100 } as React.CSSProperties) : undefined}><div className="bp-in">{kids}</div></section>; };
    const act = c.modules.find((m) => ["enquiries", "bookings", "appointments", "orders"].includes(m)) ?? pages[0] ?? "home";
    const work = c.items.slice(0, 6); const sk = c.portfolio.skills; const em = links.find((l) => l.key === "email"); const wa = links.find((l) => l.key === "whatsapp");
    const words = c.tagline.trim().split(/\s+/); const last = words.pop() ?? ""; const nn = (n: number) => String(n).padStart(2, "0");
    const facts: [string, string][] = [[L("f1l"), L("f1v")], [L("f2l"), L("f2v")], [L("f3l"), L("f3v")]];
    const steps = [1, 2, 3, 4].map((n) => ({ n, t: L(`p${n}t`), d: L(`p${n}n`), w: L(`p${n}w`) }));
    const mq = sk.length > 0 ? sk.map((k) => k.name) : [c.businessName, c.category.replace(/-/g, " ")];
    const lead = c.about.length > 220 ? c.about.slice(0, 217).replace(/\s+\S*$/, "") + "…" : c.about;
    return <div className="bp">
      {sec("hero", "bp-hero", <>
        <div className="bp-top"><span className="bp-mono">{L("bpRole")}</span><span className="bp-mono">{L("bpWhere")}{c.location ? ` · ${c.location}` : ""}</span></div>
        <h1>{words.join(" ")}{words.length ? " " : ""}<em>{last}</em></h1>
        <div className="bp-hgrid"><div><p className="bp-lead">{lead}</p>
          <div className="sx-row"><button className="sx-btn" onClick={() => go(act)}>{c.cta} ↗</button>{pages.includes("catalogue") && <button className="sx-btn ghost" onClick={() => go("catalogue")}>{L("seeWork")}</button>}</div></div>
          <dl className="bp-spec">{facts.map(([a, b], n) => <div key={n}><dt className="bp-mono">{a}</dt><dd>{b}</dd></div>)}</dl></div></>)}
      <div className="bp-mq" aria-hidden="true"><div className="tk">{[0, 1].map((n) => mq.map((k, i) => <span key={`${n}-${i}`}>{k} <i>●</i></span>))}</div></div>
      {work.length > 0 && sec("work", "bp-work", <>
        <div className="bp-head"><div><p className="bp-mono bp-tag">{L("bpWorkTag")}</p><h2>{L("bpWorkH")}</h2></div>{c.items.length > 6 ? <button className="bp-link bp-mono" onClick={() => go("catalogue")}>{L("bpAll")}</button> : <span />}</div>
        <div className="bp-proj">{work.map((i, n) => <article key={i.id} className="bp-card">
          <button className="bp-img" onClick={() => setDetail(i.id)} aria-label={`View ${i.title}`}><Pic slot={`item-${i.id}`} label={i.title} /><span className="bp-badge bp-mono">{nn(n + 1)}{i.tag ? ` / ${i.tag}` : ""}</span>{i.sample && <span className="sx-badge">Sample</span>}</button>
          <div className="bp-cm"><div className="bp-ct"><h3>{i.title}</h3>{i.meta && <span className="bp-mono">{i.meta}</span>}</div><p>{i.description}</p>{i.price && <Price i={i} />}</div></article>)}</div></>)}
      {sk.length > 0 && sec("skills", "bp-cap", <div className="bp-two"><div><p className="bp-mono bp-tag">{L("bpCapTag")}</p><h2>{L("bpCapH")}</h2><p className="bp-lead">{L("bpCapP")}</p>
        {(c.portfolio.rate || c.portfolio.rateNote) && <div className="bp-rate"><span className="bp-mono">{L("rates")}</span><h3>{c.portfolio.rate}</h3>{c.portfolio.rateNote && <p>{c.portfolio.rateNote}</p>}</div>}</div>
        <ol className="bp-list">{sk.map((k, n) => <li key={k.id}><span className="bp-mono">{nn(n + 1)}</span><div><h3>{k.name}</h3>{k.level && <p className="bp-mono">/ {k.level}</p>}</div></li>)}</ol></div>)}
      {sec("process", "bp-proc", <><div className="bp-head"><div><p className="bp-mono bp-tag">{L("bpProcTag")}</p><h2>{L("bpProcH")}</h2></div></div>
        <ol className="bp-steps">{steps.map((x) => <li key={x.n}><span className="bp-mono">{nn(x.n)} · {x.w}</span><h3>{x.t}</h3><p>{x.d}</p></li>)}</ol></>)}
      {sec("about", "bp-about", <div className="bp-two"><div className="bp-pic"><Pic slot="hero" label={c.businessName} /></div><div><p className="bp-mono bp-tag">{L("bpAboutTag")}</p><h2>{L("aboutH")}</h2><p className="bp-lead" style={{ whiteSpace: "pre-line" }}>{c.about}</p>
        {c.stats.length > 0 && <div className="fo-stats">{c.stats.map((x) => <div key={x.id}><Count v={x.value} on={live && motion === "lively"} /><span>{x.label}</span></div>)}</div>}</div></div>)}
      {c.portfolio.videos.length > 0 && sec("reel", "bp-reel", <><div className="bp-head"><div><h2>{L("reel")}</h2></div></div>
        <div className="fo-vids">{c.portfolio.videos.map((v) => { const e = videoEmbed(v.url); return <div key={v.id} className="fo-vid" data-video={v.id}><div className="fo-vf">{e ? (e.kind === "iframe" ? <iframe src={e.src} title={v.title || "Video"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <video src={e.src} controls preload="metadata" playsInline />) : <p className="sx-msg">This video link is not supported. Use a YouTube or Vimeo link.</p>}</div>{v.title && <h3>{v.title}</h3>}</div>; })}</div></>)}
      {pages.includes("gallery") && c.gallery.length > 0 && sec("gallery", "bp-gal", <><div className="bp-head"><div><h2>{L("galH")}</h2></div></div><div className="fo-strip">{c.gallery.map((g, n) => <button key={g.id} onClick={() => setLight(n)}><Pic slot={`gallery-${g.id}`} label={g.caption} /><span>{g.caption}</span></button>)}</div></>)}
      {pages.includes("testimonials") && c.testimonials.length > 0 && sec("reviews", "bp-rev", <><div className="bp-head"><div><p className="bp-mono bp-tag">{L("bpNotesTag")}</p><h2>{L("kind")}</h2></div></div><div className="fo-q">{c.testimonials.map((x) => <figure key={x.id}><blockquote>{`“${x.quote}”`}</blockquote><figcaption className="bp-mono">{x.author}</figcaption></figure>)}</div></>)}
      {sec("contact", "bp-end", <><p className="bp-mono bp-tag">{L("bpEndTag")}</p><h2>{L("bpEndH")}</h2><p>{L("contactP")}</p>
        <div className="sx-row"><button className="sx-btn" onClick={() => go(act)}>{c.cta} ↗</button>{wa && <a className="sx-btn ghost" href={wa.href} target="_blank" rel="noopener noreferrer">WhatsApp</a>}{em && <a className="sx-btn ghost" href={em.href}>{em.text}</a>}</div></>)}
      <div className="bp-float"><button className="bp-pill bp-mono" onClick={() => go(act)}><i>●</i> {c.cta}</button></div>
    </div>;
  };
  const body = () => {
    if (cur === "home") {
      const d = c.design; const L = c.heroLayout;
      const hero = (
        <section className={`sx-hero ${L}`}>
          {L === "full" ? <Pic slot="hero" label={c.businessName} /> : null}
          <div className="txt">
            <h1>{live && motion === "lively" ? c.tagline.split(" ").map((w, i) => <span key={i} className="sx-w" style={{ "--i": i } as React.CSSProperties}>{w}</span>) : c.tagline}</h1><p className="lead">{c.about}</p>
            <div className="sx-row"><button className="sx-btn" onClick={() => go(c.modules.find((m) => ["enquiries", "bookings", "appointments", "orders"].includes(m)) ?? pages[0] ?? "home")}>{c.cta}</button>
              {pages.includes("catalogue") && <button className="sx-btn ghost" onClick={() => go("catalogue")}>{label("catalogue")}</button>}</div>
          </div>
          {L !== "full" && L !== "minimal" && <Pic slot="hero" label={c.businessName} />}
        </section>);
      const sec: Record<string, React.ReactNode> = {
        stats: c.stats.length > 0 && <div className="sx-stats">{c.stats.map((s) => <div key={s.id}><Count v={s.value} on={live && motion === "lively"} /><span>{s.label}</span></div>)}</div>,
        explore: pages.length > 1 && <section className="sx-sec"><h2>Explore</h2><p className="sx-sub">Everything in one place.</p><div className="sx-grid">{pages.map((m) => <button key={m} className="sx-tile" onClick={() => go(m)}><b>{label(m)}</b><span>{modules[m].blurb}</span></button>)}</div></section>,
        items: pages.includes("catalogue") && c.items.length > 0 && <section className="sx-sec"><h2>{label("catalogue")}</h2><p className="sx-sub">A selection to start with.</p><div className={`sx-grid ${d.items}`}>{c.items.slice(0, d.items === "feature" ? 5 : 3).map((i) => card({ i, cta: "Details", onCta: () => setDetail(i.id) }))}</div></section>,
        gallery: pages.includes("gallery") && c.gallery.length > 0 && <section className="sx-sec"><h2>Gallery</h2><div className={`sx-gal ${d.gallery}`} style={{ marginTop: 14 }}>{c.gallery.slice(0, 4).map((g, n) => <button key={g.id} onClick={() => setLight(n)}><Pic slot={`gallery-${g.id}`} label={g.caption} /><p className="sx-cap">{g.caption}</p></button>)}</div></section>,
        reviews: pages.includes("testimonials") && c.testimonials.length > 0 && <section className="sx-sec"><h2>What customers say</h2><div className={`sx-grid sx-quotes ${d.reviews}`} style={{ marginTop: 14 }}>{c.testimonials.map((x) => <div key={x.id} className="sx-card sx-quote"><p>{`“${x.quote}”`}</p><span>{x.author}</span></div>)}</div></section>,
        ticker: c.items.length >= 3 && <div className="sx-ticker" aria-hidden="true"><div className="tk">{[0, 1].map((n) => c.items.slice(0, 8).map((i) => <span key={`${n}-${i.id}`}>{i.title} <i>✦</i></span>))}</div></div>,
        cta: <section className="sx-cta"><h2>Ready to get started?</h2><p style={{ opacity: .9 }}>Talk to {c.businessName} today.</p><button className="sx-btn" onClick={() => go(c.modules.find((m) => ["enquiries", "bookings", "appointments", "orders"].includes(m)) ?? pages[0] ?? "home")}>{c.cta}</button></section>,
        faq: c.faqs.length > 0 && <section className="sx-sec sx-faq"><h2>Questions</h2><div className={`sx-faqs ${d.faq}`} style={{ marginTop: 10 }}>{c.faqs.map((f) => <details key={f.id}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></section>,
      };
      return (<>{summit || (orbit && c.items.length > 0) ? null : hero}{d.order.map((k) => <div key={k}>{sec[k] || null}</div>)}</>);
    }
    if (cur === "about" || cur === "terms" || cur === "privacy" || cur === "refund" || cur === "faqs") {
      const ttl = extras.find(([k]) => k === cur)?.[1] ?? "";
      return <><h2 style={{ fontSize: 30 }}>{ttl}</h2>{cur === "about" && <><p style={{ marginTop: 12, maxWidth: "46em", whiteSpace: "pre-line" }}>{c.about}</p>{c.stats.length > 0 && <div className="sx-stats" style={{ marginTop: 18 }}>{c.stats.map((x) => <div key={x.id}><b>{x.value}</b><span>{x.label}</span></div>)}</div>}</>}
        {cur === "faqs" && <div className="sx-faqs list" style={{ marginTop: 14 }}>{c.faqs.map((f) => <details key={f.id}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>}
        {(cur === "terms" || cur === "privacy" || cur === "refund") && <LegalDoc text={c.legal[cur]} pdf={c.legal[`${cur}Pdf` as "termsPdf"]} name={ttl} />}</>;
    }
    const heading = (m: ModuleId, sub?: string) => <><h2 style={{ fontSize: 30 }}>{label(m)}</h2><p className="sx-sub" style={{ marginTop: 6 }}>{sub ?? modules[m].blurb}</p></>;
    const cm = cur as ModuleId;
    if (cm === "catalogue" || cm === "courses" || cm === "events") {
      const cta = cm === "courses" ? "Apply" : cm === "events" ? "Reserve" : undefined;
      return (<>{heading(cm)}
        {c.items.length === 0 ? <p className="sx-msg">{modules[cm].empty}</p> : (<>
          {c.modules.includes("search") && cm === "catalogue" && <div className="sx-tools"><input className="sx-in" type="search" placeholder="Search" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="sx-in" style={{ flex: "0 1 190px" }} aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="">Sort: featured</option><option value="up">Price: low to high</option><option value="down">Price: high to low</option></select></div>}
          {cm === "catalogue" && dietsUsed.length > 0 && <div className="sx-tools" aria-label="Dietary filter">{["", ...dietsUsed].map((x) => <button key={x || "any"} className="sx-chip" aria-pressed={diet === x} onClick={() => setDiet(x)}>{x || "Any diet"}</button>)}</div>}
          {c.modules.includes("search") && cm === "catalogue" && tags.length > 1 && <div className="sx-tools">{["", ...tags].map((x) => <button key={x || "all"} className="sx-chip" aria-pressed={tag === x} onClick={() => setTag(x)}>{x || "All"}</button>)}</div>}
          <div className={`sx-grid ${c.design.items}`}>{(cm === "catalogue" ? shown : c.items).map((i) => card({ i, compare: cm === "catalogue", ...(cta ? { cta, onCta: () => { setPrefill(`${cta}: ${i.title}`); go(c.modules.includes("enquiries") ? "enquiries" : c.modules.includes("bookings") ? "bookings" : "contact"); } } : addBtn(i)) }))}</div>
          {shown.length === 0 && cm === "catalogue" && <p className="sx-msg">Nothing matches your search.</p>}
          {cm === "catalogue" && cmp.length > 1 && <div className="sx-compare"><button className="sx-btn" onClick={() => setShowCmp(true)}>Compare {cmp.length}</button></div>}
        </>)}</>);
    }
    if (cm === "gallery") return (<>{heading(cm)}{c.gallery.length === 0 ? <p className="sx-msg">{modules.gallery.empty}</p> : <div className={`sx-gal ${c.design.gallery}`}>{c.gallery.map((g, n) => <button key={g.id} onClick={() => setLight(n)}><Pic slot={`gallery-${g.id}`} label={g.caption} /><p className="sx-cap">{g.caption}</p></button>)}</div>}</>);
    if (cm === "enquiries") return <>{heading(cm, "Ask a question or request a quote.")}{Form({ kind: "enquiry", button: c.cta })}</>;
    if (cm === "bookings") return <>{heading(cm)}{Form({ kind: "booking", fields: ["item", "date", "time", "guests"], button: c.cta })}</>;
    if (cm === "appointments") return <>{heading(cm)}{Form({ kind: "appointment", fields: ["item", "date", "time"], button: c.cta })}</>;
    if (cm === "orders") return (<>{heading(cm, "Add items, then send your order request.")}
      {cartLines.length === 0 ? <p className="sx-msg">Your basket is empty. Add items from {label("catalogue")}.</p> : (
        <div className="sx-card" style={{ marginBottom: 18 }}><div className="body">{cartLines.map((i) => <div key={i.id} style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between", flexWrap: "wrap" }}>
          <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{i.title}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}><button className="sx-chip" aria-label="Remove one" onClick={() => setCart({ ...cart, [i.id]: cart[i.id] - 1 })}>−</button><b>{cart[i.id]}</b><button className="sx-chip" aria-label="Add one" onClick={() => setCart({ ...cart, [i.id]: cart[i.id] + 1 })}>+</button></span></div>)}
          {(() => { const ps = cartLines.map((i) => num(i.price)); const ok = ps.every((p) => p !== null); const total = cartLines.reduce((s, i) => s + (num(i.price) ?? 0) * cart[i.id], 0); const pre = c.currency || (cartLines[0].price.match(/^[^\d]*/)?.[0] ?? ""); return <p style={{ marginTop: 6 }}><b>{ok ? `Total: ${pre}${total.toLocaleString()}` : "Total: confirmed by the business"}</b></p>; })()}</div></div>)}
      {cartLines.length > 0 && (c.store.payOnDelivery || c.store.banks.length > 0 || c.store.deliveryName || c.store.deliveryPhone) && <div className="sx-card" style={{ marginBottom: 18 }}><div className="body">
        {(c.store.deliveryName || c.store.deliveryPhone) && <p><b>Delivery:</b> {c.store.deliveryName}{c.store.deliveryPhone && <> · <a href={`tel:${c.store.deliveryPhone.replace(/[^0-9+]/g, "")}`}>{c.store.deliveryPhone}</a></>}{c.store.deliveryNote && <><br />{c.store.deliveryNote}</>}</p>}
        {c.store.banks.length > 0 && <div><b>Pay by bank transfer</b>{c.store.banks.filter((b) => b.bank || b.accountNumber).map((b) => <p key={b.id} style={{ overflowWrap: "anywhere" }}>{b.bank} · {b.accountName} · <b>{b.accountNumber}</b></p>)}<p className="d" style={{ fontSize: 13 }}>Pay at your own risk. Confirm the account details with the seller before you send money.</p></div>}
        {(c.store.payOnDelivery || c.store.banks.length > 0) && <div className="sx-tools" role="group" aria-label="How will you pay">{[...(c.store.payOnDelivery ? ["Pay on delivery"] : []), ...(c.store.banks.length ? ["Bank transfer"] : []), "Other"].map((x) => <button key={x} className="sx-chip" aria-pressed={how === `Payment: ${x}`} onClick={() => setHow(how === `Payment: ${x}` ? "" : `Payment: ${x}`)}>{x}</button>)}</div>}</div></div>}
      {(() => { const ps = cartLines.map((i) => num(i.price)); const ok = cartLines.length > 0 && ps.every((p) => p !== null); const total = ok ? cartLines.reduce((s, i) => s + (num(i.price) ?? 0) * cart[i.id], 0) : 0;
        const summary = cartLines.map((i) => `${cart[i.id]} x ${i.title}`).join(", ");
        return cartLines.length > 0 && (paystackKey(c) || paypalId(c)) ? <div style={{ marginBottom: 22 }}><PayBox c={c} total={total} summary={summary} onPaid={async (p) => {
          const msg = `PAID ONLINE via ${p.via}\nReference: ${p.reference}\nAmount: ${p.amount}\n${summary}`;
          try { if (submit) await submit("order", { name: p.name || "Customer", contact: p.email, message: msg }); } catch {}
          setCart({}); setPaid(`Payment received through ${p.via}. Your reference is ${p.reference}. ${c.businessName} will confirm your order shortly.`);
        }} /></div> : null; })()}
      {paid && <p className="sx-msg" role="status" style={{ marginBottom: 16 }}>{paid}</p>}
      {placed && <p className="sx-msg" role="status" style={{ marginBottom: 16 }}><b>Order placed. Your order number is {fmtOrderNo(placed)}.</b><br />Keep it safe. You can check your order below with this number and the phone or email you gave.</p>}
      {Form({ kind: "order", button: "Send order request", intro: <p className="sx-msg">{paystackKey(c) || paypalId(c) ? "You can pay online above, or send the request below and arrange payment with the business." : "Online payment is not connected. The business will confirm the total and how to pay."}</p> })}
      {ordersOn && <div style={{ marginTop: 22 }}><OrderLookup /></div>}</>);
    if (cm === "portfolio") return <>{heading(cm)}
      {(c.portfolio.rate || c.portfolio.rateNote) && <div className="sx-card" style={{ marginBottom: 18 }}><div className="body"><span className="sx-tag">Rate</span><h3>{c.portfolio.rate}</h3>{c.portfolio.rateNote && <p className="d">{c.portfolio.rateNote}</p>}</div></div>}
      {c.portfolio.skills.length > 0 && <div className="sx-card" style={{ marginBottom: 18 }}><div className="body"><span className="sx-tag">Skills</span><div className="sx-tools" style={{ marginTop: 8 }}>{c.portfolio.skills.map((k) => <span key={k.id} className="sx-chip">{k.name}{k.level ? ` · ${k.level}` : ""}</span>)}</div></div></div>}
      {c.portfolio.videos.length > 0 ? <div className="sx-grid">{c.portfolio.videos.map((v) => { const e = videoEmbed(v.url); return <div key={v.id} className="sx-card" data-video={v.id}><div style={{ aspectRatio: "16/9", background: "#000" }}>{e ? (e.kind === "iframe" ? <iframe src={e.src} title={v.title || "Video"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" style={{ width: "100%", height: "100%", border: 0 }} /> : <video src={e.src} controls preload="metadata" playsInline style={{ width: "100%", height: "100%" }} />) : <p className="sx-msg">This video link is not supported. Use a YouTube or Vimeo link.</p>}</div>{v.title && <div className="body"><h3>{v.title}</h3></div>}</div>; })}</div> : <p className="sx-msg">{modules.portfolio.empty}</p>}</>;
    if (cm === "tracking") return <>{heading(cm)}{ordersOn && <><OrderLookup /><div style={{ height: 18 }} /></>}{(!ordersOn || trackingUrl(c)) && <Track sheet={trackingUrl(c)} />}</>;
    if (cm === "testimonials") return <>{heading(cm)}{c.testimonials.length === 0 ? <p className="sx-msg">{modules.testimonials.empty}</p> : <div className={`sx-grid sx-quotes ${c.design.reviews}`}>{c.testimonials.map((x) => <div key={x.id} className="sx-card sx-quote"><p>{`“${x.quote}”`}</p><span>{x.author}</span></div>)}</div>}</>;
    if (cm === "team") return <>{heading(cm)}{c.team.length === 0 ? <p className="sx-msg">{modules.team.empty}</p> : <div className="sx-grid">{c.team.map((m) => <div key={m.id} className="sx-card"><Pic slot={`team-${m.id}`} label={m.name} /><div className="body"><h3>{m.name}</h3><span className="sx-tag">{m.role}</span></div></div>)}</div>}</>;
    return <>{heading("contact")}{contactBlock}</>;
  };
  const cmpItems = c.items.filter((i) => cmp.includes(i.id));
  return (
    <div className={`sx ${pub ? "sx-public" : ""} ${t.dark ? "sx-dark" : ""} ${!t.plain && c.theme === "aurora" ? "sx-aurora" : ""} ${!t.plain && c.theme === "midnight" ? "sx-midnight" : ""} ${c.design.look ? `sx-look-${c.design.look}` : ""} ${summit ? "sx-summit" : ""} ${orbit ? "sx-orbit" : ""} ${layout === "folio" ? "sx-folio" : ""} ${layout === "folio" && c.design.build === "blueprint" ? "sx-bp" : ""} ${c.design.build ? `sx-bk-${c.design.build}` : ""} ${live ? `sx-m-${motion}` : ""}`} style={vars} ref={rootRef}>
      <style>{siteCss}</style>
      {!pub && <div className="sx-note">Preview of your application. Forms are not active here. Items marked Sample need your own details.</div>}
      {fh ? (() => {
        const cta = () => go(c.modules.find((m) => ["enquiries", "bookings", "appointments", "orders"].includes(m)) ?? pages[0] ?? "home");
        const over = cur === "home" && (summit || (orbit && c.items.length > 0)); const side = c.design.menuSide;
        const burger = <button className="fh-burger" aria-label="Menu" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu(!menu)}><span aria-hidden="true">{menu ? "×" : "☰"}</span><span className="fh-bl">Menu</span></button>;
        const basket = ordering ? <button className="fh-basket" onClick={() => go("orders")} aria-label={`Basket, ${cartCount} items`}>Basket {cartCount}</button> : <span />;
        const brand = <button className="sx-brand" onClick={() => go("home")} aria-label={c.brand.showName ? undefined : c.businessName}><Mark c={c} head={t.head} />{(c.brand.showName || c.brand.logoMode === "none") && <span className="nm">{c.businessName}</span>}</button>;
        if (summit) {
          const top = nav.slice(0, 4);
          return <header className={`sx-fh sx-sh ${over ? "over" : ""}`} onKeyDown={(e) => { if (e.key === "Escape") setMenu(false); }}>
            {brand}
            <div className="sh-right"><nav className="fh-nav" aria-label="Site">{top.map(([k, l]) => <button key={k} aria-current={cur === k ? "page" : undefined} onClick={() => go(k)}>{l}</button>)}</nav>
              <button className="sx-sm-cta sh-cta" onClick={cta}>{c.cta}</button>{ordering && basket}{burger}</div>
            {menu && <div className="fh-menu at-right" role="menu">{nav.map(([k, l]) => <button key={k} role="menuitem" aria-current={cur === k ? "page" : undefined} onClick={() => { go(k); setMenu(false); }}>{l}</button>)}
              {extras.length > 0 && <hr />}{extras.map(([k, l]) => <button key={k} role="menuitem" className="sub" aria-current={cur === k ? "page" : undefined} onClick={() => { go(k); setMenu(false); }}>{l}</button>)}
              <button className="sx-sm-cta wide sh-mcta" onClick={() => { cta(); setMenu(false); }}>{c.cta}</button></div>}</header>;
        }
        return <header className={`sx-fh ${dd ? "dd" : "inline"} ${over ? "over" : ""} side-${side}`} onKeyDown={(e) => { if (e.key === "Escape") setMenu(false); }}>
          {dd ? <>{side === "left" ? burger : basket}<div className="fh-logo">{brand}</div>{side === "left" ? basket : burger}</> : <>{brand}<nav className="fh-nav" aria-label="Site">{nav.map(([k, l]) => <button key={k} aria-current={cur === k ? "page" : undefined} onClick={() => go(k)}>{l}</button>)}<button className="sx-sm-cta" onClick={cta}>{c.cta}</button></nav>{ordering && basket}{burger}</>}
          {menu && <div className={`fh-menu ${dd ? `at-${side}` : "at-right"}`} role="menu">{nav.map(([k, l]) => <button key={k} role="menuitem" aria-current={cur === k ? "page" : undefined} className={dd ? "" : "only-sm"} onClick={() => { go(k); setMenu(false); }}>{l}</button>)}
            {extras.length > 0 && <hr />}{extras.map(([k, l]) => <button key={k} role="menuitem" className="sub" aria-current={cur === k ? "page" : undefined} onClick={() => { go(k); setMenu(false); }}>{l}</button>)}
            <button className="sx-sm-cta wide" onClick={() => { cta(); setMenu(false); }}>{c.cta}</button></div>}</header>;
      })() : (<>
            <div className={`sx-bar ${c.design.header}`}><button className="sx-brand" onClick={() => go("home")} aria-label={c.brand.showName ? undefined : c.businessName}><Mark c={c} head={t.head} />{(c.brand.showName || c.brand.logoMode === "none") && <span className="nm">{c.businessName}</span>}</button>
        {ordering && <button className="sx-cartbtn" onClick={() => go("orders")} aria-label={`Basket, ${cartCount} items`}>Basket {cartCount}</button>}</div>
      <nav className={`sx-nav ${c.design.header === "centered" ? "center" : ""}`} aria-label="Site">{nav.map(([k, l]) => <button key={k} aria-current={cur === k ? "page" : undefined} onClick={() => go(k)}>{l}</button>)}</nav>
</>)}
      {summit && cur === "home" && (() => { const vid = c.design.heroVideo; const main = pages.includes("catalogue") ? { label: label("catalogue"), go: () => go("catalogue") } : { label: c.cta, go: () => go(c.modules.find((m) => ["enquiries", "bookings", "appointments", "orders"].includes(m)) ?? pages[0] ?? "home") };
        return <section className="sx-sm-hero" aria-label="Welcome">
        {vid ? <div className="slides"><div className="slide on"><video className="bgv" src={vid} poster={c.images.hero || undefined} muted loop playsInline autoPlay={!calm} preload="auto" aria-hidden="true" tabIndex={-1} data-herovideo="1" /></div></div>
          : <div className="slides" aria-hidden={slides.length > 1 ? undefined : true}>{slides.map((k, n) => <div key={k} className={`slide ${n === slide % slides.length ? "on" : ""}`}><Pic slot={k} label={c.businessName} /></div>)}</div>}
        <div className="txt"><h1>{c.tagline}</h1><div className="sx-row"><button className="sx-btn" onClick={main.go}>{main.label}</button></div></div>
        {!vid && slides.length > 1 && <div className="sx-sm-dots">{slides.map((k, n) => <button key={k} aria-label={`Show picture ${n + 1}`} aria-current={n === slide % slides.length} onClick={() => setSlide(n)} />)}</div>}</section>; })()}
      {orbit && cur === "home" && c.items.length > 0 && (() => { const si = stageItems(c); const a = si[Math.min(act, si.length - 1)]; const len = Math.max(c.tagline.length, 8); const fs = Math.min(140, Math.round(1700 / len)); const it = c.items.find((x) => x.id === a?.id);
        return <section className={`sx-orb sc-${c.design.scene}`} aria-label="Featured products">
          {c.images.scene && <div className="scenepic" style={{ backgroundImage: `url("${c.images.scene}")` }} aria-hidden="true" />}
          <h1 className="arc" aria-label={c.tagline}><svg viewBox="0 0 1200 520" aria-hidden="true"><path id="orbarc" d="M 40 430 Q 600 -80 1160 430" fill="none" /><text fontSize={fs} textAnchor="middle"><textPath href="#orbarc" startOffset="50%">{c.tagline}</textPath></text></svg></h1>
          <Stage3D items={si} label={c.businessName} onChange={setAct} onReady={(h) => { h3.current = h; }} onPick={(id) => setDetail(id)} fallback={<div className="s3d-fb"><Pic slot={`item-${a?.id}`} label={a?.title ?? ""} /></div>} />
          <div className="orb-ui"><div className="orb-name"><b>{a?.title}</b>{it && it.price && <span>{fmtPrice(it.price, c.currency)}</span>}</div>
            <div className="orb-ctl"><button className="sx-btn" onClick={() => a && setDetail(a.id)}>View details</button>
              <button className="sx-btn ghost" onClick={() => go(c.modules.find((m) => ["enquiries", "bookings", "appointments", "orders"].includes(m)) ?? pages[0] ?? "home")}>{c.cta}</button></div>
            {si.length > 1 && <div className="orb-nav"><button className="orb-arrow" aria-label="Previous product" onClick={() => h3.current?.set((h3.current?.get() ?? 0) - 1)}>‹</button>
              <div className="sx-sm-dots orb-dots">{si.map((x, n) => <button key={x.id} aria-label={`Show ${x.title}`} aria-current={n === act} onClick={() => h3.current?.set(n)} />)}</div>
              <button className="orb-arrow" aria-label="Next product" onClick={() => h3.current?.set((h3.current?.get() ?? 0) + 1)}>›</button></div>}</div></section>; })()}
      {summit && cur === "home" ? null : layout === "folio" && cur === "home" ? <div key={cur} className="sx-rise">{c.design.build === "blueprint" ? blueprint() : folio()}</div> : <div className="sx-wrap"><div key={cur} className="sx-rise">{body()}</div></div>}
      {(() => {
        const share = async () => { const u = c.seo.siteUrl.trim() || (typeof location !== "undefined" ? location.origin + location.pathname : ""); try { if (navigator.share) { await navigator.share({ title: c.businessName, url: u }); } else { await navigator.clipboard.writeText(u); setShared("Link copied"); setTimeout(() => setShared(""), 2500); } } catch {} };
        const shopLinks: [string, () => void][] = pages.includes("catalogue") && tags.length > 1 ? tags.slice(0, 6).map((x) => [x, () => { setTag(x); go("catalogue"); }] as [string, () => void]) : pages.filter((m) => m !== "contact").slice(0, 6).map((m) => [label(m), () => go(m)] as [string, () => void]);
        const refundText = (c.legal.refund || c.store.deliveryNote || "").replace(/\s+/g, " ").trim(); const short = refundText.length > 170 ? refundText.slice(0, 167).replace(/\s+\S*$/, "") + "…" : refundText;
        const hasRefundPage = !!(c.legal.refund || c.legal.refundPdf);
        const showDelivery = !!short || c.store.payOnDelivery || !!c.store.deliveryName || hasRefundPage;
        const contactBits = links.filter((l, n, a) => ["whatsapp", "phone", "email"].includes(l.key) && !(l.key === "phone" && a.some((x) => x.key === "whatsapp" && digits(x.text) === digits(l.text)))); const socials = links.filter((l) => !["whatsapp", "phone", "email", "catalogue"].includes(l.key));
        const legalLinks = extras.filter(([k]) => k === "terms" || k === "privacy" || k === "refund"); const otherExtras = extras.filter(([k]) => k === "about" || k === "faqs");
        const cols = 2 + (showDelivery ? 1 : 0) + (contactBits.length || c.location || c.hours || socials.length ? 1 : 0);
        return (
      <footer className="sx-foot" style={{ ["--cols" as string]: cols }}>
        <div className="sx-fgrid">
          <div className="fc"><b className="fh" style={{ color: t.fg }}>{c.businessName}</b>{c.tagline && <p>{c.tagline}</p>}{c.store.shareLink && <button type="button" className="sx-chip" onClick={share}>{shared || "Share this store"}</button>}</div>
          {(shopLinks.length > 0 || otherExtras.length > 0) && <div className="fc"><b className="fh">{pages.includes("catalogue") && tags.length > 1 ? "Shop" : "Explore"}</b>{shopLinks.map(([l, f]) => <button key={l} type="button" onClick={f}>{l}</button>)}{otherExtras.map(([k, l]) => <button key={k} type="button" onClick={() => go(k)}>{l}</button>)}</div>}
          {showDelivery && <div className="fc"><b className="fh">Delivery &amp; returns</b>{short && <p>{short}</p>}{c.store.payOnDelivery && <p>Pay on delivery available.</p>}{c.store.deliveryName && <p>Delivery by {c.store.deliveryName}.</p>}{hasRefundPage && <button type="button" className="more" onClick={() => go("refund")}>Full terms ↗</button>}</div>}
          {(contactBits.length > 0 || c.location || c.hours || socials.length > 0) && <div className="fc"><b className="fh">Contact</b>{contactBits.map((l) => <a key={l.key} href={l.href} target={l.href.startsWith("https") ? "_blank" : undefined} rel="noopener noreferrer">{l.text}</a>)}{c.location && <p>{c.location}</p>}{c.hours && <p>{c.hours}</p>}{socials.length > 0 && <span className="sx-soc">{socials.map((l) => <a key={l.key} href={l.href} target={l.href.startsWith("https") ? "_blank" : undefined} rel="noopener noreferrer">{l.label}</a>)}</span>}</div>}
        </div>
        <div className="sx-flegal">{legalLinks.map(([k, l]) => <button key={k} type="button" onClick={() => go(k)}>{l}</button>)}{c.legal.copyright && <span className="cr">© {new Date().getFullYear()} {c.businessName}. All rights reserved.</span>}</div>
      </footer>); })()}
      {flt && <a className="sx-float" href={flt.href} target={flt.href.startsWith("https") ? "_blank" : undefined} rel="noopener noreferrer" aria-label={flt.key === "whatsapp" ? "Chat on WhatsApp" : flt.key === "phone" ? "Call us" : "Email us"}>{flt.key === "whatsapp" ? "Chat" : flt.key === "phone" ? "Call" : "Email"}</a>}
      {item && <div className="sx-modal" onClick={() => setDetail("")}><div className="sx-sheet" role="dialog" aria-modal="true" aria-label={item.title} onClick={(e) => e.stopPropagation()}>
        <button className="sx-x" aria-label="Close" onClick={() => setDetail("")}>×</button><Pic slot={`item-${item.id}`} label={item.title} />
        <div className="in">{item.tag && <span className="sx-tag">{item.tag}</span>}<h3 style={{ fontSize: 26 }}>{item.title}</h3>{item.meta && <p style={{ color: t.mut }}>{item.meta}</p>}<p>{item.description}</p><Price i={item} />
          <div className="sx-row" style={{ marginTop: 6 }}>{ordering && <button className="sx-btn" onClick={() => { setCart({ ...cart, [item.id]: (cart[item.id] ?? 0) + 1 }); setDetail(""); }}>Add to basket</button>}<button className={`sx-btn ${ordering ? "ghost" : ""}`} onClick={() => enquire(item)}>Enquire about this</button></div></div></div></div>}
      {light >= 0 && c.gallery[light] && <div className="sx-modal" onClick={() => setLight(-1)}><div className="sx-sheet" role="dialog" aria-modal="true" aria-label={c.gallery[light].caption} onClick={(e) => e.stopPropagation()}>
        <button className="sx-x" aria-label="Close" onClick={() => setLight(-1)}>×</button><Pic slot={`gallery-${c.gallery[light].id}`} label={c.gallery[light].caption} />
        <div className="in"><p>{c.gallery[light].caption}</p><div className="sx-row" style={{ marginTop: 0 }}><button className="sx-btn ghost sm" onClick={() => setLight((light + c.gallery.length - 1) % c.gallery.length)}>Previous</button><button className="sx-btn ghost sm" onClick={() => setLight((light + 1) % c.gallery.length)}>Next</button></div></div></div></div>}
      {showCmp && <div className="sx-modal" onClick={() => setShowCmp(false)}><div className="sx-sheet" role="dialog" aria-modal="true" aria-label="Compare" onClick={(e) => e.stopPropagation()}>
        <button className="sx-x" aria-label="Close" onClick={() => setShowCmp(false)}>×</button><div className="in"><h3>Compare</h3><div className="sx-scroll"><table className="sx-table"><tbody>
          <tr><th />{cmpItems.map((i) => <th key={i.id}>{i.title}</th>)}</tr><tr><th>Price</th>{cmpItems.map((i) => <td key={i.id}>{fmtPrice(i.price, c.currency) || "On request"}</td>)}</tr>
          <tr><th>Type</th>{cmpItems.map((i) => <td key={i.id}>{i.tag || "-"}</td>)}</tr><tr><th>Details</th>{cmpItems.map((i) => <td key={i.id}>{i.meta || "-"}</td>)}</tr><tr><th>About</th>{cmpItems.map((i) => <td key={i.id}>{i.description}</td>)}</tr></tbody></table></div></div></div></div>}
    </div>
  );
}
