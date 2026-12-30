// Free stock photo search for Oxygen's picture picker, powered by Pixabay (preferred) or Pexels, whichever key is set. Deployed as the edge function "stock-photos" (verify_jwt off).
// The key lives only in the function secret PIXABAY_API_KEY or PEXELS_API_KEY and is never sent to the browser.
// POST { action: "search", q, page } -> { photos: [{ id, thumb, src, by, byUrl, url }], more }
// POST { action: "image", url }      -> the picture bytes (only from images.pexels.com, pixabay.com or cdn.pixabay.com), so the browser can store a copy.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const hits = new Map<string, number[]>();
function limited(ip: string) { const now = Date.now(); const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000); list.push(now); hits.set(ip, list); if (hits.size > 5000) hits.clear(); return list.length > 40; }

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return json({ error: "Too many searches. Wait a minute and try again." }, 429);
  let body: { action?: string; q?: string; page?: number; url?: string };
  try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
  if (body.action === "image") {
    let u: URL; try { u = new URL(String(body.url ?? "")); } catch { return json({ error: "Bad picture address." }, 400); }
    if (u.protocol !== "https:" || !["images.pexels.com", "pixabay.com", "cdn.pixabay.com", "api.openverse.org"].includes(u.hostname)) return json({ error: "Only stock pictures are allowed." }, 400);
    const r = await fetch(u.toString()); if (!r.ok) return json({ error: "Could not get that picture." }, 502);
    const type = r.headers.get("content-type") ?? ""; if (!/^image\/(jpeg|png|webp)/.test(type)) return json({ error: "Not a picture." }, 502);
    const bytes = new Uint8Array(await r.arrayBuffer()); if (bytes.length > 6_000_000) return json({ error: "Picture too large." }, 502);
    return new Response(bytes, { headers: { ...CORS, "Content-Type": type, "Cache-Control": "public, max-age=86400" } });
  }
  const pix = Deno.env.get("PIXABAY_API_KEY"); const key = Deno.env.get("PEXELS_API_KEY");
  const q = String(body.q ?? "").trim().slice(0, 100); if (q.length < 2) return json({ photos: [] });
  const page = Math.min(20, Math.max(1, Math.floor(Number(body.page) || 1)));
  if (!pix && !key) {
    // No key set: fall back to Openverse (free, no key). Pictures carry their own licence, so only commercial-use ones are shown.
    const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=18&page=${page}&license_type=commercial&mature=false&aspect_ratio=wide`, { headers: { "User-Agent": "OxygenApp/1.0" } });
    if (r.status === 429) return json({ error: "Photo search is busy. Try again in a little while." }, 429);
    if (!r.ok) return json({ error: "Photo search is not available right now." }, 502);
    const d = await r.json() as { page_count?: number; results?: { id: string; creator?: string; creator_url?: string; foreign_landing_url?: string }[] };
    return json({ source: "Openverse", sourceUrl: "https://openverse.org", photos: (d.results ?? []).map((p) => ({ id: parseInt(p.id.replace(/-/g, "").slice(0, 8), 16), thumb: `https://api.openverse.org/v1/images/${p.id}/thumb/`, src: `https://api.openverse.org/v1/images/${p.id}/thumb/`, by: p.creator || "Unknown", byUrl: p.creator_url || p.foreign_landing_url || "https://openverse.org", url: p.foreign_landing_url || "https://openverse.org" })), more: page < (d.page_count ?? 0) });
  }
  if (pix) {
    const r = await fetch(`https://pixabay.com/api/?key=${encodeURIComponent(pix)}&q=${encodeURIComponent(q)}&image_type=photo&safesearch=true&per_page=18&page=${page}`);
    if (r.status === 429) return json({ error: "Photo search is busy. Try again in a little while." }, 429);
    if (!r.ok) return json({ error: "Photo search is not available right now." }, 502);
    const d = await r.json() as { totalHits?: number; hits?: { id: number; pageURL: string; user: string; user_id: number; webformatURL: string; largeImageURL: string }[] };
    return json({ source: "Pixabay", sourceUrl: "https://pixabay.com", photos: (d.hits ?? []).map((p) => ({ id: p.id, thumb: p.webformatURL, src: p.largeImageURL, by: p.user, byUrl: `https://pixabay.com/users/${p.user}-${p.user_id}/`, url: p.pageURL })), more: page * 18 < (d.totalHits ?? 0) });
  }
  const r = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=18&page=${page}`, { headers: { Authorization: key! } });
  if (r.status === 429) return json({ error: "Photo search is busy. Try again in a little while." }, 429);
  if (!r.ok) return json({ error: "Photo search is not available right now." }, 502);
  const d = await r.json() as { photos?: { id: number; url: string; photographer: string; photographer_url: string; src: { medium: string; large: string } }[]; next_page?: string };
  return json({ source: "Pexels", sourceUrl: "https://www.pexels.com", photos: (d.photos ?? []).map((p) => ({ id: p.id, thumb: p.src.medium, src: p.src.large, by: p.photographer, byUrl: p.photographer_url, url: p.url })), more: !!d.next_page });
});
