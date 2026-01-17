"use client";

import { useEffect, useRef, useState } from "react";
import TimelinePreview from "./TimelinePreview";

function fmtTime(t: number) {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
}

export default function VideoPlayer({
    videoUrl,
    vttUrl,
    spriteBaseUrl,
    duration,
    title,
}: {
    videoUrl: string;
    vttUrl: string;
    spriteBaseUrl: string;
    duration: number;
    title: string;
}) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(true);
    const playerRef = useRef<HTMLDivElement>(null);


    const progress = duration > 0 ? current / duration : 0;

    const togglePlay = async () => {
        const v = videoRef.current;
        if (!v) return;
        if (v.paused) await v.play();
        else v.pause();
    };

    const seekTo = (time: number) => {
        const v = videoRef.current;
        if (!v) return;
        v.currentTime = time;
        setCurrent(time);
    };

    const onFullscreen = async () => {
        const el = playerRef.current;
        if (!el) return;

        if (document.fullscreenElement) await document.exitFullscreen();
        else await el.requestFullscreen();
    };


    useEffect(() => {
        const v = videoRef.current;
        if (!v) return;

        const onTime = () => setCurrent(v.currentTime);
        const onPlay = () => setPaused(false);
        const onPause = () => setPaused(true);

        v.addEventListener("timeupdate", onTime);
        v.addEventListener("play", onPlay);
        v.addEventListener("pause", onPause);

        return () => {
            v.removeEventListener("timeupdate", onTime);
            v.removeEventListener("play", onPlay);
            v.removeEventListener("pause", onPause);
        };
    }, []);

    return (
        <div className="mx-auto w-full max-w-4xl">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-xl backdrop-blur">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <h2 className="truncate text-lg font-semibold text-white">{title}</h2>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">
                        Hover timeline to preview
                    </span>
                </div>

                <div ref={playerRef} className="relative bg-black">
                    <div className="overflow-hidden rounded-xl bg-black">
                        <video
                            ref={videoRef}
                            src={videoUrl}
                            className="aspect-video w-full"
                            playsInline
                            preload="metadata"
                            onClick={togglePlay}
                        />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 z-40 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3">
                        <TimelinePreview
                            vttUrl={vttUrl}
                            spriteBaseUrl={spriteBaseUrl}
                            duration={duration}
                            progress={progress}
                            onSeek={seekTo}
                        />

                        <div className="mt-3 flex items-center justify-between gap-3 text-white/90">
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={togglePlay}
                                    className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/15"
                                >
                                    {paused ? "Play" : "Pause"}
                                </button>

                                <div className="text-xs text-white/70">
                                    {fmtTime(current)} / {fmtTime(duration)}
                                </div>
                            </div>

                            <button
                                onClick={onFullscreen}
                                className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/15"
                            >
                                Fullscreen
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
