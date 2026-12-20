import Link from "next/link";
import { categories } from "@/lib/engine/catalog";
import { DuplicateButton } from "./DuplicateButton";
import type { App } from "@/lib/store";

export function AppList({ apps }: { apps: App[] }) {
  if (!apps.length) return <div className="card text-center"><p className="text-muted">No applications yet.</p><Link href="/app/create" className="btn mt-4">Create your first application</Link></div>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {apps.map((a) => (
        <li key={a.id} className="card min-w-0">
          <div className="flex items-center gap-3"><span className="size-10 shrink-0 rounded-xl" style={{ background: a.config.brandColor }} />
            <div className="min-w-0"><b className="block truncate">{a.name}</b><span className="block truncate text-sm text-muted">{categories[a.config.category]?.name}</span></div></div>
          <p className="mt-3 font-mono text-xs uppercase text-muted">{a.liveUrl ? "Live website saved" : a.delivery.downloaded ? "Source downloaded" : "In progress"} · {a.config.modules.length} modules</p>
          {a.liveUrl && <a className="mt-1 block truncate text-sm text-accent underline" href={a.liveUrl} target="_blank" rel="noopener noreferrer">{a.liveUrl.replace("https://", "")}</a>}
          <div className="mt-3 flex gap-2"><Link className="btn flex-1" href={`/app/edit?id=${a.id}`}>Edit</Link><Link className="btn-2 flex-1" href={`/app/edit?id=${a.id}&view=preview`}>Preview</Link></div>
          <Link className="btn-2 mt-2 w-full" href={`/app/finish?id=${a.id}`}>Source code and launch</Link>
          <DuplicateButton id={a.id} />
        </li>))}
    </ul>
  );
}
export function Feed({ items }: { items: { id: string; title: string; body: string; at: string }[] }) {
  if (!items.length) return <p className="card text-muted">Nothing yet. Your actions will show up here.</p>;
  return <ul className="card divide-y divide-line !py-1">{items.map((x) => <li key={x.id} className="py-3"><b className="block text-sm">{x.title}</b><span className="block break-words text-sm text-muted">{x.body}</span><time className="font-mono text-xs text-muted">{new Date(x.at).toLocaleString()}</time></li>)}</ul>;
}
