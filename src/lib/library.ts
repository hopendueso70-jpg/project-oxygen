import { store } from "./store";

export type LibPic = { id: string; src: string };
const KEY = "library", MAX_PICS = 60, MAX_CHARS = 14_000_000;
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i += Math.max(1, s.length >> 9)) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return `${s.length.toString(36)}${(h >>> 0).toString(36)}`; };
function open(): Promise<IDBDatabase | null> {
  return new Promise((res) => { try { const r = indexedDB.open("oxygen", 1); r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv"); }; r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch { res(null); } });
}
async function read(): Promise<LibPic[]> {
  const d = await open(); if (!d) return [];
  return new Promise((res) => { try { const q = d.transaction("kv").objectStore("kv").get(KEY); q.onsuccess = () => res(Array.isArray(q.result) ? (q.result as LibPic[]) : []); q.onerror = () => res([]); } catch { res([]); } });
}
async function write(v: LibPic[]) {
  const d = await open(); if (!d) return;
  await new Promise<void>((res) => { try { const t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(v, KEY); t.oncomplete = () => res(); t.onerror = () => res(); } catch { res(); } });
}
/** Keeps a copy of every picture you add, so you can reuse it in any of your applications on this device. */
export async function libraryAdd(src: string) {
  if (!src.startsWith("data:image/")) return;
  const id = hash(src); const cur = await read(); if (cur.some((p) => p.id === id)) return;
  let next = [{ id, src }, ...cur].slice(0, MAX_PICS); while (next.length > 1 && next.reduce((n, p) => n + p.src.length, 0) > MAX_CHARS) next = next.slice(0, -1);
  await write(next);
}
/** The saved library plus every picture already used in your applications. */
export async function libraryList(): Promise<LibPic[]> {
  const out = new Map<string, LibPic>(); for (const p of await read()) out.set(p.id, p);
  try { for (const a of await store.apps()) for (const [k, src] of Object.entries(a.config.images)) { if (k === "scene" || !src.startsWith("data:image/")) continue; const id = hash(src); if (!out.has(id)) out.set(id, { id, src }); } } catch {}
  return [...out.values()].slice(0, MAX_PICS);
}
