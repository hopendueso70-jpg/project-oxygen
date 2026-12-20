/** AI providers that work with a key the owner brings. Calls go from the browser straight to the provider. Oxygen has no server in between. */
export type ProviderId = "openai" | "anthropic" | "gemini" | "openrouter" | "mistral" | "cerebras" | "groq";
export type Provider = {
  id: ProviderId; name: string; kind: "openai" | "anthropic" | "gemini"; base: string; keyUrl: string; keyHint: string;
  free: string; prefer: string[]; browser: "documented" | "unconfirmed";
};

export const providers: Provider[] = [
  { id: "openai", name: "OpenAI", kind: "openai", base: "https://api.openai.com/v1", keyUrl: "https://platform.openai.com/api-keys", keyHint: "sk-…", free: "Paid. Needs billing set up.", prefer: ["gpt-4o-mini", "gpt-4.1-mini", "gpt-5-mini", "gpt-4o"], browser: "unconfirmed" },
  { id: "anthropic", name: "Anthropic (Claude)", kind: "anthropic", base: "https://api.anthropic.com/v1", keyUrl: "https://console.anthropic.com/settings/keys", keyHint: "sk-ant-…", free: "Paid. Needs credit on the account.", prefer: ["haiku", "sonnet"], browser: "documented" },
  { id: "gemini", name: "Google Gemini", kind: "gemini", base: "https://generativelanguage.googleapis.com/v1beta", keyUrl: "https://aistudio.google.com/apikey", keyHint: "AIza…", free: "Has a free tier in Google AI Studio.", prefer: ["flash"], browser: "unconfirmed" },
  { id: "openrouter", name: "OpenRouter", kind: "openai", base: "https://openrouter.ai/api/v1", keyUrl: "https://openrouter.ai/keys", keyHint: "sk-or-…", free: "Has free models (names ending in :free).", prefer: [":free"], browser: "unconfirmed" },
  { id: "mistral", name: "Mistral", kind: "openai", base: "https://api.mistral.ai/v1", keyUrl: "https://console.mistral.ai/api-keys", keyHint: "", free: "Has a free plan for experimenting.", prefer: ["mistral-small", "mistral-medium", "mistral-large"], browser: "unconfirmed" },
  { id: "cerebras", name: "Cerebras", kind: "openai", base: "https://api.cerebras.ai/v1", keyUrl: "https://cloud.cerebras.ai", keyHint: "csk-…", free: "Has a free tier.", prefer: ["llama", "gpt-oss", "qwen"], browser: "unconfirmed" },
  { id: "groq", name: "Groq", kind: "openai", base: "https://api.groq.com/openai/v1", keyUrl: "https://console.groq.com/keys", keyHint: "gsk_…", free: "Has a free tier.", prefer: ["llama-3.3", "llama", "gpt-oss"], browser: "unconfirmed" },
];
export const providerById = (id: string) => providers.find((p) => p.id === id);

export class AiError extends Error { constructor(m: string, public kind: "key" | "network" | "limit" | "model" | "other" = "other") { super(m); } }

async function call(url: string, init: RequestInit): Promise<unknown> {
  let res: Response;
  try { res = await fetch(url, { ...init, cache: "no-store", referrerPolicy: "no-referrer" }); }
  catch { throw new AiError("Could not reach the provider from this browser. Check your internet connection. If it still fails, this provider may not allow direct use from a website, so try another provider.", "network"); }
  const body = await res.json().catch(() => null) as { error?: { message?: string } | string; message?: string } | null;
  if (!res.ok) {
    const detail = typeof body?.error === "string" ? body.error : body?.error?.message ?? body?.message ?? "";
    if (res.status === 401 || res.status === 403) throw new AiError("The provider did not accept this key. Check that you copied all of it and that it is active.", "key");
    if (res.status === 429) throw new AiError("The provider says you have used up your allowance for now (rate or free limit). Wait a little or try another provider.", "limit");
    if (res.status === 404 || res.status === 400) throw new AiError(`The provider rejected that request${detail ? `: ${String(detail).slice(0, 160)}` : ""}. Try choosing a different model.`, "model");
    throw new AiError(`The provider returned an error (${res.status}).`);
  }
  return body;
}

const hdr = (p: Provider, key: string): Record<string, string> =>
  p.kind === "anthropic" ? { "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" } :
  p.kind === "gemini" ? { "x-goog-api-key": key } : { Authorization: `Bearer ${key}` };

/** Asks the provider which models this key can use. Doubles as the "Test connection" check. */
export async function listModels(p: Provider, key: string): Promise<string[]> {
  const url = p.kind === "gemini" ? `${p.base}/models?pageSize=200` : `${p.base}/models${p.kind === "anthropic" ? "?limit=100" : ""}`;
  const b = await call(url, { headers: hdr(p, key) }) as { data?: { id: string }[]; models?: { name: string; supportedGenerationMethods?: string[] }[] };
  let ids: string[];
  if (p.kind === "gemini") ids = (b.models ?? []).filter((m) => m.supportedGenerationMethods?.includes("generateContent")).map((m) => m.name.replace(/^models\//, ""));
  else ids = (b.data ?? []).map((m) => m.id);
  ids = ids.filter((id) => !/embed|whisper|tts|audio|image|vision-preview|moderation|dall|realtime|transcribe|guard/i.test(id));
  if (!ids.length) throw new AiError("The key works but no usable models were listed. Type a model name yourself.", "model");
  return ids.sort();
}
export function bestModel(p: Provider, ids: string[]): string {
  for (const pref of p.prefer) { const hit = ids.filter((i) => i.includes(pref)); if (hit.length) return hit[hit.length - 1]; }
  return ids[0];
}

/** One question, one answer, as text. */
export async function ask(p: Provider, key: string, model: string, system: string, user: string, maxTokens = 6000): Promise<string> {
  if (p.kind === "anthropic") {
    const b = await call(`${p.base}/messages`, { method: "POST", headers: { ...hdr(p, key), "content-type": "application/json" }, body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: "user", content: user }] }) }) as { content?: { type: string; text?: string }[] };
    return (b.content ?? []).filter((x) => x.type === "text").map((x) => x.text).join("");
  }
  if (p.kind === "gemini") {
    const b = await call(`${p.base}/models/${encodeURIComponent(model)}:generateContent`, { method: "POST", headers: { ...hdr(p, key), "content-type": "application/json" }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: maxTokens } }) }) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    return (b.candidates?.[0]?.content?.parts ?? []).map((x) => x.text ?? "").join("");
  }
  const b = await call(`${p.base}/chat/completions`, { method: "POST", headers: { ...hdr(p, key), "content-type": "application/json" }, body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }], max_tokens: maxTokens, temperature: 0.4 }) }) as { choices?: { message?: { content?: string } }[] };
  return b.choices?.[0]?.message?.content ?? "";
}
