"use client";
import { Feed } from "@/components/AppList";
import { Err, Head, Loading, useLoad } from "@/components/ui";
import { store } from "@/lib/store";
export default function Activity() {
  const { data, error } = useLoad(() => store.activity());
  return <><Head title="Activity" />{error ? <Err msg={error} /> : data ? <Feed items={data} /> : <Loading />}</>;
}
