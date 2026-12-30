"use client";
import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";
import { Field } from "./ui";
import { newId, type AppConfig } from "@/lib/engine/config";
import { useAccount } from "@/lib/cloud";
import { isUploadedVideo, MAX_VIDEOS, MAX_VIDEO_MB, removeVideoFile, uploadVideo } from "@/lib/sync";
import { addNote, applyPreset, listNotes, lookPreset, type Note } from "@/lib/notes";
import { buildSkins, buildDefaultLabel, buildStyles, siteLayoutLabels, siteLayouts, folioAreas, currencies, fontPairs, lookLabels, looks, motionLabels, motionLevels, proSections, galleryLabels, galleryLayouts, headerLabels, headerStyles, heroLabels, heroLayouts, homeSectionLabels, homeSections, itemLabels, itemLayouts, palettes, resolveTheme } from "@/lib/engine/design";
import { analyticsSnippet, contactLinks, paypalId, paystackKey, trackingUrl } from "@/lib/engine/links";
import { Stage3D } from "./Stage3D";
import { stageItems } from "@/lib/engine/three/items";
import { hasTransparency, removeBackground } from "@/lib/cutout";
import { starterPrivacy, starterRefund } from "@/lib/engine/legal";
import { menuSides, modelKinds, modelLabels, sceneIds, sceneLabels } from "@/lib/engine/design";
import { renderIconPng } from "@/lib/logo";
import { uploadIcon, uploadImage } from "@/lib/images";
import { uploadHeroVideo, MAX_VIDEO_SECONDS } from "@/lib/video";

type P = { c: AppConfig; set: (p: Partial<AppConfig>) => void; setImage: (slot: string, url: string | null) => void };
const Chips = <T extends string>({ value, options, labels, onPick, label, pro = [], isPro = true }: { value: T; options: readonly T[]; labels?: Record<string, string>; onPick: (v: T) => void; label: string; pro?: readonly string[]; isPro?: boolean }) => (
  <div><span className="mb-2 block text-sm text-muted">{label}</span><div className="flex flex-wrap gap-2">{options.map((o) => { const locked = !isPro && pro.includes(o); return <button type="button" key={o} aria-pressed={value === o} disabled={locked} title={locked ? "Part of Pro" : undefined} className={`chip ${value === o ? "chip-on" : ""}`} onClick={() => onPick(o)}>{labels?.[o] ?? o}{pro.includes(o) ? " · Pro" : ""}</button>; })}</div></div>
);
function Range({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void }) {
  return <label className="block text-sm text-muted"><span className="flex justify-between"><span>{label}</span><span className="font-mono">{value}</span></span><input type="range" className="mt-1 h-11 w-full accent-[var(--accent,#22d3ee)]" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}
function Upload({ label, onFile, onClear, has }: { label: string; onFile: (f: File) => Promise<void>; onClear: () => void; has: boolean }) {
  const ref = useRef<HTMLInputElement>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  return <div><div className="flex flex-wrap gap-2"><button type="button" className="chip" disabled={busy} onClick={() => ref.current?.click()}>{busy ? "Uploading…" : label}</button>{has && <button type="button" className="chip" onClick={onClear}>Remove</button>}
    <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setBusy(true); setErr(""); try { await onFile(f); } catch (x) { setErr((x as Error).message); } setBusy(false); }} /></div>{err && <p role="alert" className="mt-2 text-sm text-red-400">{err}</p>}</div>;
}

function HeroVideoUpload({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  return <div><div className="flex flex-wrap gap-2"><button type="button" className="chip" disabled={busy} onClick={() => ref.current?.click()}>{busy ? "Adding…" : value ? "Replace video" : "Add background video"}</button>{value && <button type="button" className="chip" onClick={() => onChange("")}>Remove video</button>}
    <input ref={ref} type="file" accept="video/mp4,video/webm" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setBusy(true); setErr(""); try { onChange(await uploadHeroVideo(f)); } catch (x) { setErr((x as Error).message); } setBusy(false); }} /></div>
    {value && <video src={value} muted loop autoPlay playsInline className="mt-2 max-h-32 rounded-lg" />}{err && <p role="alert" className="mt-1 text-sm text-red-500">{err}</p>}</div>;
}

function PresetBar({ c, set }: P) {
  const [list, setList] = useState<Note[]>([]); const [msg, setMsg] = useState("");
  useEffect(() => { listNotes().then((n) => setList(n.filter((x) => x.kind === "preset"))).catch(() => {}); }, []);
  return (<div className="space-y-2 rounded-xl border border-line p-3 text-sm"><b>Favourite looks (Pro)</b>
    <div className="flex flex-wrap gap-2"><button type="button" className="btn-2" onClick={async () => { try { await addNote({ kind: "preset", title: `${c.businessName || "My"} look`, preset: lookPreset(c) as unknown as Record<string, unknown> }); setList((await listNotes()).filter((x) => x.kind === "preset")); setMsg("Saved to your notepad."); } catch (e) { setMsg((e as Error).message); } }}>Save this look to my notepad</button></div>
    {list.length > 0 && <div className="flex flex-wrap gap-2">{list.map((n) => <button type="button" key={n.id} className="chip" onClick={() => { if (n.preset) { set(applyPreset(c, n.preset)); setMsg(`Applied “${n.title}”.`); } }}>{n.title}</button>)}</div>}
    {msg && <p role="status" className="text-muted">{msg}</p>}</div>);
}

export function LookPanel({ c, set, setImage }: P) {
  const isPro = useAccount().plan.pro; const d = c.design; const up = (p: Partial<AppConfig["design"]>) => set({ design: { ...d, ...p } });
  return (<>
    {isPro && <PresetBar c={c} set={set} setImage={undefined as never} />}
    <Chips label="Style" value={c.theme} options={["editorial", "bold", "midnight", "aurora"] as const} labels={{ editorial: "Editorial", bold: "Bold", midnight: "Midnight", aurora: "Aurora" }} onPick={(theme) => set({ theme })} />
    <div><span className="mb-2 block text-sm text-muted">Colour palette</span><div className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={!d.palette} className={`chip ${!d.palette ? "chip-on" : ""}`} onClick={() => up({ palette: "" })}>From style</button>
      {Object.entries(palettes).map(([k, p]) => <button type="button" key={k} aria-pressed={d.palette === k} className={`chip ${d.palette === k ? "chip-on" : ""}`} onClick={() => set({ design: { ...d, palette: k }, brandColor: p.accent })}><span aria-hidden className="mr-2 inline-block size-3 rounded-full border border-line" style={{ background: p.accent }} />{p.name}</button>)}</div>
      <p className="mt-2 text-xs text-muted">Picking a palette also sets the brand colour. You can still change the brand colour afterwards.</p></div>
    <div><span className="mb-2 block text-sm text-muted">Fonts</span><div className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={!d.font} className={`chip ${!d.font ? "chip-on" : ""}`} onClick={() => up({ font: "" })}>From style</button>
      {Object.entries(fontPairs).map(([k, f]) => <button type="button" key={k} aria-pressed={d.font === k} className={`chip ${d.font === k ? "chip-on" : ""}`} style={{ fontFamily: f.head }} onClick={() => up({ font: k })}>{f.name}</button>)}</div></div>
    <Chips label="Corners" value={d.radius} options={["", "sharp", "soft", "round"] as const} labels={{ "": "From style", sharp: "Sharp", soft: "Soft", round: "Round" }} onPick={(radius) => up({ radius })} />
    <Chips label="Spacing" value={d.density} options={["compact", "cozy", "airy"] as const} labels={{ compact: "Compact", cozy: "Comfortable", airy: "Airy" }} onPick={(density) => up({ density })} />
    <Chips label="Header" value={d.header} options={headerStyles} labels={headerLabels} pro={["floating"]} isPro={isPro} onPick={(header) => up({ header })} />
    <Chips label="Home page top" value={c.heroLayout} options={heroLayouts} labels={heroLabels} pro={["spotlight"]} isPro={isPro} onPick={(heroLayout) => set({ heroLayout })} />
    {c.heroLayout === "full" && <><Range label="Picture darkness (so the words stay easy to read)" value={d.heroDim} min={0} max={90} step={5} onChange={(heroDim) => up({ heroDim })} /><p className="-mt-2 text-xs text-muted">Add your own picture in “Home picture” above. It fills the whole top of your home page.</p></>}
    <Chips label="Items" value={d.items} options={itemLayouts} labels={itemLabels} pro={["bento"]} isPro={isPro} onPick={(items) => up({ items })} />
    <Chips label="Gallery" value={d.gallery} options={galleryLayouts} labels={galleryLabels} onPick={(gallery) => up({ gallery })} />
    <Chips label="Reviews" value={d.reviews} options={["cards", "spotlight"] as const} labels={{ cards: "Cards", spotlight: "Spotlight" }} onPick={(reviews) => up({ reviews })} />
    <Chips label="Questions" value={d.faq} options={["list", "columns"] as const} labels={{ list: "One column", columns: "Two columns" }} onPick={(faq) => up({ faq })} />
    <Chips label="Website layout" value={d.layout} options={siteLayouts} labels={siteLayoutLabels} pro={["summit", "orbit", "folio"]} isPro={isPro} onPick={(layout) => up({ layout, build: buildStyles[layout]?.includes(d.build) ? d.build : "" })} />
    {(buildStyles[d.layout]?.length ?? 0) > 1 && <><Chips label="Build style" value={d.build} options={buildStyles[d.layout]} pro={buildStyles[d.layout].filter(Boolean)} isPro={isPro} labels={Object.fromEntries(buildStyles[d.layout].map((b) => [b, b ? buildSkins[b].label : buildDefaultLabel[d.layout]]))} onPick={(build) => up({ build, palette: "", font: "", radius: "", ...(d.layout === "orbit" ? { scene: ({ noir: "midnight", gallery: "aurora", pop: "sunset", boutique: "mint" } as Record<string, (typeof sceneIds)[number]>)[build] ?? "studio" } : {}) })} />
      {d.layout === "orbit" && <p className="-mt-2 text-xs text-muted">On Orbit, each build style also sets the 3D background scene.</p>}<p className="-mt-2 text-xs text-muted">Each build style is a full look for this website type. Picking one resets colours, font and corners to match it; change them afterwards if you like.</p></>}
    {d.layout === "folio" && <div className="rounded-xl border border-line p-3"><b className="text-sm">Picture backgrounds</b>
      <p className="mb-2 mt-1 text-xs text-muted">Put a picture behind any part of your home page instead of a plain colour. Leave a part empty to keep the colour.</p>
      <div className="grid gap-3">{folioAreas.map(([k, l]) => <div key={k} className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm">{l}</span><Upload label={c.images[`bg-${k}`] ? "Replace" : "Add picture"} has={!!c.images[`bg-${k}`]} onFile={async (f) => setImage(`bg-${k}`, await uploadImage(f))} onClear={() => setImage(`bg-${k}`, null)} /></div>)}</div>
      <div className="mt-3"><Range label="Picture darkness (so the words stay easy to read)" value={d.bgDim} min={0} max={90} step={5} onChange={(bgDim) => up({ bgDim })} /></div></div>}
    {d.layout === "summit" && <div className="rounded-xl border border-line p-3"><b className="text-sm">Full-screen background</b>
      <p className="mb-2 mt-1 text-xs text-muted">Your home page fills the whole screen with a picture (add it with “Home picture”) or a looping video of {MAX_VIDEO_SECONDS} seconds or less, MP4 or WebM, under 5 MB. The video plays silently on repeat and replaces the picture.</p>
      <HeroVideoUpload value={d.heroVideo} onChange={(heroVideo) => up({ heroVideo })} /></div>}
    {d.layout === "orbit" && <p className="text-xs text-muted">Orbit floats your item pictures. It looks best with pictures that have no background (transparent PNG) and 3 to 6 items.</p>}
    <Chips label="Pro look" value={d.look} options={looks} labels={lookLabels} pro={["glass", "brutal", "aurora", "luxe"]} isPro={isPro} onPick={(look) => up({ look })} />
    <Chips label="Motion effects" value={d.motion} options={motionLevels} labels={motionLabels} pro={["subtle", "lively"]} isPro={isPro} onPick={(motion) => up({ motion })} />
    {!isPro && <p className="text-xs text-muted">Pro looks, motion effects and new layouts open with Pro. Picking a picture as your home background is free.</p>}
    <Field label="Brand colour"><div className="flex items-center gap-2"><input type="color" aria-label="Brand colour" className="h-12 w-20 rounded-xl border border-line bg-transparent p-1" value={c.brandColor} onChange={(e) => set({ brandColor: e.target.value })} /><span className="font-mono text-sm text-muted">{c.brandColor}</span></div></Field>
  </>);
}

export function OrderPanel({ c, set }: P) {
  const isPro = useAccount().plan.pro; const d = c.design; const order = d.order;
  const move = (i: number, by: number) => { const n = [...order]; const j = i + by; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; set({ design: { ...d, order: n } }); };
  const hidden = [...homeSections, ...proSections].filter((k) => !order.includes(k));
  return (<>
    <p className="text-sm text-muted">Choose which sections appear on your home page and in what order. A section also needs its content (for example a gallery needs pictures).</p>
    <ul className="space-y-2">{order.map((k, i) => <li key={k} className="flex items-center gap-2 rounded-xl border border-line p-2"><span className="min-w-0 flex-1 truncate pl-2 text-sm">{homeSectionLabels[k]}</span>
      <button type="button" className="chip" aria-label={`Move ${homeSectionLabels[k]} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
      <button type="button" className="chip" aria-label={`Move ${homeSectionLabels[k]} down`} disabled={i === order.length - 1} onClick={() => move(i, 1)}>↓</button>
      <button type="button" className="chip" onClick={() => set({ design: { ...d, order: order.filter((x) => x !== k) } })}>Hide</button></li>)}</ul>
    {hidden.length > 0 && <div className="flex flex-wrap gap-2">{hidden.map((k) => { const isProSec = (proSections as readonly string[]).includes(k); return <button type="button" key={k} className="chip" disabled={isProSec && !isPro} title={isProSec && !isPro ? "Part of Pro" : undefined} onClick={() => set({ design: { ...d, order: [...order, k] } })}>＋ Show {homeSectionLabels[k].toLowerCase().replace(" (pro)", "")}{isProSec ? " · Pro" : ""}</button>; })}</div>}
  </>);
}

export function LogoPanel({ c, set, setImage }: P) {
  const b = c.brand; const up = (p: Partial<AppConfig["brand"]>) => set({ brand: { ...b, ...p } });
  const { head } = resolveTheme(c); const [fav, setFav] = useState("");
  useEffect(() => { let live = true; const t = setTimeout(async () => { const png = b.favicon === "upload" ? await renderIconPng(c, 64, "favicon") : b.favicon === "logo" ? await renderIconPng(c, 64, "logo") : null; if (live) setFav(png ? URL.createObjectURL(new Blob([png as BlobPart], { type: "image/png" })) : ""); }, 250); return () => { live = false; clearTimeout(t); }; }, [c, b.favicon]);
  const none = b.logoMode === "none";
  return (<>
    <Chips label="Logo" value={b.logoMode} options={["none", "text", "image"] as const} labels={{ none: "No logo", text: "Text mark", image: "Upload picture" }} onPick={(logoMode) => up({ logoMode, ...(logoMode === "text" && !b.logoText ? { logoText: c.businessName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() } : {}) })} />
    {!none && <div className="flex items-center gap-4 rounded-xl border border-line p-4"><div className="rounded-lg p-3" style={{ background: resolveTheme(c).bg }}><Mark c={c} head={head} size={72} /></div><p className="text-sm text-muted">Live preview of your logo. It is shown next to your business name at the top of every page.</p></div>}
    {b.logoMode === "text" && <>
      <Field label="Letters or short word (1 to 24)"><input className="input" maxLength={24} value={b.logoText} onChange={(e) => up({ logoText: e.target.value })} /></Field>
      <div><span className="mb-2 block text-sm text-muted">Font</span><div className="flex flex-wrap gap-2"><button type="button" aria-pressed={!b.logoFont} className={`chip ${!b.logoFont ? "chip-on" : ""}`} onClick={() => up({ logoFont: "" })}>Site font</button>{Object.entries(fontPairs).map(([k, f]) => <button type="button" key={k} aria-pressed={b.logoFont === k} className={`chip ${b.logoFont === k ? "chip-on" : ""}`} style={{ fontFamily: f.head }} onClick={() => up({ logoFont: k })}>{f.name}</button>)}</div></div>
    </>}
    {b.logoMode === "image" && <>
      <Upload label={c.images.logo ? "Replace logo picture" : "Upload logo picture"} has={!!c.images.logo} onFile={async (f) => setImage("logo", await uploadIcon(f))} onClear={() => setImage("logo", null)} />
      {c.images.logo && <><Range label="Zoom" value={b.logoZoom} min={1} max={3} step={0.05} onChange={(logoZoom) => up({ logoZoom })} /><Range label="Move left or right" value={b.logoX} min={-50} max={50} step={1} onChange={(logoX) => up({ logoX })} /><Range label="Move up or down" value={b.logoY} min={-50} max={50} step={1} onChange={(logoY) => up({ logoY })} />
        <button type="button" className="chip" onClick={() => up({ logoZoom: 1, logoX: 0, logoY: 0 })}>Reset position</button></>}
    </>}
    {!none && <>
      <Chips label="Shape" value={b.logoShape} options={["none", "circle", "rounded", "square"] as const} labels={{ none: "No frame", circle: "Circle", rounded: "Rounded", square: "Square" }} onPick={(logoShape) => up({ logoShape })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Background colour"><div className="flex items-center gap-2"><input type="color" aria-label="Logo background colour" className="h-12 w-20 rounded-xl border border-line bg-transparent p-1" value={b.logoBg || c.brandColor} onChange={(e) => up({ logoBg: e.target.value })} /><button type="button" className="chip" onClick={() => up({ logoBg: "" })}>Automatic</button></div></Field>
        {b.logoMode === "text" && <Field label="Letter colour"><div className="flex items-center gap-2"><input type="color" aria-label="Logo letter colour" className="h-12 w-20 rounded-xl border border-line bg-transparent p-1" value={b.logoFg || "#ffffff"} onChange={(e) => up({ logoFg: e.target.value })} /><button type="button" className="chip" onClick={() => up({ logoFg: "" })}>Automatic</button></div></Field>}
      </div>
      <Chips label="Size" value={b.logoSize} options={["sm", "md", "lg"] as const} labels={{ sm: "Small", md: "Medium", lg: "Large" }} onPick={(logoSize) => up({ logoSize })} />
      <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="size-5" checked={b.showName} onChange={(e) => up({ showName: e.target.checked })} />Show the business name next to the logo</label>
    </>}
    <div className="border-t border-line pt-4"><Chips label="Browser tab icon (favicon)" value={b.favicon} options={["auto", "logo", "upload"] as const} labels={{ auto: "Letter on brand colour", logo: "Use my logo", upload: "Upload a separate icon" }} onPick={(favicon) => up({ favicon })} />
      {b.favicon === "upload" && <div className="mt-3"><Upload label={c.images.favicon ? "Replace icon" : "Upload icon"} has={!!c.images.favicon} onFile={async (f) => setImage("favicon", await uploadIcon(f))} onClear={() => setImage("favicon", null)} /><p className="mt-2 text-xs text-muted">Use a square picture. It is cropped to a square and made into every size a browser and phone need.</p></div>}
      {b.favicon === "logo" && none && <p className="mt-2 text-sm text-amber-400">Add a logo above first. Until then the letter icon is used.</p>}
      <div className="mt-3 flex items-center gap-3 text-sm text-muted">{fav ? <img src={fav} alt="Favicon preview" className="size-10 rounded" /> : <span aria-hidden className="grid size-10 place-items-center rounded font-bold text-white" style={{ background: c.brandColor }}>{c.businessName.trim().charAt(0).toUpperCase() || "O"}</span>}<span>Preview of your tab icon</span></div></div>
  </>);
}

export function ContactPanel({ c, set }: P) {
  const k = c.contact; const up = (p: Partial<AppConfig["contact"]>) => set({ contact: { ...k, ...p } });
  const f = (key: keyof AppConfig["contact"], label: string, ph = "", max = 200) => <Field label={label}><input className="input" maxLength={max} placeholder={ph} value={String(k[key])} onChange={(e) => up({ [key]: e.target.value } as Partial<AppConfig["contact"]>)} /></Field>;
  const n = contactLinks(c).length;
  return (<>
    <p className="text-sm text-muted">Customers contact you through what you add here. Only filled-in fields appear on your site. Links must be https or a handle such as @yourname. {n === 0 && <b className="text-amber-400">Nothing added yet, so visitors have no way to reach you except the forms.</b>}</p>
    <Field label="Email"><input type="email" className="input" maxLength={200} value={c.contactEmail} onChange={(e) => set({ contactEmail: e.target.value })} /></Field>
    <Field label="Phone number"><input type="tel" inputMode="tel" className="input" maxLength={24} value={k.phone} onChange={(e) => up({ phone: e.target.value.replace(/[^\d+ ()-]/g, "") })} /></Field>
    <Field label="WhatsApp number with country code"><input type="tel" inputMode="tel" className="input" maxLength={19} placeholder="2348012345678" value={c.whatsapp} onChange={(e) => set({ whatsapp: e.target.value.replace(/[^\d+]/g, "") })} /></Field>
    {f("whatsappGreeting", "First WhatsApp message (optional)", "Hello, I found you on your website", 200)}
    {f("whatsappCatalogue", "WhatsApp Business catalogue link (optional)", "https://wa.me/c/2348012345678", 300)}
    {f("instagram", "Instagram", "@yourbusiness")}{f("facebook", "Facebook page", "yourpage or full link")}{f("tiktok", "TikTok", "@yourbusiness")}{f("x", "X (Twitter)", "@yourbusiness")}
    {f("linkedin", "LinkedIn", "company name or full link")}{f("telegram", "Telegram", "@yourbusiness")}{f("youtube", "YouTube", "@yourchannel")}
    {f("mapUrl", "Map link (Google Maps share link)", "https://maps.app.goo.gl/…", 500)}
    <Chips label="Floating contact button" value={k.float} options={["auto", "whatsapp", "call", "email", "none"] as const} labels={{ auto: "Automatic", whatsapp: "WhatsApp", call: "Call", email: "Email", none: "Off" }} onPick={(float) => up({ float: float === "call" ? "call" : float })} />
  </>);
}

export function ShareAndStats({ c, set, setImage }: P) {
  const s = c.seo; const a = c.analytics; const up = (p: Partial<AppConfig["seo"]>) => set({ seo: { ...s, ...p } });
  const ok = a.kind === "none" || !!analyticsSnippet(a);
  return (<>
    <Field label={`Page title (shown in Google and browser tabs, ${s.title.length}/70)`}><input className="input" maxLength={70} placeholder={c.businessName} value={s.title} onChange={(e) => up({ title: e.target.value })} /></Field>
    <Field label={`Search description (${s.description.length}/200)`}><textarea className="input min-h-20" maxLength={200} placeholder={c.tagline} value={s.description} onChange={(e) => up({ description: e.target.value })} /></Field>
    <Field label="Your website address once it is live (optional, needed for share pictures)"><input className="input" inputMode="url" placeholder="https://yourbusiness.netlify.app" maxLength={200} value={s.siteUrl} onChange={(e) => up({ siteUrl: e.target.value })} /></Field>
    <div><span className="mb-2 block text-sm text-muted">Picture shown when the link is shared on WhatsApp, Facebook and others</span>
      <Upload label={c.images.share ? "Replace share picture" : "Upload share picture"} has={!!c.images.share} onFile={async (f) => setImage("share", await uploadImage(f))} onClear={() => setImage("share", null)} />
      {c.images.share && <img src={c.images.share} alt="Share picture preview" className="mt-3 max-h-40 rounded-xl border border-line" />}</div>
    <div className="border-t border-line pt-4"><b className="text-sm">Your own visitor statistics (optional)</b>
      <p className="mb-3 mt-1 text-sm text-muted">Create a free account with the service, then paste its ID here. Statistics go to your account, not to Oxygen.</p>
      <Chips label="Service" value={a.kind} options={["none", "umami", "ga4"] as const} labels={{ none: "None", umami: "Umami", ga4: "Google Analytics 4" }} onPick={(kind) => set({ analytics: { kind, id: kind === a.kind ? a.id : "" } })} />
      {a.kind !== "none" && <div className="mt-3"><Field label={a.kind === "umami" ? "Umami Website ID" : "Measurement ID (starts with G-)"}><input className="input" maxLength={60} value={a.id} onChange={(e) => set({ analytics: { ...a, id: e.target.value.trim() } })} /></Field>
        {!ok && a.id && <p role="alert" className="mt-2 text-sm text-amber-400">That does not look like a valid ID, so it will not be added to your site.</p>}</div>}</div>
  </>);
}

export function PricePanel({ c, set }: P) {
  return (<>
    <div><span className="mb-2 block text-sm text-muted">Currency</span><div className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={!c.currency} className={`chip ${!c.currency ? "chip-on" : ""}`} onClick={() => set({ currency: "" })}>None</button>
      {currencies.map((x) => <button type="button" key={x} aria-pressed={c.currency === x} className={`chip ${c.currency === x ? "chip-on" : ""}`} onClick={() => set({ currency: x })}>{x}</button>)}</div></div>
    <Field label="Or type your own symbol"><input className="input" maxLength={6} value={c.currency} onChange={(e) => set({ currency: e.target.value })} /></Field>
    <p className="text-sm text-muted">A price typed as a plain number, such as 15000, is shown as {c.currency || "₦"}15,000. Prices with words, such as “From 5,000” or “Free”, are shown exactly as typed.</p>
  </>);
}

const A = ({ href, children }: { href: string; children: React.ReactNode }) => <a className="text-accent underline" href={href} target="_blank" rel="noopener noreferrer">{children} ↗</a>;

export function PaymentsPanel({ c, set }: P) {
  const p = c.payments; const up = (x: Partial<AppConfig["payments"]>) => set({ payments: { ...p, ...x } });
  const sk = /^sk_/.test(p.paystack.trim()); const pkOk = !p.paystack.trim() || paystackKey(c) !== "" ; const ppOk = !p.paypal.trim() || paypalId(c) !== "";
  const hasOrders = c.modules.includes("orders");
  return (<>
    <p className="text-sm text-muted">Customers pay <b>you</b> directly. Money goes into your own PayPal or Paystack account, and Oxygen never sees it. Use <b>test keys</b> first and try a payment before you share your website.</p>
    {!hasOrders && <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">Payment buttons appear on the <b>Orders</b> page. Turn on the Orders module in “Modules” above.</p>}
    <div className="rounded-xl border border-line p-3 text-sm"><b>Honest limits:</b> payments are confirmed by PayPal or Paystack, but this website has no server to double-check them. Always confirm in your own PayPal or Paystack dashboard before you deliver. Every paid order is also sent to you through the website form (on Netlify) with its payment reference.</div>

    <div className="space-y-3 rounded-xl border border-line p-3"><b>Paystack</b> <span className="text-xs text-muted">Nigeria, Ghana, South Africa, Kenya</span>
      <Field label="Paystack PUBLIC key (starts with pk_test_ or pk_live_)"><input className="input" autoComplete="off" spellCheck={false} maxLength={120} placeholder="pk_test_…" value={p.paystack} onChange={(e) => up({ paystack: e.target.value.trim() })} /></Field>
      {sk && <p role="alert" className="text-sm text-red-400"><b>Stop:</b> that is a SECRET key (starts with sk_). Never put it in a website or send it to anyone. Use the public key (pk_) instead, and consider regenerating the secret key in your Paystack dashboard.</p>}
      {!sk && !pkOk && <p role="alert" className="text-sm text-amber-400">That does not look like a Paystack public key, so the button will not appear.</p>}
      <Chips label="Charge in" value={p.paystackCurrency} options={["NGN", "GHS", "ZAR", "KES", "USD"] as const} onPick={(paystackCurrency) => up({ paystackCurrency })} />
      <p className="text-xs text-muted">Your account must be able to charge in the currency you choose, and the prices on your site must be in that currency. Find the key in Paystack: <A href="https://dashboard.paystack.com/#/settings/developers">Settings → API Keys &amp; Webhooks</A>.</p></div>

    <div className="space-y-3 rounded-xl border border-line p-3"><b>PayPal</b>
      <Field label="PayPal Client ID (a long code, not your password)"><input className="input" autoComplete="off" spellCheck={false} maxLength={140} value={p.paypal} onChange={(e) => up({ paypal: e.target.value.trim() })} /></Field>
      {!ppOk && <p role="alert" className="text-sm text-amber-400">That does not look like a PayPal Client ID, so the button will not appear.</p>}
      <Chips label="PayPal charges in" value={p.paypalCurrency} options={["USD", "EUR", "GBP", "CAD", "AUD"] as const} onPick={(paypalCurrency) => up({ paypalCurrency })} />
      <Field label={`Exchange rate: how many ${c.currency || "of your currency units"} equal 1 ${p.paypalCurrency}? Use 1 if your prices are already in ${p.paypalCurrency}.`}><input className="input" inputMode="decimal" value={String(p.paypalRate)} onChange={(e) => { const n = parseFloat(e.target.value); up({ paypalRate: Number.isFinite(n) && n > 0 ? n : 1 }); }} /></Field>
      <p className="text-xs text-muted">PayPal cannot charge in naira, so prices are converted with your rate. Update the rate yourself when it changes. Get the Client ID in <A href="https://developer.paypal.com/dashboard/applications">PayPal Developer → Apps &amp; Credentials</A> (use Sandbox to test, then Live).</p></div>
  </>);
}

export function StorePanel({ c, set }: P) {
  const isPro = useAccount().plan.pro; const st = c.store; const up = (x: Partial<AppConfig["store"]>) => set({ store: { ...st, ...x } });
  const tog = (label: string, on: boolean, f: (v: boolean) => void) => <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5" disabled={!isPro} checked={on} onChange={(e) => f(e.target.checked)} />{label}</label>;
  return (<>
    {!isPro && <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">These store extras are part of <b>Pro</b>. Sign in to a Pro account to turn them on. They are removed from downloads made on a free account.</p>}
    {tog("Show a “Share this store” button on the website", st.shareLink, (shareLink) => up({ shareLink }))}
    {tog("Let customers choose pay on delivery", st.payOnDelivery, (payOnDelivery) => up({ payOnDelivery }))}
    <div className="space-y-3 rounded-xl border border-line p-3"><b>Delivery partner</b>
      <Field label="Name of your delivery partner or rider"><input className="input" disabled={!isPro} maxLength={80} value={st.deliveryName} onChange={(e) => up({ deliveryName: e.target.value })} /></Field>
      <Field label="Their phone number"><input className="input" disabled={!isPro} inputMode="tel" maxLength={24} value={st.deliveryPhone} onChange={(e) => up({ deliveryPhone: e.target.value.replace(/[^0-9+ ()-]/g, "") })} /></Field>
      <Field label="Delivery note (areas, fee, time)"><input className="input" disabled={!isPro} maxLength={200} value={st.deliveryNote} onChange={(e) => up({ deliveryNote: e.target.value })} /></Field></div>
    <div className="space-y-3 rounded-xl border border-line p-3"><b>Bank accounts for transfers</b>
      {st.banks.map((b) => <div key={b.id} className="grid gap-2 sm:grid-cols-3">
        <input className="input" aria-label="Bank" placeholder="Bank" disabled={!isPro} maxLength={60} value={b.bank} onChange={(e) => up({ banks: st.banks.map((x) => x.id === b.id ? { ...x, bank: e.target.value } : x) })} />
        <input className="input" aria-label="Account name" placeholder="Account name" disabled={!isPro} maxLength={80} value={b.accountName} onChange={(e) => up({ banks: st.banks.map((x) => x.id === b.id ? { ...x, accountName: e.target.value } : x) })} />
        <div className="flex gap-2"><input className="input" aria-label="Account number" placeholder="Account number" inputMode="numeric" disabled={!isPro} maxLength={30} value={b.accountNumber} onChange={(e) => up({ banks: st.banks.map((x) => x.id === b.id ? { ...x, accountNumber: e.target.value.replace(/[^0-9 -]/g, "") } : x) })} /><button type="button" className="btn-2" aria-label="Remove bank" onClick={() => up({ banks: st.banks.filter((x) => x.id !== b.id) })}>✕</button></div></div>)}
      {st.banks.length < 4 && <button type="button" className="btn-2 w-full" disabled={!isPro} onClick={() => up({ banks: [...st.banks, { id: newId(), bank: "", accountName: "", accountNumber: "" }] })}>＋ Add a bank account</button>}
      <p className="text-xs text-muted">Customers will see these details with a note: “Pay at your own risk. Confirm the account details with the seller before you send money.”</p></div>
  </>);
}

export function PortfolioPanel({ c, set }: P) {
  const [upBusy, setUpBusy] = useState(false); const [upMsg, setUpMsg] = useState("");
  const isPro = useAccount().plan.pro; const pf = c.portfolio; const up = (x: Partial<AppConfig["portfolio"]>) => set({ portfolio: { ...pf, ...x } });
  return (<>
    {!isPro && <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">The portfolio page is part of <b>Pro</b>. It is removed from downloads made on a free account.</p>}
    {!c.modules.includes("portfolio") && <p className="text-sm text-muted">Turn on “Skills and videos” in Modules to show this page.</p>}
    <Field label="Your rate (for example $25 per hour)"><input className="input" disabled={!isPro} maxLength={40} value={pf.rate} onChange={(e) => up({ rate: e.target.value })} /></Field>
    <Field label="Rate note (minimum hours, what is included)"><input className="input" disabled={!isPro} maxLength={160} value={pf.rateNote} onChange={(e) => up({ rateNote: e.target.value })} /></Field>
    <div className="space-y-2"><b className="text-sm">Skills</b>{pf.skills.map((k) => <div key={k.id} className="flex gap-2"><input className="input" aria-label="Skill" placeholder="Skill" disabled={!isPro} maxLength={50} value={k.name} onChange={(e) => up({ skills: pf.skills.map((x) => x.id === k.id ? { ...x, name: e.target.value } : x) })} /><input className="input" aria-label="Level" placeholder="Level" disabled={!isPro} maxLength={30} value={k.level} onChange={(e) => up({ skills: pf.skills.map((x) => x.id === k.id ? { ...x, level: e.target.value } : x) })} /><button type="button" className="btn-2" aria-label="Remove skill" onClick={() => up({ skills: pf.skills.filter((x) => x.id !== k.id) })}>✕</button></div>)}
      {pf.skills.length < 30 && <button type="button" className="btn-2 w-full" disabled={!isPro} onClick={() => up({ skills: [...pf.skills, { id: newId(), name: "", level: "" }] })}>＋ Add a skill</button>}</div>
    <div className="space-y-2"><b className="text-sm">Videos (YouTube or Vimeo links)</b>{pf.videos.map((v) => <div key={v.id} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]"><input className="input" aria-label="Video title" placeholder="Title" disabled={!isPro} maxLength={80} value={v.title} onChange={(e) => up({ videos: pf.videos.map((x) => x.id === v.id ? { ...x, title: e.target.value } : x) })} /><input className="input" aria-label="Video link" placeholder="https://youtu.be/…" disabled={!isPro} maxLength={300} value={v.url} onChange={(e) => up({ videos: pf.videos.map((x) => x.id === v.id ? { ...x, url: e.target.value.trim() } : x) })} /><button type="button" className="btn-2" aria-label="Remove video" onClick={() => { if (isUploadedVideo(v.url)) void removeVideoFile(v.url); up({ videos: pf.videos.filter((x) => x.id !== v.id) }); }}>✕</button></div>)}
      {pf.videos.length < 12 && <button type="button" className="btn-2 w-full" disabled={!isPro} onClick={() => up({ videos: [...pf.videos, { id: newId(), title: "", url: "" }] })}>＋ Add a video link</button>}
      {(() => { const used = pf.videos.filter((v) => isUploadedVideo(v.url)).length; return <div className="space-y-1"><label className={`btn-2 block w-full cursor-pointer text-center ${!isPro || used >= MAX_VIDEOS || upBusy ? "pointer-events-none opacity-50" : ""}`}>{upBusy ? "Uploading…" : `Upload a video file (${used} of ${MAX_VIDEOS})`}<input type="file" accept="video/mp4,video/webm" className="sr-only" disabled={!isPro || used >= MAX_VIDEOS || upBusy} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setUpBusy(true); setUpMsg("");
          try { const folder = pf.folder || newId(); const url = await uploadVideo(folder, f); up({ folder, videos: [...pf.videos, { id: newId(), title: f.name.replace(/\.[^.]+$/, "").slice(0, 80), url }] }); setUpMsg("Uploaded."); } catch (x) { setUpMsg((x as Error).message); } setUpBusy(false); }} /></label>
        <p className="text-xs text-muted">MP4 or WebM, up to {MAX_VIDEO_MB} MB each, {MAX_VIDEOS} per app. Uploaded videos stay in your account, so keep your Pro plan active to keep them playing. Longer videos work best as YouTube or Vimeo links.</p>{upMsg && <p role="status" className="text-sm">{upMsg}</p>}</div>; })()}</div>
  </>);
}

export function OrderSystemPanel({ c, set }: P) {
  const acc = useAccount(); const isPro = acc.plan.pro; const o = c.orders; const hasOrders = c.modules.includes("orders");
  return (<>
    {!isPro && <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">The order system is part of <b>Pro</b>. Sign in to a Pro account to turn it on. It is switched off in downloads made on a free account.</p>}
    <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 h-5 w-5" disabled={!isPro || !acc.session} checked={o.enabled} onChange={(e) => set({ orders: e.target.checked ? { enabled: true, ownerId: acc.session!.user.id, siteKey: o.siteKey || newId() } : { ...o, enabled: false } })} />
      <span>Save customer orders in my account. Customers get an order number and can check their order on your website.</span></label>
    {o.enabled && !hasOrders && <p className="text-sm text-amber-400">Turn on the Orders module in “Modules” so customers can order.</p>}
    <div className="rounded-xl border border-line p-3 text-sm text-muted"><b className="text-fg">How it works.</b> Orders from your <b>published</b> website appear on your <a className="text-accent underline" href="/app/orders/">Orders page</a>, where you set the status (Confirmed, Out for delivery, Delivered…) and add a note customers can see. The preview here does not place real orders. Orders stop being accepted if your Pro plan ends. WhatsApp and email buttons keep working either way.</div>
  </>);
}

export function TrackingPanel({ c, set }: P) {
  const ok = !c.trackingSheet.trim() || trackingUrl(c) !== "";
  return (<>
    <p className="text-sm text-muted">Order tracking needs somewhere to keep your orders. You can do it free with a Google Sheet that you update yourself, and your website reads it.</p>
    <ol className="list-decimal space-y-1 pl-5 text-sm text-muted"><li>Create a Google Sheet with three columns: <b>Tracking number</b>, <b>Status</b>, <b>Details</b> (for example: <i>OX123, Out for delivery, Arrives today</i>).</li><li>In Google Sheets choose <b>File → Share → Publish to web</b>, pick the sheet, choose <b>Comma-separated values (.csv)</b>, then <b>Publish</b>.</li><li>Copy the link it gives you and paste it below. Add the <b>Tracking</b> module in “Modules”.</li></ol>
    <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm"><b>Privacy:</b> a published sheet can be read by anyone who has the link. Put only tracking numbers, statuses and short notes in it, never customer names, phone numbers or addresses.</p>
    <Field label="Published Google Sheet link (ends with output=csv)"><input className="input" inputMode="url" maxLength={600} placeholder="https://docs.google.com/spreadsheets/d/e/…/pub?output=csv" value={c.trackingSheet} onChange={(e) => set({ trackingSheet: e.target.value.trim() })} /></Field>
    {!ok && <p role="alert" className="text-sm text-amber-400">This must be a Google Sheets link that ends with output=csv. Until it is, tracking stays switched off.</p>}
    {!c.modules.includes("tracking") && <button type="button" className="chip" onClick={() => set({ modules: [...c.modules, "tracking"] })}>＋ Add the Tracking module</button>}
  </>);
}


export function Model3DPanel({ c, set, setImage }: P) {
  const isPro = useAccount().plan.pro; const d = c.design; const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(""); const [tol, setTol] = useState(38); const [undo, setUndo] = useState<Record<string, string>>({}); const [clear, setClear] = useState<Record<string, boolean>>({});
  const orbit = d.layout === "orbit"; const list = c.items.slice(0, 5);
  const upItem = (id: string, p: Partial<AppConfig["items"][number]>) => set({ items: c.items.map((i) => (i.id === id ? { ...i, ...p } : i)) });
  const sig = list.map((i) => `${i.id}:${(c.images[`item-${i.id}`] ?? "").length}`).join("|");
  useEffect(() => { let dead = false; list.forEach((i) => { const src = c.images[`item-${i.id}`]; if (!src) { setClear((m) => ({ ...m, [i.id]: false })); return; } hasTransparency(src).then((v) => { if (!dead) setClear((m) => ({ ...m, [i.id]: v })); }).catch(() => {}); }); return () => { dead = true; }; }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  async function cut(id: string) {
    const src = c.images[`item-${id}`]; if (!src) { setMsg("Add a picture for this item first."); return; }
    if (clear[id]) { setMsg("This picture already has no background, so nothing was removed."); return; }
    setBusy(id); setMsg("");
    try { const out = await removeBackground(src, tol); setUndo((u) => ({ ...u, [id]: src })); setImage(`item-${id}`, out); upItem(id, { model: "cutout" }); setMsg("Background removed. If a part of the product disappeared, press Undo and lower the strength."); } catch (e) { setMsg((e as Error).message); }
    setBusy("");
  }
  return (<>
    {!isPro && <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">3D products are part of <b>Pro</b>.</p>}
    {!orbit && <p className="rounded-xl border border-line p-3 text-sm">3D products show on the <b>Orbit</b> layout. Pick “Orbit” under Look → Website layout.</p>}
    <div className="relative h-64 overflow-hidden rounded-xl border border-line" style={{ background: "radial-gradient(70% 60% at 50% 38%,#fff,#aab3c0)" }}>{list.length > 0 ? <Stage3D items={stageItems(c)} label="Preview" /> : <p className="p-4 text-sm text-muted">Add items to see them in 3D.</p>}</div>
    <p className="text-xs text-muted">Move your mouse over the preview or drag it with a finger to turn the products.</p>
    <Chips label="Background scene" value={d.scene} options={sceneIds} labels={sceneLabels} isPro={isPro} onPick={(scene) => set({ design: { ...d, scene } })} />
    <Upload label="Use my own background picture" has={!!c.images.scene} onFile={async (f) => { setImage("scene", await uploadImage(f)); }} onClear={() => setImage("scene", null)} />
    <Chips label="Menu button side" value={d.menuSide} options={menuSides} labels={{ left: "Left", right: "Right" }} onPick={(menuSide) => set({ design: { ...d, menuSide } })} />
    <Range label="Background removal strength (higher removes more)" value={tol} min={10} max={90} step={4} onChange={setTol} />
    {list.map((i) => { const slot = `item-${i.id}`; const has = !!c.images[slot]; return <div key={i.id} className="space-y-2 rounded-xl border border-line p-3"><b>{i.title || "Item"}</b>
      <Upload label={has ? "Change picture" : "Add picture"} has={has} onFile={async (f) => { const u = await uploadImage(f); setImage(slot, u); if (i.model === "auto") upItem(i.id, { model: "cutout" }); setUndo((x) => { const n = { ...x }; delete n[i.id]; return n; }); }} onClear={() => setImage(slot, null)} />
      {has && <p className="text-xs text-muted">{clear[i.id] ? "This picture already has no background. It is used as it is." : "This picture has a background. You can keep it, or remove it below."}</p>}
      <Chips label="Make it" value={i.model} options={modelKinds} labels={modelLabels} isPro={isPro} onPick={(model) => upItem(i.id, { model })} />
      <div className="flex flex-wrap items-center gap-3 text-sm"><label className="flex items-center gap-2">Colour<input type="color" aria-label="Colour" value={i.modelColor || "#c81e2d"} onChange={(e) => upItem(i.id, { modelColor: e.target.value })} /></label>
        <label className="flex items-center gap-2">Lid / trim<input type="color" aria-label="Trim colour" value={i.modelAccent || "#c9a227"} onChange={(e) => upItem(i.id, { modelAccent: e.target.value })} /></label>
        {(i.modelColor || i.modelAccent) && <button type="button" className="chip" onClick={() => upItem(i.id, { modelColor: "", modelAccent: "" })}>Reset colours</button>}</div>
      {has && <div className="flex flex-wrap gap-2"><button type="button" className="btn-2" disabled={!isPro || busy === i.id || clear[i.id]} onClick={() => cut(i.id)}>{busy === i.id ? "Working…" : "Remove background (optional)"}</button>
        {undo[i.id] && <button type="button" className="chip" onClick={() => { setImage(slot, undo[i.id]); setUndo((u) => { const n = { ...u }; delete n[i.id]; return n; }); }}>Undo</button>}</div>}</div>; })}
    {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
    <p className="text-xs text-muted">Jars, bottles, boxes and sneakers are built in. Any picture can be made 3D just by choosing “My picture, made 3D”. Pictures that already have no background are used as they are. Only remove the background when your photo has one. It works best for flat-faced products.</p>
  </>);
}

export function LegalPanel({ c, set }: P) {
  const lg = c.legal; const [err, setErr] = useState("");
  async function pickPdf(k: "terms" | "privacy" | "refund", f: File | undefined) {
    setErr(""); if (!f) return;
    if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) { setErr("Choose a PDF file."); return; }
    if (f.size > 1_300_000) { setErr("That PDF is larger than 1.3 MB. Compress it or remove pictures from it, then try again."); return; }
    const url: string = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error("read")); r.readAsDataURL(f); }).catch(() => "");
    if (!/^data:application\/pdf;base64,/.test(url)) { setErr("That file could not be read as a PDF."); return; }
    set({ legal: { ...lg, [`${k}Pdf`]: url } });
  }
  const docs = [["terms", "Terms", null], ["privacy", "Privacy policy", () => starterPrivacy(c.businessName, c.contactEmail)], ["refund", "Refund policy", () => starterRefund(c.businessName)]] as const;
  return (<>
    <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-line p-3 text-sm"><input type="checkbox" className="mt-0.5 size-5 accent-[var(--accent)]" checked={lg.copyright} onChange={(e) => set({ legal: { ...lg, copyright: e.target.checked } })} /><span><b>Show the copyright line in the footer</b><br /><span className="text-muted">For example: © {new Date().getFullYear()} {c.businessName}. All rights reserved. Switch it off if you do not want it.</span></span></label>
    <p className="rounded-xl border border-line p-3 text-sm text-muted">Add your own Terms, Privacy and Refund policy by uploading a PDF, typing the text, or both. They are free for everyone. Each one you add appears in the menu and footer of your site. The business is responsible for what these say.</p>
    {docs.map(([k, title, mk]) => { const pdf = lg[`${k}Pdf` as "termsPdf"]; return <div key={k} className="space-y-2"><span className="block text-sm font-medium">{title}</span>
      <div className="flex flex-wrap items-center gap-2"><label className="chip cursor-pointer">{pdf ? "Replace PDF" : "Upload PDF"}<input type="file" accept="application/pdf" className="sr-only" onChange={(e) => { void pickPdf(k, e.target.files?.[0]); e.target.value = ""; }} /></label>
        {pdf && <><span className="text-xs text-muted">PDF added ({Math.round(pdf.length * 0.75 / 1024)} KB)</span><button type="button" className="chip" onClick={() => set({ legal: { ...lg, [`${k}Pdf`]: "" } })}>Remove PDF</button></>}</div>
      <textarea className="input min-h-28" maxLength={5000} value={lg[k]} onChange={(e) => set({ legal: { ...lg, [k]: e.target.value } })} placeholder="Or type it here. Empty with no PDF means the page is not shown." />
      {mk && <button type="button" className="chip" onClick={() => set({ legal: { ...lg, [k]: mk() } })}>Write starter text</button>}</div>; })}
    {err && <p className="text-sm text-red-500" role="alert">{err}</p>}
    <p className="text-xs text-muted">PDFs up to 1.3 MB. Starter text is a general template, not legal advice. About and FAQs also appear in the menu: About uses your story text, and FAQs uses your Questions and answers.</p>
  </>);
}
