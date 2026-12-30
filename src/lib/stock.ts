import { SUPABASE_KEY, SUPABASE_URL } from "./cloud";
import { uploadImage } from "./images";
import { libraryAdd } from "./library";

export type StockPhoto = { id: number; thumb: string; src: string; by: string; byUrl: string; url: string };
const H = { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };
const ENDPOINT = `${SUPABASE_URL}/functions/v1/stock-photos`;
export class StockError extends Error { constructor(m: string, readonly setup = false) { super(m); } }

/** Free stock photos (Pixabay or Pexels), through Oxygen's own search service (the key never reaches the browser). */
export async function searchStock(q: string, page = 1): Promise<{ photos: StockPhoto[]; more: boolean }> {
  let r: Response;
  try { r = await fetch(ENDPOINT, { method: "POST", headers: H, body: JSON.stringify({ action: "search", q, page }) }); }
  catch { throw new StockError("Could not reach photo search. Check your internet and try again."); }
  const d = await r.json().catch(() => ({})) as { photos?: StockPhoto[]; more?: boolean; error?: string; setup?: boolean };
  if (!r.ok) throw new StockError(d.setup ? "Free photo search is being set up. Please try again soon." : d.error || "Photo search is not available right now.", !!d.setup);
  return { photos: d.photos ?? [], more: !!d.more };
}

/** Downloads the chosen photo, shrinks it to fit the app's picture size and keeps it in "My pictures". */
export async function importStock(p: StockPhoto): Promise<string> {
  let r: Response;
  try { r = await fetch(ENDPOINT, { method: "POST", headers: H, body: JSON.stringify({ action: "image", url: p.src }) }); }
  catch { throw new StockError("Could not download that photo. Try again."); }
  if (!r.ok) throw new StockError("Could not download that photo. Try another one.");
  const blob = await r.blob(); const type = /png/.test(blob.type) ? "image/png" : /webp/.test(blob.type) ? "image/webp" : "image/jpeg";
  const src = await uploadImage(new File([blob], `stock-${p.id}.jpg`, { type }));
  await libraryAdd(src).catch(() => {});
  return src;
}
