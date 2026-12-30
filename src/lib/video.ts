import { MAX_VIDEO_CHARS } from "@/lib/engine/config";

/** The longest background video Oxygen accepts, in seconds. */
export const MAX_VIDEO_SECONDS = 10;

/** Checks a short video (MP4 or WebM, 10 seconds or less) and keeps a copy inside the application. */
export async function uploadHeroVideo(file: File): Promise<string> {
  if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error("Use an MP4 or WebM video.");
  if (file.size > 5_000_000) throw new Error("That video is too big. Keep it under 5 MB: a 10 second clip at 720p is usually enough.");
  const url = URL.createObjectURL(file);
  try {
    const secs = await new Promise<number>((res, rej) => {
      const v = document.createElement("video"); v.preload = "metadata"; v.muted = true;
      v.onloadedmetadata = () => res(v.duration); v.onerror = () => rej(new Error("This browser cannot read that video. Try an MP4."));
      v.src = url;
    });
    if (!isFinite(secs) || secs > MAX_VIDEO_SECONDS + 0.5) throw new Error(`That video is ${Math.round(secs)} seconds long. Use one that is ${MAX_VIDEO_SECONDS} seconds or less.`);
  } finally { URL.revokeObjectURL(url); }
  const data = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error("Could not read that video.")); r.readAsDataURL(file); });
  const fixed = data.replace(/^data:video\/(mp4|webm)[^,]*;base64,/, (_m, t) => `data:video/${t};base64,`);
  if (fixed.length > MAX_VIDEO_CHARS) throw new Error("That video is too big. Keep it under 5 MB.");
  return fixed;
}
