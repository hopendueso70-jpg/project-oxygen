import { useEffect, useRef, useState } from "react";
import type { AppConfig } from "@/lib/engine/config";
import { paypalId, paystackKey } from "@/lib/engine/links";

const loaded: Record<string, Promise<void>> = {};
function loadScript(src: string): Promise<void> {
  loaded[src] ??= new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.async = true; s.onload = () => res(); s.onerror = () => { delete loaded[src]; rej(new Error("The payment service could not be reached. Check your internet connection and try again.")); }; document.head.appendChild(s); });
  return loaded[src];
}
type W = { PaystackPop?: { setup(o: Record<string, unknown>): { openIframe(): void } }; paypal?: { Buttons(o: Record<string, unknown>): { render(el: HTMLElement): Promise<void>; close?: () => void } } };
const ref = () => "OX" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

/** Pay buttons for the basket. Payment goes straight from the customer to the owner's own PayPal or Paystack account. The owner confirms it in their own dashboard. */
export function PayBox({ c, total, summary, onPaid }: { c: AppConfig; total: number; summary: string; onPaid: (p: { via: string; reference: string; amount: string; email: string; name: string }) => void }) {
  const pk = paystackKey(c); const pp = paypalId(c); const sym = c.currency || "";
  const [email, setEmail] = useState(""); const [name, setName] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [ppOpen, setPpOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null); const latest = useRef({ name, email, summary, onPaid }); latest.current = { name, email, summary, onPaid };
  const rate = c.payments.paypalRate || 1; const ppAmount = (total / rate).toFixed(2);
  useEffect(() => {
    if (!ppOpen || !pp || !box.current) return; let dead = false; const el = box.current; el.innerHTML = "";
    loadScript(`https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(pp)}&currency=${c.payments.paypalCurrency}`).then(() => {
      const P = (window as unknown as W).paypal; if (dead || !P) return;
      P.Buttons({
        createOrder: (_d: unknown, a: { order: { create(o: unknown): Promise<string> } }) => a.order.create({ purchase_units: [{ description: `Order from ${c.businessName}`.slice(0, 120), amount: { currency_code: c.payments.paypalCurrency, value: ppAmount } }] }),
        onApprove: (_d: unknown, a: { order: { capture(): Promise<{ id?: string }> } }) => a.order.capture().then((o) => latest.current.onPaid({ via: "PayPal", reference: o?.id ?? "", amount: `${c.payments.paypalCurrency} ${ppAmount}`, email: latest.current.email.trim(), name: latest.current.name.trim() })),
        onError: () => setErr("PayPal could not complete the payment. You have not been charged. Please try again."),
      }).render(el).catch(() => {});
    }).catch((e: Error) => setErr(e.message));
    return () => { dead = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ppOpen, ppAmount]);
  if (!pk && !pp) return null;
  if (!(total > 0)) return <p className="sx-msg">Online payment is available once every item in your basket has a price.</p>;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function payStack() {
    setErr(""); if (!emailOk) { setErr("Enter your email address first. Paystack sends your receipt there."); return; }
    setBusy(true);
    try {
      await loadScript("https://js.paystack.co/v1/inline.js"); const P = (window as unknown as W).PaystackPop; if (!P) throw new Error("Paystack did not load.");
      const r = ref();
      P.setup({ key: pk, email: email.trim(), amount: Math.round(total * 100), currency: c.payments.paystackCurrency, ref: r,
        metadata: { custom_fields: [{ display_name: "Order", variable_name: "order", value: summary.slice(0, 200) }] },
        callback: (x: { reference?: string }) => latest.current.onPaid({ via: "Paystack", reference: x?.reference || r, amount: `${c.payments.paystackCurrency} ${total.toLocaleString()}`, email: latest.current.email.trim(), name: latest.current.name.trim() }),
        onClose: () => setBusy(false) }).openIframe();
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
    return (
      <div className="sx-pay">
        <h3>Pay online</h3>
        <p className="sx-sub" style={{ marginBottom: 10 }}>Total: <b>{sym}{total.toLocaleString()}</b>. You pay the business directly. They confirm your order after the payment arrives.</p>
        <div className="sx-form" style={{ marginBottom: 10 }}>
          <label>Your name<input className="sx-in" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" /></label>
          <label>Your email (for your receipt)<input className="sx-in" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} autoComplete="email" /></label>
        </div>
        <div className="sx-row" style={{ marginTop: 0 }}>
          {pk && <button type="button" className="sx-btn" disabled={busy} onClick={payStack}>{busy ? "Opening…" : `Pay ${sym}${total.toLocaleString()} with Paystack`}</button>}
          {pp && !ppOpen && <button type="button" className="sx-btn ghost" onClick={() => { setErr(""); if (!emailOk) { setErr("Enter your email address first."); return; } setPpOpen(true); }}>Pay with PayPal</button>}
        </div>
        {pp && ppOpen && <><p className="sx-sub" style={{ margin: "10px 0 6px" }}>PayPal charges in {c.payments.paypalCurrency}: <b>{ppAmount} {c.payments.paypalCurrency}</b>{rate !== 1 ? ` (rate used: ${rate.toLocaleString()} ${sym || "units"} = 1 ${c.payments.paypalCurrency})` : ""}.</p><div ref={box} style={{ maxWidth: 360 }} /></>}
        {err && <p className="sx-msg" role="alert" style={{ marginTop: 10 }}>{err}</p>}
      </div>
    );
}
