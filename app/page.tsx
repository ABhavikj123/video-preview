"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const upload = async () => {
    if (!file) return;

    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("video", file);

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();

      console.log("UPLOAD RESPONSE:", data);

      if (!res.ok || !data?.ok || !data?.id) {
        alert(data?.error || "Upload failed");
        return;
      }

      router.push(`/watch/${data.id}`);
    } catch (err) {
      console.error(err);
      alert("Upload failed (network error)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-14">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
            <span className="h-2 w-2 rounded-full bg-white/60" />
            Next.js + FFmpeg + Sprite + VTT
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            YouTube-style Timeline Preview
          </h1>
          <p className="max-w-2xl text-white/70">
            Upload a video → server generates sprite sheet + storyboard VTT →
            hover the timeline to preview frames.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-white/80">Upload video</p>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-white/80 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white hover:file:bg-white/15"
              />
              <p className="text-xs text-white/50">
                Tip: try a 30–60 sec video first (faster processing).
              </p>
            </div>

            <button
              onClick={upload}
              disabled={!file || loading}
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Uploading & generating..." : "Upload & Watch"}
            </button>
          </div>
        </div>

        <div className="text-xs text-white/40">
          This practice project stores files locally inside <code>public/uploads</code>.
        </div>
      </div>
    </main>
  );
}
