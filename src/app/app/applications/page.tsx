"use client";
import { SaveNote } from "@/components/SaveNote";
import { AppList } from "@/components/AppList";
import { Err, Head, Loading, useLoad } from "@/components/ui";
import { store } from "@/lib/store";
import { pullMissing } from "@/lib/sync";
import { useAccount } from "@/lib/cloud";
import { useState } from "react";
export default function Apps() {
  const acc = useAccount(); const [restored, setRestored] = useState(0);
  const { data, error } = useLoad(async () => {
    const local = await store.apps();
    try { const miss = await pullMissing(local.map((a) => a.id)); for (const m of miss) await store.importApp(m.id, m.config); if (miss.length) { setRestored(miss.length); return await store.apps(); } } catch {}
    return local;
  });
  return <><Head title="My applications" sub="Edit, preview and download your applications." /><SaveNote />{acc.plan.pro && <p className="card mb-3 text-sm">Cloud save is on. Your apps and pictures are saved to your account and appear on any device you sign in on.{restored > 0 && <b> Restored {restored} from your account.</b>}</p>}{error ? <Err msg={error} /> : data ? <AppList apps={data} /> : <Loading />}</>;
}
