"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Head } from "@/components/ui";
import { cloud, useAccount } from "@/lib/cloud";
import { fmtOrderNo, statusLabel } from "@/lib/engine/orderApi";

type Order = { id: string; order_no: string; customer_name: string; contact: string; message: string; items: { title: string; qty: number; price?: string }[]; total: string; pay_method: string; status: string; note: string; created_at: string };
const statuses = ["new", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"] as const;

export default function Orders() {
  const acc = useAccount(); const [rows, setRows] = useState<Order[]>([]); const [msg, setMsg] = useState(""); const [filter, setFilter] = useState("");
  const load = useCallback(async () => {
    const { data, error } = await cloud().from("orders").select("id,order_no,customer_name,contact,message,items,total,pay_method,status,note,created_at").order("created_at", { ascending: false }).limit(300);
    if (error) setMsg("Could not load orders. Please try again."); else { setRows((data ?? []) as Order[]); setMsg(""); }
  }, []);
  useEffect(() => { if (acc.plan.pro) load(); }, [acc.plan.pro, load]);
  if (!acc.ready) return <Head title="Orders" sub="Loading…" />;
  if (!acc.plan.pro) return (<><Head title="Orders" sub="Orders from your websites." /><div className="card text-sm"><b>The order system is part of Pro.</b><p className="mt-1 text-muted">Sign in to a Pro account in <Link className="text-accent underline" href="/app/account">Settings</Link>.</p></div></>);
  const shown = rows.filter((r) => !filter || r.status === filter);
  return (<>
    <Head title="Orders" sub="Orders customers placed on your published websites." />
    {msg && <p role="alert" className="card mb-3 text-sm text-red-400">{msg}</p>}
    <div className="mb-3 flex flex-wrap items-center gap-2"><button className={`chip ${filter === "" ? "chip-on" : ""}`} onClick={() => setFilter("")}>All ({rows.length})</button>
      {statuses.map((s) => <button key={s} className={`chip ${filter === s ? "chip-on" : ""}`} onClick={() => setFilter(s)}>{statusLabel[s]} ({rows.filter((r) => r.status === s).length})</button>)}
      <button className="btn-2 ml-auto" onClick={load}>Refresh</button></div>
    {shown.length === 0 ? <p className="card text-sm text-muted">No orders yet. When a customer orders on your published website, it appears here.</p> :
      <div className="space-y-3">{shown.map((o) => <Row key={o.id} o={o} reload={load} />)}</div>}
  </>);
}

function Row({ o, reload }: { o: Order; reload: () => void }) {
  const [status, setStatus] = useState(o.status); const [note, setNote] = useState(o.note); const [s, setS] = useState("");
  const digits = o.contact.replace(/\D/g, ""); const isMail = o.contact.includes("@");
  async function save() {
    const { error } = await cloud().from("orders").update({ status, note: note.slice(0, 300), updated_at: new Date().toISOString() }).eq("id", o.id);
    setS(error ? "Could not save." : "Saved"); if (!error) reload();
  }
  return (<div className="card space-y-2 text-sm">
    <div className="flex flex-wrap items-baseline justify-between gap-2"><b>{fmtOrderNo(o.order_no)}</b><span className="text-muted">{new Date(o.created_at).toLocaleString()}</span></div>
    <p><b>{o.customer_name}</b> · {isMail ? <a className="text-accent underline" href={`mailto:${o.contact}`}>{o.contact}</a> : <>{o.contact}{digits.length >= 7 && <> · <a className="text-accent underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${digits}`}>WhatsApp</a></>}</>}</p>
    <ul className="list-disc pl-5">{o.items.map((i, n) => <li key={n}>{i.qty} × {i.title}{i.price ? ` (${i.price})` : ""}</li>)}</ul>
    <p>{o.total && <b>Total: {o.total} · </b>}{o.pay_method || "Payment to be arranged"}</p>
    {o.message && <p className="whitespace-pre-wrap text-muted">{o.message}</p>}
    <div className="grid gap-2 sm:grid-cols-[200px_1fr_auto]">
      <select className="input" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>{statuses.map((x) => <option key={x} value={x}>{statusLabel[x]}</option>)}</select>
      <input className="input" aria-label="Note for the customer" placeholder="Note the customer can see (optional)" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
      <button className="btn-2" onClick={save}>Save</button></div>
    {s && <p role="status" className="text-muted">{s}</p>}</div>);
}
