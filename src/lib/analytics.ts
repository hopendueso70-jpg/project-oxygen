/**
 * Visitor counting with Umami (umami.is). Paste your Umami "Website ID" between the quotes, rebuild and redeploy.
 * Leave it empty and nothing is recorded or sent anywhere. The ID is public, not a secret.
 * Only event names are recorded, never what people type or the content of their applications.
 */
export const UMAMI_WEBSITE_ID = "1f554239-5b91-4808-bd69-00958807d598";
export const UMAMI_SCRIPT_URL = "https://cloud.umami.is/script.js";

type Umami = { track?: (name: string, data?: Record<string, string | number>) => void };
export function track(name: string, data?: Record<string, string | number>) {
  try { (window as unknown as { umami?: Umami }).umami?.track?.(name, data); } catch { /* analytics must never break the app */ }
}
