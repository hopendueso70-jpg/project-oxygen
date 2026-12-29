// Free stock photo search for Oxygen's picture picker, powered by Pexels. Deployed as the edge function "stock-photos" (verify_jwt off).
// The Pexels key lives only in the function secret PEXELS_API_KEY and is never sent to the browser.
// POST { action: "search", q, page } -> { photos: [{ id, thumb, src, by, byUrl, url }], more }
// POST { action: "image", url }      -> the picture bytes (only from images.pexels.com), so the browser can store a copy.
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
    if (u.protocol !== "https:" || u.hostname !== "images.pexels.com") return json({ error: "Only Pexels pictures are allowed." }, 400);
    const r = await fetch(u.toString()); if (!r.ok) return json({ error: "Could not get that picture." }, 502);
    const type = r.headers.get("content-type") ?? ""; if (!/^image\/(jpeg|png|webp)/.test(type)) return json({ error: "Not a picture." }, 502);
    const bytes = new Uint8Array(await r.arrayBuffer()); if (bytes.length > 6_000_000) return json({ error: "Picture too large." }, 502);
    return new Response(bytes, { headers: { ...CORS, "Content-Type": type, "Cache-Control": "public, max-age=86400" } });
  }
  const key = Deno.env.get("PEXELS_API_KEY");
  if (!key) return json({ error: "Photo search is not set up yet.", setup: true }, 503);
  const q = String(body.q ?? "").trim().slice(0, 80); if (q.length < 2) return json({ photos: [] });
  const page = Math.min(20, Math.max(1, Math.floor(Number(body.page) || 1)));
  const r = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=18&page=${page}`, { headers: { Authorization: key } });
  if (r.status === 429) return json({ error: "Photo search is busy. Try again in a little while." }, 429);
  if (!r.ok) return json({ error: "Photo search is not available right now." }, 502);
  const d = await r.json() as { photos?: { id: number; url: string; photographer: string; photographer_url: string; src: { medium: string; large: string } }[]; next_page?: string };
  return json({ photos: (d.photos ?? []).map((p) => ({ id: p.id, thumb: p.src.medium, src: p.src.large, by: p.photographer, byUrl: p.photographer_url, url: p.url })), more: !!d.next_page });
});
