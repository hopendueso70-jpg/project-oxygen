"use client";
import { SaveNote } from "@/components/SaveNote";
import { AppList } from "@/components/AppList";
import { Err, Head, Loading, useLoad } from "@/components/ui";
import { store } from "@/lib/store";
export default function Apps() {
  const { data, error } = useLoad(() => store.apps());
  return <><Head title="My applications" sub="Edit, preview and download your applications." /><SaveNote />{error ? <Err msg={error} /> : data ? <AppList apps={data} /> : <Loading />}</>;
}
