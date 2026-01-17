import VideoPlayer from "@/components/VideoPlayer";

export const dynamic = "force-dynamic";

export default async function WatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const res = await fetch(`${process.env.NEXT_PUBLIC_VIDEO_URL}/${id}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    return (
      <div className="min-h-screen bg-black p-10 text-white">
        Video not found.
      </div>
    );
  }

  const data = await res.json();
  const v = data.video;

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black text-white">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <VideoPlayer
          title={v.name}
          videoUrl={v.videoUrl}
          vttUrl={v.vttUrl}
          spriteBaseUrl={v.spriteBaseUrl}
          duration={v.duration}
        />
      </div>
    </main>
  );
}
