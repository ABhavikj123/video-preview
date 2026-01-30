import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { generateAssets } from "@/lib/ffmpeg";
import { addVideo } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("video") as File | null;

    if (!file) {
      return NextResponse.json(
        { ok: false, error: "No video uploaded" },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const outDir = path.join(process.cwd(), "public", "uploads", id);
    fs.mkdirSync(outDir, { recursive: true });

    const videoPath = path.join(outDir, "video.mp4");

    const bytes = await file.arrayBuffer();
    fs.writeFileSync(videoPath, Buffer.from(bytes));

    const { duration } = generateAssets({
      videoPath,
      outDir,
      interval: 1,
      thumbW: 160,
      thumbH: 90,
      cols: 10,
      rows: 10,
    });

    addVideo({
      id,
      name: file.name || "video.mp4",
      duration,
      createdAt: Date.now(),
    });

    return NextResponse.json({ ok: true, id });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e.message || "Upload failed" },
      { status: 500 }
    );
  }
}
