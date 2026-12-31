"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Preview } from "./Preview";
import { StockPicker } from "./StockPicker";
import { newId, type AppConfig } from "@/lib/engine/config";
import { categories, modules } from "@/lib/engine/catalog";
import { folioAreas, folioLabels, paletteIds, palettes, sceneIds, sceneLabels } from "@/lib/engine/design";
import { contactLinks } from "@/lib/engine/links";
import { uploadIcon, uploadImage } from "@/lib/images";
import { uploadHeroVideo, MAX_VIDEO_SECONDS } from "@/lib/video";
import { libraryAdd, libraryList, type LibPic } from "@/lib/library";
import { limits } from "@/lib/pro";

/** The preview, made editable: type on the text, tap a picture, button, link, video, logo or colour to change it. Only used inside the editor. */
type Target = { text: string; path: string; max: number; multi: boolean };
const SKIP = new Set(["OPTION", "STYLE", "SCRIPT", "TEXTAREA", "SELECT", "BUTTON", "A", "LABEL", "SVG", "INPUT"]);

const modLabel = (c: AppConfig, m: string) => (m === "catalogue" ? categories[c.category]?.itemsLabel ?? "Browse" : modules[m as keyof typeof modules]?.label ?? m);
function targets(c: AppConfig): Target[] {
  const t: Target[] = []; const add = (text: string | undefined, path: string, max: number, multi = false) => { const s = (text ?? "").trim(); if (s) t.push({ text: s, path, max, multi }); };
  add(c.businessName, "businessName", 120); add(c.tagline, "tagline", 160); add(c.about, "about", 1000, true); add(c.hours, "hours", 120); add(c.location, "location", 120);
  for (const i of c.items) { add(i.title, `items:${i.id}:title`, 80); add(i.description, `items:${i.id}:description`, 300, true); add(i.meta, `items:${i.id}:meta`, 60); }
  for (const f of c.faqs) { add(f.q, `faqs:${f.id}:q`, 120); add(f.a, `faqs:${f.id}:a`, 400, true); }
  for (const x of c.testimonials) { add(`“${x.quote}”`, `testimonials:${x.id}:quote`, 300, true); add(x.author, `testimonials:${x.id}:author`, 60); }
  for (const m of c.team) { add(m.name, `team:${m.id}:name`, 60); add(m.role, `team:${m.id}:role`, 60); }
  for (const s of c.stats) add(s.label, `stats:${s.id}:label`, 30);
  for (const g of c.gallery) add(g.caption, `gallery:${g.id}:caption`, 80);
  for (const v of c.portfolio.videos) add(v.title, `pv:${v.id}:title`, 80);
  for (const x of c.stats) add(x.value, `stats:${x.id}:value`, 20);
  for (const i of c.items) add(i.tag, `items:${i.id}:tag`, 30);
  add(c.portfolio.rate, "pf:rate", 60); add(c.portfolio.rateNote, "pf:note", 160, true); for (const k of c.portfolio.skills) { add(k.name, `sk:${k.id}:name`, 60); add(k.level, `sk:${k.id}:level`, 30); }
  for (const k of Object.keys(folioLabels)) add(c.labels[k] || folioLabels[k], `lb:${k}`, 120);
  for (const m of c.modules) add(c.labels[`m-${m}`] || modLabel(c, m), `lb:m-${m}`, 40);
  const n = new Map<string, number>(); t.forEach((x) => n.set(x.text, (n.get(x.text) ?? 0) + 1));
  return t.filter((x) => n.get(x.text) === 1 || ["businessName", "tagline", "about", "hours", "location"].includes(x.path));
}
function applyText(c: AppConfig, path: string, v: string): AppConfig {
  const [k, id, f] = path.split(":");
  if (k === "lb") { const labels = { ...c.labels }; const def = id.startsWith("m-") ? modLabel(c, id.slice(2)) : folioLabels[id]; if (v === def) delete labels[id]; else labels[id] = v; return { ...c, labels }; }
  if (k === "pf") return { ...c, portfolio: { ...c.portfolio, [id === "rate" ? "rate" : "rateNote"]: v } };
  if (k === "sk") return { ...c, portfolio: { ...c.portfolio, skills: c.portfolio.skills.map((x) => (x.id === id ? { ...x, [f]: v } : x)) } }; if (!id) return { ...c, [k]: v } as AppConfig;
  if (k === "pv") return { ...c, portfolio: { ...c.portfolio, videos: c.portfolio.videos.map((x) => (x.id === id ? { ...x, title: v } : x)) } };
  return { ...c, [k]: (c[k as "items"] as { id: string }[]).map((x) => (x.id === id ? { ...x, [f]: v } : x)) } as AppConfig;
}
function mark(root: HTMLElement, c: AppConfig) {
  root.querySelectorAll<HTMLElement>("[data-ed]").forEach((el) => { if (el.contains(document.activeElement)) return; el.removeAttribute("data-ed"); el.removeAttribute("contenteditable"); });
  const map = new Map(targets(c).map((x) => [x.text, x] as const));
  root.querySelectorAll<HTMLElement>("*").forEach((el) => {
    if (el.children.length || el.hasAttribute("data-ed") || SKIP.has(el.tagName.toUpperCase()) || el.closest("button,a,label,[data-slot],.sx-note,style,svg") || el.childNodes.length !== 1) return;
    const tg = map.get((el.textContent ?? "").trim()); if (!tg) return;
    el.dataset.ed = tg.path; el.dataset.edMax = String(tg.max); el.dataset.edMulti = tg.multi ? "1" : "";
    el.contentEditable = "plaintext-only"; if (el.contentEditable !== "plaintext-only") el.contentEditable = "true"; el.spellcheck = true;
  });
}
const CSS = `.sx-edit-wrap [data-ed]{cursor:text;border-radius:4px;outline:1px dashed transparent;outline-offset:2px;transition:outline-color .15s,background .15s}
.sx-edit-wrap [data-ed]:hover{outline-color:rgba(59,130,246,.7)}.sx-edit-wrap [data-ed]:focus{outline:2px solid #3b82f6;background:rgba(59,130,246,.1)}
.sx-edit-wrap [data-slot],.sx-edit-wrap [data-video],.sx-edit-wrap .sx-brand,.sx-edit-wrap a[href],.sx-edit-wrap .sx-price{cursor:pointer}
.sx-edit-wrap [data-slot]{position:relative}.sx-edit-wrap [data-slot]::before{content:"Change picture";position:absolute;z-index:3;left:8px;top:8px;padding:5px 10px;border-radius:999px;background:rgba(15,23,42,.82);color:#fff;font:600 12px system-ui;opacity:0;transition:opacity .15s;pointer-events:none}
.sx-edit-wrap [data-slot]:hover::before{opacity:1}.sx-edit-wrap [data-slot][data-empty]::before{content:"+ Add picture";opacity:1;background:#1d5fe0}
.sx-edit-wrap [data-video]{position:relative}.sx-edit-wrap [data-video]::after{content:"Change video";position:absolute;inset:0;z-index:3;display:grid;place-items:center;background:rgba(15,23,42,.35);color:#fff;font:600 14px system-ui;cursor:pointer}`;

type Sheet = { k: "pic"; slot: string } | { k: "brand" } | { k: "cta" } | { k: "item"; id: string } | { k: "link"; key: string } | { k: "video"; id: string } | { k: "add" } | { k: "color" } | { k: "bgs" } | { k: "orbbg" } | { k: "orb3d" } | { k: "text"; path: string; max: number; label: string } | null;
const LINK_LABEL: Record<string, string> = { whatsapp: "WhatsApp number (with country code)", phone: "Phone number", email: "Email address", catalogue: "WhatsApp catalogue link", map: "Map link", instagram: "Instagram handle or link", facebook: "Facebook page or link", tiktok: "TikTok handle or link", x: "X handle or link", linkedin: "LinkedIn link", telegram: "Telegram handle or link", youtube: "YouTube link" };

export function InlinePreview({ config, onChange, isPro }: { config: AppConfig; onChange: (c: AppConfig) => void; isPro: boolean }) {
  const wrap = useRef<HTMLDivElement>(null); const latest = useRef(config); latest.current = config; const emit = useRef(onChange); emit.current = onChange;
  const [sheet, setSheet] = useState<Sheet>(null); const sheetRef = useRef(setSheet);
  useEffect(() => { if (wrap.current) mark(wrap.current, config); });
  useEffect(() => { // pages opened inside the preview are marked too
    const w = wrap.current; if (!w) return; let t = 0;
    const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(() => mark(w, latest.current), 120); });
    mo.observe(w, { childList: true, subtree: true, characterData: true }); return () => { mo.disconnect(); clearTimeout(t); };
  }, []);
  useEffect(() => {
    const w = wrap.current; if (!w) return;
    const ed = (e: Event) => (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-ed]") ?? null;
    const click = (e: MouseEvent) => {
      const t = e.target as HTMLElement; const c = latest.current; const stop = () => { e.preventDefault(); e.stopPropagation(); };
      if (t.closest("[data-ed]")) { stop(); return; }
      const slot = t.closest<HTMLElement>("[data-slot]"); if (slot) { stop(); sheetRef.current({ k: "pic", slot: slot.dataset.slot! }); return; }
      const vid = t.closest<HTMLElement>("[data-video]"); if (vid) { stop(); sheetRef.current({ k: "video", id: vid.dataset.video! }); return; }
      if (t.closest(".sx-brand")) { stop(); sheetRef.current({ k: "brand" }); return; }
      const b = t.closest("button,a"); if (b && c.cta && (b.textContent ?? "").trim() === c.cta) { stop(); sheetRef.current({ k: "cta" }); return; }
      const bt = t.closest<HTMLElement>(".sx-btn,.sx-chip"); if (bt && !bt.closest(".sx-nav,.sx-sheet,form")) { const x = targets(c).find((y) => y.text === (bt.textContent ?? "").trim()); if (x) { stop(); sheetRef.current({ k: "text", path: x.path, max: x.max, label: "Button text" }); return; } }
      if (t.closest(".sx-price")) { const s = t.closest("article,.sx-sheet")?.querySelector<HTMLElement>("[data-slot^='item-']")?.dataset.slot; if (s) { stop(); sheetRef.current({ k: "item", id: s.slice(5) }); return; } }
      const a = t.closest("a[href]"); if (a) { stop(); const l = contactLinks(c).find((x) => x.href === a.getAttribute("href")); if (l) sheetRef.current({ k: "link", key: l.key }); }
      else if (!t.closest("button,input,textarea,select,iframe,video,details,summary")) { const bg = t.closest<HTMLElement>("[data-bgkey]"); if (bg) { stop(); sheetRef.current({ k: "pic", slot: `bg-${bg.dataset.bgkey}` }); } }
    };
    const focusin = (e: FocusEvent) => { const el = ed(e); if (el) el.dataset.orig = el.textContent ?? ""; };
    const focusout = (e: FocusEvent) => {
      const el = ed(e); if (!el) return; const path = el.dataset.ed!; const max = Number(el.dataset.edMax) || 200; const orig = el.dataset.orig ?? "";
      const quoted = path.endsWith(":quote"); const strip = (s: string) => (quoted ? s.replace(/^[“"]\s*|\s*[”"]$/g, "") : s);
      const v = strip((el.textContent ?? "").replace(/\u00a0/g, " ").trim()).slice(0, max);
      if (!v && /businessName|:title$/.test(path) || v === strip(orig.trim())) { el.textContent = orig; return; }
      emit.current(applyText(latest.current, path, v));
    };
    const key = (e: KeyboardEvent) => { const el = ed(e); if (!el) return; e.stopPropagation(); if (e.key === "Enter" && !el.dataset.edMulti) { e.preventDefault(); el.blur(); } if (e.key === "Escape") { el.textContent = el.dataset.orig ?? ""; el.blur(); } };
    const paste = (e: ClipboardEvent) => { const el = ed(e); if (!el || el.contentEditable === "plaintext-only") return; e.preventDefault(); document.execCommand("insertText", false, e.clipboardData?.getData("text/plain") ?? ""); };
    w.addEventListener("click", click, true); w.addEventListener("focusin", focusin); w.addEventListener("focusout", focusout); w.addEventListener("keydown", key, true); w.addEventListener("keyup", key, true); w.addEventListener("paste", paste, true);
    return () => { w.removeEventListener("click", click, true); w.removeEventListener("focusin", focusin); w.removeEventListener("focusout", focusout); w.removeEventListener("keydown", key, true); w.removeEventListener("keyup", key, true); w.removeEventListener("paste", paste, true); };
  }, []);
  const addVideo = () => { const c = latest.current; const id = newId(); emit.current({ ...c, modules: c.modules.includes("portfolio") ? c.modules : [...c.modules, "portfolio"], portfolio: { ...c.portfolio, videos: [...c.portfolio.videos, { id, title: "", url: "" }] } }); setSheet({ k: "video", id }); };
  return (<>
    <style>{CSS}</style>
    <div className="card mb-3 sticky top-2 z-30 flex flex-wrap items-center gap-2 !p-3 shadow-lg">
      <span className="mr-auto text-sm text-muted">Tap any text to type. Tap a picture, button, link or video to change it.</span>
      <button type="button" className="chip" onClick={() => setSheet({ k: "add" })}>+ Add picture</button>
      <button type="button" className="chip" onClick={addVideo}>+ Add video</button>
      <button type="button" className="chip" onClick={() => setSheet({ k: "pic", slot: "hero" })}>{config.design.layout === "summit" ? "Background" : "Home picture"}</button>
      <button type="button" className="chip" onClick={() => setSheet({ k: "brand" })}>Logo</button>
      <button type="button" className="chip" onClick={() => setSheet({ k: "color" })}>Colour</button>
      {config.design.layout === "folio" && <button type="button" className="chip" onClick={() => setSheet({ k: "bgs" })}>Backgrounds</button>}
      {config.design.layout === "orbit" && <><button type="button" className="chip" onClick={() => setSheet({ k: "orbbg" })}>Change background</button><button type="button" className="chip" onClick={() => setSheet({ k: "orb3d" })}>Add picture to 3D</button></>}
    </div>
    <div ref={wrap} className="sx-edit-wrap"><Preview config={config} /></div>
    {sheet && typeof document !== "undefined" && createPortal(<EditSheet key={JSON.stringify(sheet)} sheet={sheet} c={config} set={(c) => emit.current(c)} isPro={isPro} close={() => setSheet(null)} openSheet={(s) => setSheet(s)} />, document.body)}
  </>);
}

function Lib({ onPick }: { onPick: (src: string) => void }) {
  const [pics, setPics] = useState<LibPic[] | null>(null);
  useEffect(() => { libraryList().then(setPics).catch(() => setPics([])); }, []);
  if (!pics) return <p className="text-sm text-muted">Loading your pictures…</p>;
  if (!pics.length) return <p className="text-sm text-muted">No saved pictures yet. Upload one and it will be kept here for next time.</p>;
  return <div className="grid max-h-56 grid-cols-3 gap-2 overflow-auto sm:grid-cols-4">{pics.map((p) => <button key={p.id} type="button" className="aspect-square overflow-hidden rounded-xl border border-line" onClick={() => onPick(p.src)} aria-label="Use this picture"><img src={p.src} alt="" className="size-full object-cover" /></button>)}</div>;
}

function EditSheet({ sheet, c, set, isPro, close, openSheet }: { sheet: NonNullable<Sheet>; c: AppConfig; set: (c: AppConfig) => void; isPro: boolean; close: () => void; openSheet: (s: NonNullable<Sheet>) => void }) {
  const [err, setErr] = useState(""); const [lib, setLib] = useState(false); const [stock, setStock] = useState(false); const file = useRef<HTMLInputElement>(null); const vfile = useRef<HTMLInputElement>(null);
  const [add, setAdd] = useState({ src: "", caption: "", where: "gallery", item: "" }); const [tgt, setTgt] = useState("");
  const upd = <K extends "items" | "gallery" | "team">(k: K, id: string, p: object) => set({ ...c, [k]: (c[k] as { id: string }[]).map((x) => (x.id === id ? { ...x, ...p } : x)) } as AppConfig);
  const setPic = (slot: string, src: string | null) => { const images = { ...c.images }; if (src) images[slot] = src; else delete images[slot]; set({ ...c, images }); };
  async function pick(f: File | undefined, kind: "photo" | "logo", done: (src: string) => void) {
    setErr(""); if (!f) return;
    try { const src = kind === "logo" ? await uploadIcon(f) : await uploadImage(f); await libraryAdd(src); done(src); } catch (e) { setErr((e as Error).message); }
  }
  const fileInput = (kind: "photo" | "logo", done: (src: string) => void) => <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { void pick(e.target.files?.[0], kind, done); e.target.value = ""; }} />;
  const T = (label: string, v: string, on: (v: string) => void, max: number, multi = false) => <label className="block"><span className="mb-1 block text-sm text-muted">{label}</span>{multi ? <textarea className="input min-h-20" maxLength={max} value={v} onChange={(e) => on(e.target.value)} /> : <input className="input" maxLength={max} value={v} onChange={(e) => on(e.target.value)} />}</label>;
  const itemFields = (id: string) => { const i = c.items.find((x) => x.id === id); return i ? <>{T("Name", i.title, (v) => upd("items", id, { title: v }), 80)}{T("Price", i.price, (v) => upd("items", id, { price: v }), 40)}{T("Description", i.description, (v) => upd("items", id, { description: v }), 300, true)}{T("Category", i.tag, (v) => upd("items", id, { tag: v }), 30)}</> : null; };
  let title = "Edit"; let body: React.ReactNode = null;

  if (sheet.k === "pic" || sheet.k === "add") {
    const slot = sheet.k === "pic" ? sheet.slot : ""; const cur = slot ? c.images[slot] : ""; const g = slot.startsWith("gallery-") ? c.gallery.find((x) => x.id === slot.slice(8)) : undefined; const tm = slot.startsWith("team-") ? c.team.find((x) => x.id === slot.slice(5)) : undefined;
    if (sheet.k === "add") {
      title = "Add a picture"; const free = limits(isPro).gallery;
      const save = () => {
        if (!add.src) { setErr("Choose a picture first."); return; }
        if (add.where === "gallery") {
          if (c.gallery.length >= free) { setErr(`You can have ${free} gallery pictures${isPro ? "" : " on the free plan"}.`); return; }
          const id = newId(); set({ ...c, modules: c.modules.includes("gallery") ? c.modules : [...c.modules, "gallery"], gallery: [...c.gallery, { id, caption: add.caption.trim().slice(0, 80), imagePrompt: "" }], images: { ...c.images, [`gallery-${id}`]: add.src } });
        } else if (add.where === "hero") set({ ...c, images: { ...c.images, hero: add.src } });
        else if (add.item) set({ ...c, images: { ...c.images, [`item-${add.item}`]: add.src } });
        else { setErr("Choose which item it belongs to."); return; }
        close();
      };
      body = <>{add.src ? <img src={add.src} alt="" className="max-h-40 rounded-xl" /> : <div className="flex flex-wrap gap-2"><button type="button" className="btn" onClick={() => file.current?.click()}>Upload picture</button><button type="button" className="btn-2" onClick={() => { setLib(!lib); setStock(false); }}>My pictures</button><button type="button" className="btn-2" onClick={() => { setStock(!stock); setLib(false); }}>Free photos</button></div>}
        {fileInput("photo", (src) => setAdd({ ...add, src }))}{stock && !add.src && <StockPicker onPick={(src) => { setAdd({ ...add, src }); setStock(false); }} />}{lib && !add.src && <Lib onPick={(src) => { setAdd({ ...add, src }); setLib(false); }} />}
        {add.src && <button type="button" className="chip" onClick={() => setAdd({ ...add, src: "" })}>Choose a different picture</button>}
        <label className="block"><span className="mb-1 block text-sm text-muted">Show it in</span><select className="input" value={add.where} onChange={(e) => setAdd({ ...add, where: e.target.value })}><option value="gallery">Gallery</option><option value="hero">Home picture</option>{c.items.length > 0 && <option value="item">An item</option>}</select></label>
        {add.where === "item" && <label className="block"><span className="mb-1 block text-sm text-muted">Item</span><select className="input" value={add.item} onChange={(e) => setAdd({ ...add, item: e.target.value })}><option value="">Choose…</option>{c.items.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}</select></label>}
        {add.where === "gallery" && T("Caption (optional)", add.caption, (v) => setAdd({ ...add, caption: v }), 80)}
        <button type="button" className="btn w-full" onClick={save}>Add picture</button></>;
    } else {
      title = slot.startsWith("bg-") ? "Section background" : slot === "hero" ? "Home picture" : slot.startsWith("item-") ? "Item picture" : slot.startsWith("gallery-") ? "Gallery picture" : "Picture";
      body = <>{cur ? <img src={cur} alt="" className="max-h-40 rounded-xl" /> : <p className="text-sm text-muted">No picture yet.</p>}
        <div className="flex flex-wrap gap-2"><button type="button" className="btn" onClick={() => file.current?.click()}>{cur ? "Replace picture" : "Upload picture"}</button><button type="button" className="btn-2" onClick={() => { setLib(!lib); setStock(false); }}>My pictures</button><button type="button" className="btn-2" onClick={() => { setStock(!stock); setLib(false); }}>Free photos</button>{cur && <button type="button" className="btn-2 !text-red-400" onClick={() => setPic(slot, null)}>Remove</button>}</div>
        {fileInput("photo", (src) => setPic(slot, src))}{slot === "hero" && c.design.layout === "summit" && <div className="rounded-xl border border-line p-3"><b className="text-sm">Or a looping video</b><p className="mb-2 mt-1 text-xs text-muted">{MAX_VIDEO_SECONDS} seconds or less, MP4 or WebM, under 5 MB. It plays silently on repeat and fills the whole page.</p>
          <div className="flex flex-wrap gap-2"><button type="button" className="btn-2" onClick={() => vfile.current?.click()}>{c.design.heroVideo ? "Replace video" : "Add background video"}</button>{c.design.heroVideo && <button type="button" className="btn-2 !text-red-400" onClick={() => set({ ...c, design: { ...c.design, heroVideo: "" } })}>Remove video</button>}</div>
          <input ref={vfile} type="file" accept="video/mp4,video/webm" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setErr(""); try { const v = await uploadHeroVideo(f); set({ ...c, design: { ...c.design, heroVideo: v } }); } catch (x) { setErr((x as Error).message); } }} /></div>}{lib && <Lib onPick={(src) => { setPic(slot, src); setLib(false); }} />}{stock && <StockPicker onPick={(src) => { setPic(slot, src); setStock(false); }} />}
        {slot.startsWith("bg-") && <label className="block"><span className="mb-1 block text-sm text-muted">Picture darkness (keeps the words easy to read): {c.design.bgDim}%</span><input type="range" min={0} max={90} step={5} className="w-full" value={c.design.bgDim} onChange={(e) => set({ ...c, design: { ...c.design, bgDim: Number(e.target.value) } })} /></label>}{g && T("Caption", g.caption, (v) => upd("gallery", g.id, { caption: v }), 80)}{slot.startsWith("item-") && itemFields(slot.slice(5))}
        {tm && <>{T("Name", tm.name, (v) => upd("team", tm.id, { name: v }), 60)}{T("Role", tm.role, (v) => upd("team", tm.id, { role: v }), 60)}</>}</>;
    }
  } else if (sheet.k === "item") { title = "Item details"; body = itemFields(sheet.id); }
  else if (sheet.k === "cta") { title = "Main button"; body = <>{T("Button text", c.cta, (v) => set({ ...c, cta: v }), 40)}<p className="text-sm text-muted">This button opens your enquiry, booking or order page.</p></>; }
  else if (sheet.k === "brand") {
    title = "Name and logo"; const b = c.brand;
    body = <>{T("Business name", c.businessName, (v) => set({ ...c, businessName: v }), 120)}
      {c.images.logo && b.logoMode === "image" ? <img src={c.images.logo} alt="" className="size-16 rounded-xl border border-line object-contain" /> : null}
      <div className="flex flex-wrap gap-2"><button type="button" className="btn" onClick={() => file.current?.click()}>{c.images.logo ? "Replace logo" : "Upload logo"}</button>{b.logoMode !== "none" && <button type="button" className="btn-2 !text-red-400" onClick={() => { const images = { ...c.images }; delete images.logo; set({ ...c, images, brand: { ...b, logoMode: "none" } }); }}>Remove logo</button>}</div>
      {fileInput("logo", (src) => set({ ...c, images: { ...c.images, logo: src }, brand: { ...b, logoMode: "image" } }))}
      {b.logoMode === "text" && T("Logo letters", b.logoText, (v) => set({ ...c, brand: { ...b, logoText: v } }), 24)}
      <p className="text-sm text-muted">Logo shape, size and design are in the Edit tab.</p></>;
  } else if (sheet.k === "text") {
    title = sheet.label; const cur = targets(c).find((y) => y.path === sheet.path)?.text ?? ""; body = <>{T(sheet.label, cur, (v) => set(applyText(c, sheet.path, v)), sheet.max)}<p className="text-sm text-muted">This is the wording on the button.</p></>;
  } else if (sheet.k === "bgs") {
    title = "Picture backgrounds"; body = <><p className="text-sm text-muted">Pick a picture to sit behind a part of your home page, or leave it as a plain colour. Tap a part to choose its picture. You can also tap an empty space in that part of the preview.</p>
      <div className="grid gap-2">{folioAreas.map(([k, l]) => <button type="button" key={k} className="btn-2 !justify-between" onClick={() => openSheet({ k: "pic", slot: `bg-${k}` })}><span>{l}</span><span className="text-xs text-muted">{c.images[`bg-${k}`] ? "Picture set" : "Plain colour"}</span></button>)}</div></>;
  } else if (sheet.k === "orbbg") {
    title = "Change background"; const d = c.design;
    body = <><p className="text-sm text-muted">Use a photo of your own behind the products, or pick one of the built-in scenes. Your photo covers the whole screen.</p>
      <div className="flex flex-wrap gap-2">{sceneIds.map((id) => <button key={id} type="button" className={`chip ${d.scene === id ? "!border-blue-500" : ""}`} aria-pressed={d.scene === id} onClick={() => set({ ...c, design: { ...d, scene: id } })}>{sceneLabels[id]}</button>)}</div>
      {c.images.scene ? <img src={c.images.scene} alt="" className="max-h-32 rounded-xl" /> : null}
      <div className="flex flex-wrap gap-2"><button type="button" className="btn" onClick={() => file.current?.click()}>{c.images.scene ? "Replace my photo" : "Use a photo from my device"}</button><button type="button" className="btn-2" onClick={() => { setLib(!lib); setStock(false); }}>My pictures</button><button type="button" className="btn-2" onClick={() => { setStock(!stock); setLib(false); }}>Free photos</button>{c.images.scene && <button type="button" className="btn-2 !text-red-400" onClick={() => setPic("scene", null)}>Remove my picture</button>}</div>
      {fileInput("photo", (src) => setPic("scene", src))}{lib && <Lib onPick={(src) => { setPic("scene", src); setLib(false); }} />}{stock && <StockPicker onPick={(src) => { setPic("scene", src); setStock(false); }} />}</>;
  } else if (sheet.k === "orb3d") {
    title = "Add picture to 3D"; const list = c.items.slice(0, 8);
    const put = (src: string) => { if (!tgt) return; set({ ...c, images: { ...c.images, [`item-${tgt}`]: src }, items: c.items.map((i) => (i.id === tgt && i.model === "auto" ? { ...i, model: "cutout" as const } : i)) }); setTgt(""); setLib(false); setStock(false); };
    body = <><p className="text-sm text-muted">The shapes you see until you add pictures are only samples. Choose a product, then add its picture to replace the shape with your own product. Pictures with no background look best.</p>
      {list.length === 0 && <p className="text-sm text-muted">Add a product first, then come back.</p>}
      <div className="grid gap-2">{list.map((i) => <button key={i.id} type="button" aria-pressed={tgt === i.id} className={`btn-2 !justify-between ${tgt === i.id ? "!border-blue-500" : ""}`} onClick={() => setTgt(i.id)}><span className="flex items-center gap-2">{c.images[`item-${i.id}`] ? <img src={c.images[`item-${i.id}`]} alt="" className="size-8 rounded object-cover" /> : <span className="size-8 rounded border border-dashed border-line" />}{i.title || "Item"}</span><span className="text-xs text-muted">{c.images[`item-${i.id}`] ? "Change picture" : "Replace sample shape"}</span></button>)}</div>
      {tgt && <div className="flex flex-wrap gap-2"><button type="button" className="btn" onClick={() => file.current?.click()}>Upload picture</button><button type="button" className="btn-2" onClick={() => { setLib(!lib); setStock(false); }}>My pictures</button><button type="button" className="btn-2" onClick={() => { setStock(!stock); setLib(false); }}>Free photos</button></div>}
      {fileInput("photo", put)}{tgt && lib && <Lib onPick={put} />}{tgt && stock && <StockPicker onPick={put} />}</>;
  } else if (sheet.k === "color") {
    title = "Brand colour";
    body = <><div className="flex items-center gap-3"><input type="color" aria-label="Brand colour" className="size-12 cursor-pointer rounded-lg border border-line bg-transparent" value={c.brandColor} onChange={(e) => set({ ...c, brandColor: e.target.value })} /><span className="text-sm text-muted">{c.brandColor}</span></div>
      <div className="flex flex-wrap gap-2">{paletteIds.map((p) => <button key={p} type="button" aria-label={`Use ${p} colour`} className="size-9 rounded-full border border-line" style={{ background: palettes[p].accent }} onClick={() => set({ ...c, brandColor: palettes[p].accent })} />)}</div></>;
  } else if (sheet.k === "link") {
    title = LINK_LABEL[sheet.key] ?? "Link"; const k = sheet.key; const ct = c.contact as unknown as Record<string, string>;
    const val = k === "whatsapp" ? c.whatsapp : k === "email" ? c.contactEmail : k === "phone" ? c.contact.phone : k === "map" ? c.contact.mapUrl : k === "catalogue" ? c.contact.whatsappCatalogue : ct[k] ?? "";
    const on = (v: string) => set(k === "whatsapp" ? { ...c, whatsapp: v.replace(/[^\d+]/g, "").slice(0, 18) } : k === "email" ? { ...c, contactEmail: v.slice(0, 200) } : { ...c, contact: { ...c.contact, [k === "phone" ? "phone" : k === "map" ? "mapUrl" : k === "catalogue" ? "whatsappCatalogue" : k]: k === "phone" ? v.replace(/[^\d+ ()-]/g, "").slice(0, 24) : v.slice(0, 300) } });
    body = <>{T(LINK_LABEL[k] ?? "Link", val, on, 300)}<button type="button" className="btn-2 !text-red-400" onClick={() => { on(""); close(); }}>Remove this link</button></>;
  } else if (sheet.k === "video") {
    title = "Video"; const v = c.portfolio.videos.find((x) => x.id === sheet.id);
    const up = (p: object) => set({ ...c, portfolio: { ...c.portfolio, videos: c.portfolio.videos.map((x) => (x.id === sheet.id ? { ...x, ...p } : x)) } });
    body = v ? <>{T("Title", v.title, (x) => up({ title: x }), 80)}{T("YouTube or Vimeo link", v.url, (x) => up({ url: x }), 300)}
      {!isPro && <p className="text-sm text-muted">Videos live on the portfolio page, which is a Pro feature. You can try it here, but a free download leaves it out.</p>}
      <button type="button" className="btn-2 !text-red-400" onClick={() => { set({ ...c, portfolio: { ...c.portfolio, videos: c.portfolio.videos.filter((x) => x.id !== sheet.id) } }); close(); }}>Remove video</button></> : null;
  }
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[82vh] w-full max-w-xl overflow-auto rounded-t-3xl border border-line bg-panel p-5 shadow-2xl" role="dialog" aria-modal="false" aria-label={title}>
      <div className="mb-3 flex items-center justify-between gap-3"><b className="text-lg">{title}</b><button type="button" className="btn-2 !min-h-10 !px-4" onClick={close}>Done</button></div>
      <div className="space-y-3">{body}{err && <p role="alert" className="text-sm text-red-400">{err}</p>}</div>
    </div>
  );
}
