"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { duplicateApp } from "@/lib/backup";

export function DuplicateButton({ id }: { id: string }) {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  return <><button className="btn-2 mt-2 w-full" disabled={busy} onClick={async () => { setBusy(true); setErr(""); try { r.push(`/app/edit?id=${await duplicateApp(id)}`); } catch (e) { setErr((e as Error).message); setBusy(false); } }}>{busy ? "Copying…" : "Duplicate"}</button>{err && <p role="alert" className="mt-1 text-sm text-red-400">{err}</p>}</>;
}
