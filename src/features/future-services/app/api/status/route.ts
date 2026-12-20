import { aiReady, imagesReady } from "@/lib/server/shared";
export const dynamic = "force-dynamic";
export function GET() { return Response.json({ ai: aiReady(), images: imagesReady() }); }
