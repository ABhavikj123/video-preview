export const dynamic = "force-dynamic";

export default function TutorialPage() {
    return (
        <main className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black text-white">
            <div className="mx-auto max-w-5xl px-6 py-14">
                <h1 className="text-3xl font-bold tracking-tight">
                    Timeline Thumbnail Preview (YouTube Style)
                </h1>
                <p className="mt-4 max-w-3xl text-white/70">
                    This technique shows a small preview image when you hover or scrub the
                    video timeline exactly like YouTube. It helps users jump to the
                    correct moment quickly without guessing.
                </p>

                <section className="mt-10 space-y-6">
                    <h2 className="text-xl font-semibold">Core Idea</h2>
                    <div className="space-y-3 text-white/70 leading-relaxed">
                        <p>
                            Instead of generating previews in real time while the user hovers,
                            the system generates them once during upload processing.
                        </p>
                        <p className="rounded-xl border border-white/10 bg-white/5 p-4">
                            Upload video → extract frames → build sprite sheet(s) → create WebVTT
                            mapping → frontend uses mapping to show correct crop
                        </p>
                    </div>
                </section>

                <section className="mt-10 space-y-6">
                    <h2 className="text-xl font-semibold">What is a Sprite Sheet?</h2>
                    <p className="text-white/70 leading-relaxed">
                        A sprite sheet is a single large image containing many small
                        thumbnails arranged in a grid. Loading one sprite is faster than
                        loading hundreds of separate images.
                    </p>
                </section>

                <section className="mt-10 space-y-6">
                    <h2 className="text-xl font-semibold">What is WebVTT?</h2>
                    <p className="text-white/70 leading-relaxed">
                        WebVTT is a standard text format normally used for subtitles. But we
                        use it here as a mapping table: it tells the player which sprite
                        file to use and what exact crop rectangle to show for each time
                        range.
                    </p>

                    <pre className="overflow-auto rounded-xl border border-white/10 bg-black/40 p-4 text-xs text-white/80">
                        {`WEBVTT

00:00:00.000 --> 00:00:02.000
sprite_0001.jpg#xywh=0,0,160,90

00:00:02.000 --> 00:00:04.000
sprite_0001.jpg#xywh=160,0,160,90`}
                    </pre>
                </section>

                <section className="mt-10 space-y-6">
                    <h2 className="text-xl font-semibold">What we implemented in this project</h2>
                    <ul className="list-disc space-y-2 pl-6 text-white/70">
                        <li>Upload a video via Next.js API route.</li>
                        <li>Generate thumbnails using FFmpeg (every 2 seconds).</li>
                        <li>Build multiple sprite sheets for long videos.</li>
                        <li>Generate storyboard.vtt mapping timestamps to sprite crops.</li>
                        <li>Frontend reads VTT, finds matching cue, displays preview on hover.</li>
                    </ul>
                </section>

                <section className="mt-10 space-y-6">
                    <h2 className="text-xl font-semibold">Why it scales</h2>
                    <ul className="list-disc space-y-2 pl-6 text-white/70">
                        <li>Sprites are cache-friendly (CDN can cache them).</li>
                        <li>Only one request per sprite, not hundreds of thumbnails.</li>
                        <li>VTT file is very small and loads once.</li>
                        <li>Hover updates are throttled using requestAnimationFrame.</li>
                    </ul>
                </section>
            </div>
        </main>
    );
}
