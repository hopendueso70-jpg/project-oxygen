import { appConfigSchema } from "@/lib/engine/config";
import { store } from "@/lib/store";

export async function downloadBackup() {
  const apps = (await store.apps()).map((a) => ({ name: a.name, config: a.config, liveUrl: a.liveUrl, createdAt: a.createdAt }));
  const blob = new Blob([JSON.stringify({ oxygenBackup: 1, savedAt: new Date().toISOString(), apps }, null, 1)], { type: "application/json" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = `oxygen-backup-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000); return apps.length;
}

/** Adds the applications in a backup file next to the existing ones. Nothing is overwritten. */
export async function restoreBackup(file: File): Promise<{ added: number; skipped: number }> {
  if (file.size > 60_000_000) throw new Error("That file is too large to be an Oxygen backup.");
  let data: unknown; try { data = JSON.parse(await file.text()); } catch { throw new Error("That file is not an Oxygen backup."); }
  const list = (data as { oxygenBackup?: number; apps?: { config?: unknown; liveUrl?: string | null }[] })?.apps;
  if (!data || (data as { oxygenBackup?: number }).oxygenBackup !== 1 || !Array.isArray(list)) throw new Error("That file is not an Oxygen backup.");
  let added = 0, skipped = 0;
  for (const a of list) {
    const p = appConfigSchema.safeParse(a?.config); if (!p.success) { skipped++; continue; }
    const id = await store.createApp(p.data); added++;
    if (a.liveUrl && /^https:\/\/\S{4,255}$/.test(a.liveUrl)) await store.saveDelivery(id, {}, a.liveUrl).catch(() => {});
  }
  return { added, skipped };
}

export async function duplicateApp(id: string): Promise<string> {
  const a = (await store.apps()).find((x) => x.id === id); if (!a) throw new Error("Application not found");
  return store.createApp({ ...a.config, businessName: `${a.config.businessName} copy`.slice(0, 120) });
}
