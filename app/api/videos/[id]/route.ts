import { NextResponse } from "next/server";
import { getVideo } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const video = getVideo(id);
  if (!video) return NextResponse.json({ ok: false }, { status: 404 });

  return NextResponse.json({
    ok: true,
    video: {
      ...video,
      videoUrl: `/uploads/${video.id}/video.mp4`,
      vttUrl: `/uploads/${video.id}/storyboard.vtt`,
      spriteBaseUrl: `/uploads/${video.id}`,
    },
  });
}
