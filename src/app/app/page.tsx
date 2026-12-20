"use client";
import Link from "next/link";
import { AppList, Feed } from "@/components/AppList";
import { SaveNote } from "@/components/SaveNote";
import { Err, Head, Loading, useLoad } from "@/components/ui";
import { store } from "@/lib/store";

export default function Dashboard() {
  const { data, error } = useLoad(() => Promise.all([store.apps(), store.activity()]));
  if (error) return <Err msg={error} />; if (!data) return <Loading />;
  const [apps, activity] = data;
  const stats = [["Applications", apps.length], ["Source downloaded", apps.filter((a) => a.delivery.downloaded).length], ["Live websites saved", apps.filter((a) => a.liveUrl).length]] as const;
  return (<>
    <Head title="Welcome" sub="Create a web application, edit it, then download the complete source code." /><SaveNote />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{stats.map(([l, n]) => <div key={l} className="card"><span className="text-sm text-muted">{l}</span><strong className="mt-1 block text-3xl font-semibold tabular-nums">{n}</strong></div>)}</div>
    <div className="mt-4 flex flex-col gap-3 sm:flex-row"><Link href="/app/create" className="btn">＋ Create new application</Link></div>
    <section className="mt-8"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">My applications</h2><Link href="/app/applications" className="flex min-h-11 items-center text-sm text-accent">View all</Link></div><AppList apps={apps.slice(0, 4)} /></section>
    <section className="mt-8"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Recent activity</h2><Link href="/app/activity" className="flex min-h-11 items-center text-sm text-accent">View all</Link></div><Feed items={activity.slice(0, 4)} /></section>
  </>);
}
