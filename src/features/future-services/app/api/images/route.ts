import { z } from "zod";
import { admin, caller, fail, hfPoll, hfSubmit, imagesReady, saveRemoteImage } from "@/lib/server/shared";

const input = z.object({ prompt: z.string().trim().min(5).max(500), aspect: z.enum(["16:9", "4:3", "1:1", "3:4"]) });
const SUFFIX = " No text, no logos, no watermarks, no recognisable people.";

/** Starts a picture. The credit is reserved first so the monthly limit holds even if requests race. */
export async function POST(req: Request) {
  if (!imagesReady()) return fail("Image generation is not configured.", 503);
  const me = await caller(req); if (!me) return fail("Please sign in.", 401);
  const v = input.safeParse(await req.json().catch(() => null)); if (!v.success) return fail("Describe the picture in 5 to 500 characters.", 400);
  const job = await me.db.rpc("reserve_image_job");
  if (job.error) return fail(job.error.message === "image_limit" ? "You have used this month's image generations." : "Image generation is not allowed for this account.", 403);
  const id = job.data as string;
  try {
    const s = await hfSubmit(v.data.prompt.replace(/\.?\s*$/, ".") + SUFFIX, v.data.aspect);
    await admin().from("image_jobs").update({ request_id: s.request_id, status_url: s.status_url, status: "pending" }).eq("id", id);
    return Response.json({ id });
  } catch {
    await admin().from("image_jobs").update({ status: "failed" }).eq("id", id);
    return fail("The image service did not accept the request. This attempt was not counted.", 502);
  }
}

/** Checks a job once. Safe to call repeatedly. */
export async function GET(req: Request) {
  if (!imagesReady()) return fail("Image generation is not configured.", 503);
  const me = await caller(req); if (!me) return fail("Please sign in.", 401);
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id)) return fail("Bad request.", 400);
  const db = admin();
  const { data: job } = await db.from("image_jobs").select("*").eq("id", id).eq("user_id", me.user.id).maybeSingle();
  if (!job) return fail("Not found.", 404);
  if (job.status === "completed") return Response.json({ status: "completed", url: job.url });
  if (job.status === "failed") return Response.json({ status: "failed", error: "Image generation failed." });
  if (!job.status_url) return Response.json({ status: "pending" });
  try {
    const r = await hfPoll(job.status_url);
    if (r.state === "pending") return Response.json({ status: "pending" });
    if (r.state !== "completed") { await db.from("image_jobs").update({ status: "failed" }).eq("id", id); return Response.json({ status: "failed", error: r.state === "nsfw" ? "The picture was rejected by content moderation. Try a different description." : "Image generation failed." }); }
    const url = await saveRemoteImage(r.url!, me.user.id);
    await db.from("image_jobs").update({ status: "completed", url }).eq("id", id);
    return Response.json({ status: "completed", url });
  } catch (e) { console.error("image poll", e instanceof Error ? e.message : e); return Response.json({ status: "pending" }); }
}
