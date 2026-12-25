import { appConfigSchema, type AppConfig } from "./engine/config";

export type Steps = Record<string, boolean>;
export type App = { id: string; name: string; status: string; liveUrl: string | null; delivery: Steps; config: AppConfig; createdAt: string };
export type Activity = { id: string; title: string; body: string; at: string };

/** Applications are kept in this browser on this device. Nothing is sent to a server; the downloaded source code is the permanent copy. */
export interface Store {
  apps(): Promise<App[]>;
  createApp(config: AppConfig): Promise<string>;
  saveApp(id: string, config: AppConfig): Promise<void>;
  deleteApp(id: string, opts?: { keepCloud?: boolean }): Promise<void>;
  saveDelivery(id: string, steps: Steps, liveUrl: string): Promise<void>;
  activity(): Promise<Activity[]>;
  importApp(id: string, config: AppConfig): Promise<void>;
}

const KEY = "oxygen.apps.v1";
type Data = { apps: App[]; activity: Activity[] };
let cache: Data | null = null;
let idb: Promise<IDBDatabase | null> | null = null;

/** Apps live in IndexedDB (room for hundreds of pictures). Older versions used localStorage; that copy is moved over once. */
function db(): Promise<IDBDatabase | null> {
  idb ??= new Promise((res) => {
    try {
      const rq = indexedDB.open("oxygen", 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore("kv");
      rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null); rq.onblocked = () => res(null);
    } catch { res(null); }
  });
  return idb;
}
const idbGet = (d: IDBDatabase) => new Promise<Data | undefined>((res, rej) => { const r = d.transaction("kv").objectStore("kv").get("data"); r.onsuccess = () => res(r.result as Data | undefined); r.onerror = () => rej(r.error); });
const idbPut = (d: IDBDatabase, v: Data) => new Promise<void>((res, rej) => { const t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(v, "data"); t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });

async function load(): Promise<Data> {
  if (cache) return cache;
  const d = await db(); let data: Data | undefined;
  if (d) { try { data = await idbGet(d); } catch {} }
  if (!data) {
    try { const r = localStorage.getItem(KEY); if (r) { data = JSON.parse(r); if (d && data) { await idbPut(d, data); localStorage.removeItem(KEY); } } } catch {}
  }
  cache = data ?? { apps: [], activity: [] }; return cache;
}
async function write(data: Data) {
  cache = data;
  const d = await db();
  try {
    if (d) { await idbPut(d, data); return; }
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    if ((e as { name?: string })?.name !== "QuotaExceededError") return; // storage unavailable: keep working from memory for this visit
    throw new Error("This browser has no room left to save. Download your source code, then remove an application you no longer need.");
  }
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function log(d: Data, title: string, body: string) { d.activity = [{ id: uid(), title, body, at: new Date().toISOString() }, ...d.activity].slice(0, 50); }

const cloudPush = (id: string, c: AppConfig) => import("./sync").then((m) => m.pushApp(id, c)).catch(() => {});

export const store: Store = {
  async apps() {
    return (await load()).apps.flatMap((a) => { const c = appConfigSchema.safeParse(a.config); return c.success ? [{ ...a, config: c.data }] : []; });
  },
  async createApp(config) {
    const d = await load(); const id = uid();
    d.apps = [{ id, name: config.businessName, status: "draft", liveUrl: null, delivery: {}, config: appConfigSchema.parse(config), createdAt: new Date().toISOString() }, ...d.apps];
    log(d, "Application created", config.businessName); await write(d); void cloudPush(id, d.apps[0].config); return id;
  },
  async saveApp(id, config) {
    const d = await load(); const x = d.apps.find((v) => v.id === id); if (!x) throw new Error("Application not found");
    x.config = appConfigSchema.parse(config); x.name = config.businessName; log(d, "Application saved", x.name); await write(d); void cloudPush(id, x.config);
  },
  async deleteApp(id, opts) { const d = await load(); const x = d.apps.find((v) => v.id === id); d.apps = d.apps.filter((v) => v.id !== id); if (x) log(d, "Application deleted", x.name); await write(d); if (!opts?.keepCloud) void import("./sync").then((m) => m.removeApp(id)); },
  async saveDelivery(id, steps, liveUrl) {
    const d = await load(); const x = d.apps.find((v) => v.id === id); if (!x) throw new Error("Application not found");
    if (liveUrl && !/^https:\/\/\S{4,255}$/.test(liveUrl)) throw new Error("Enter your website address starting with https://");
    x.delivery = steps; x.liveUrl = liveUrl || null; await write(d);
  },
  async activity() { return (await load()).activity; },
  async importApp(id, config) {
    const d = await load(); if (d.apps.some((v) => v.id === id)) return;
    d.apps = [{ id, name: config.businessName, status: "draft", liveUrl: null, delivery: {}, config: appConfigSchema.parse(config), createdAt: new Date().toISOString() }, ...d.apps];
    log(d, "Application restored from your account", config.businessName); await write(d);
  },
};
