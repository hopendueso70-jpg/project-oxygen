"use client";
import { useRef, useState } from "react";
import { importStock, searchStock, StockError, type StockPhoto } from "@/lib/stock";

const IDEAS = ["workspace", "fashion", "food", "architecture", "nature", "people working", "product", "city"];

/** Search box and photo grid for free stock photos. Calls onPick with a saved copy of the chosen photo. */
export function StockPicker({ onPick, start = "" }: { onPick: (src: string) => void; start?: string }) {
  const [q, setQ] = useState(start); const [photos, setPhotos] = useState<StockPhoto[] | null>(null); const [page, setPage] = useState(1); const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false); const [taking, setTaking] = useState(0); const [err, setErr] = useState(""); const last = useRef("");
  async function run(text: string, pg: number) {
    const s = text.trim(); if (s.length < 2) return; setBusy(true); setErr(""); last.current = s;
    try { const r = await searchStock(s, pg); setPhotos(pg === 1 ? r.photos : [...(photos ?? []), ...r.photos]); setPage(pg); setMore(r.more); }
    catch (e) { setErr((e as Error).message); if (pg === 1) setPhotos([]); }
    setBusy(false);
  }
  async function take(p: StockPhoto) {
    setTaking(p.id); setErr("");
    try { onPick(await importStock(p)); } catch (e) { setErr(e instanceof StockError || e instanceof Error ? e.message : "Could not use that photo."); }
    setTaking(0);
  }
  return <div className="space-y-3 rounded-xl border border-line p-3">
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void run(q, 1); }}>
      <input className="input min-w-0 flex-1" value={q} maxLength={80} placeholder="Search free photos, for example coffee shop" aria-label="Search free photos" onChange={(e) => setQ(e.target.value)} />
      <button className="btn" disabled={busy || q.trim().length < 2}>{busy && page === 1 ? "Searching…" : "Search"}</button>
    </form>
    {!photos && <div className="flex flex-wrap gap-2">{IDEAS.map((i) => <button type="button" key={i} className="chip" onClick={() => { setQ(i); void run(i, 1); }}>{i}</button>)}</div>}
    {err && <p className="text-sm text-red-500" role="alert">{err}</p>}
    {photos && photos.length === 0 && !err && <p className="text-sm text-muted">No photos found. Try a different word.</p>}
    {photos && photos.length > 0 && <div className="grid max-h-72 grid-cols-3 gap-2 overflow-auto">{photos.map((p) => <button type="button" key={p.id} disabled={taking !== 0} title={`Photo by ${p.by}`} aria-label={`Use photo by ${p.by}`} className="relative aspect-square overflow-hidden rounded-xl border border-line" onClick={() => void take(p)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.thumb} alt="" loading="lazy" className="size-full object-cover" />{taking === p.id && <span className="absolute inset-0 grid place-items-center bg-black/50 text-xs text-white">Adding…</span>}</button>)}</div>}
    {more && <button type="button" className="chip" disabled={busy} onClick={() => void run(last.current, page + 1)}>{busy ? "Loading…" : "More photos"}</button>}
    <p className="text-xs text-muted">Free to use. Photos from free libraries such as <a className="underline" href="https://pixabay.com" target="_blank" rel="noopener noreferrer">Pixabay</a> and <a className="underline" href="https://openverse.org" target="_blank" rel="noopener noreferrer">Openverse</a>. Tap a photo to see who made it in its tooltip. A copy is saved in your app.</p>
  </div>;
}
