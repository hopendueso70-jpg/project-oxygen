"use client";
import Link from "next/link";
import { Head } from "@/components/ui";
import { useAccount } from "@/lib/cloud";

const included = [
  "Summit and Orbit website types, with real 3D products and a photo-to-3D tool",
  "Drop-down menu header, scenes, Pro looks and motion effects",
  "Order system: save orders, give customers an order number, track status",
  "Store extras: delivery partner, pay on delivery, bank accounts, share link, dietary tags",
  "Phone app: installable website plus a Google Play launch kit",
  "Portfolio page with skills and videos",
  "Cloud save across devices, notepad and favourite looks",
  "Up to 500 items and 250 gallery pictures",
];
export default function Pro() {
  const { plan, session, ready } = useAccount();
  return (<>
    <Head title="Oxygen Pro" />
    <div className="card"><b>Your plan</b>
      <p className="mt-2 text-sm">{!ready ? "Checking…" : plan.pro ? <>You have <b>Pro</b>{plan.periodEnd ? ` until ${new Date(plan.periodEnd).toLocaleDateString()}` : ""}.</> : session ? <>You are on the <b>free</b> plan.</> : <>You are not signed in. The free plan needs no account.</>}</p></div>
    <div className="card mt-3 text-sm"><b>What Pro adds</b><ul className="mt-2 list-disc space-y-1 pl-5">{included.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="mt-3 text-muted">Everything that is free today stays free. Nothing you already made is taken away.</p></div>
    <div className="card mt-3 text-sm"><b>Price</b><p className="mt-2">Planned price: $3 a month or $33 a year.</p>
      <p className="mt-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">Online payment is <b>not open yet</b>, so there is nothing to buy right now. This page will show a payment button when it is ready.</p></div>
    <p className="mt-4 flex flex-wrap gap-4 text-sm text-muted"><Link href="/terms" className="underline">Terms of use</Link><Link href="/privacy" className="underline">Privacy policy</Link><Link href="/refunds" className="underline">Refund policy</Link></p>
  </>);
}
