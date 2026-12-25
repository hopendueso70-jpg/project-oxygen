/** Plain fetch calls to the two public order functions. No library, so published websites stay small. The address and key are public by design; the database decides what they allow. */
export const ORDERS_URL = "https://toojsiwhayzmiqhdvnyl.supabase.co";
export const ORDERS_KEY = "sb_publishable_Yk4c5FWTqB3wlPvhvp_mSw_S_mAqqBB";

async function rpc<T>(fn: string, body: unknown): Promise<T> {
  const res = await fetch(`${ORDERS_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { "Content-Type": "application/json", apikey: ORDERS_KEY, Authorization: `Bearer ${ORDERS_KEY}` }, body: JSON.stringify(body) });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (t.includes("busy")) throw new Error("Too many requests right now. Please wait a few minutes and try again.");
    if (t.includes("orders_unavailable")) throw new Error("Online orders are not available right now. Please use WhatsApp or email to reach the business.");
    if (t.includes("invalid_input")) throw new Error("Please check your name and phone or email, then try again.");
    throw new Error("Your order could not be sent. Please try again, or contact the business directly.");
  }
  return res.json() as Promise<T>;
}
export const fmtOrderNo = (n: string) => `${n.slice(0, 4)}-${n.slice(4)}`;
export async function placeOrder(o: { owner: string; site: string; name: string; contact: string; message: string; items: { title: string; qty: number; price: string }[]; total: string; pay: string }): Promise<string> {
  return rpc<string>("place_order", { p_owner: o.owner, p_site: o.site, p_name: o.name, p_contact: o.contact, p_message: o.message, p_items: o.items.slice(0, 60), p_total: o.total.slice(0, 40), p_pay: o.pay.slice(0, 60) });
}
export type Lookup = { result: "found" | "not_found" | "busy"; status: string | null; note: string | null; updated_at: string | null };
export async function trackOrder(no: string, contact: string): Promise<Lookup> {
  const rows = await rpc<Lookup[]>("track_order", { p_order_no: no, p_contact: contact }); return rows[0] ?? { result: "not_found", status: null, note: null, updated_at: null };
}
export const statusLabel: Record<string, string> = { new: "Received", confirmed: "Confirmed", preparing: "Being prepared", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
