"use client";

import { useEffect, useRef, useState } from "react";

type Cue = {
  start: number;
  end: number;
  url: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

function timeToSeconds(t: string) {
  const [hh, mm, ss] = t.split(":");
  return Number(hh) * 3600 + Number(mm) * 60 + Number(ss);
}

function parseVTT(text: string): Cue[] {
  const lines = text.split("\n").map((l) => l.trim());
  const cues: Cue[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.includes("-->")) {
      const [s, e] = line.split("-->").map((x) => x.trim());
      const next = lines[i + 1];

      const [urlPart, xywhPart] = next.split("#xywh=");
      const [x, y, w, h] = xywhPart.split(",").map(Number);

      cues.push({
        start: timeToSeconds(s),
        end: timeToSeconds(e),
        url: urlPart,
        x,
        y,
        w,
        h,
      });

      i += 2;
    } else i++;
  }
  return cues;
}

function getCueAtTime(cues: Cue[], t: number) {
  let l = 0,
    r = cues.length - 1;
  while (l <= r) {
    const m = (l + r) >> 1;
    const cue = cues[m];
    if (t < cue.start) r = m - 1;
    else if (t > cue.end) l = m + 1;
    else return cue;
  }
  return null;
}

function fmt(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

export default function TimelinePreview({
  vttUrl,
  spriteBaseUrl,
  duration,
  progress,
  onSeek,
}: {
  vttUrl: string;
  spriteBaseUrl: string;
  duration: number;
  progress: number;
  onSeek: (time: number) => void;
}) {
  const [cues, setCues] = useState<Cue[]>([]);
  const [visible, setVisible] = useState(false);
  const [timeText, setTimeText] = useState("0:00");

  const barRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const rafRef = useRef<number | null>(null);
  const lastXRef = useRef(0);

  useEffect(() => {
    fetch(vttUrl, { cache: "force-cache" })
      .then((r) => r.text())
      .then((t) => setCues(parseVTT(t)));
  }, [vttUrl]);

  const updateUI = (clientX: number) => {
    const bar = barRef.current;
    const tooltip = tooltipRef.current;
    const preview = previewRef.current;
    if (!bar || !tooltip || !preview || cues.length === 0) return;

    const rect = bar.getBoundingClientRect();
    const rawX = clientX - rect.left;
    const x = clamp(rawX, 0, rect.width);

    const ratio = rect.width > 0 ? x / rect.width : 0;
    const hoverTime = ratio * duration;

    const cue = getCueAtTime(cues, hoverTime);
    if (!cue) return;

    const tooltipWidth = 180;

    const safeX = clamp(x, tooltipWidth / 2, rect.width - tooltipWidth / 2);

    tooltip.style.transform = `translate3d(${safeX}px, 0, 0) translateX(-50%)`;

    preview.style.backgroundImage = `url(${spriteBaseUrl}/${cue.url})`;
    preview.style.backgroundPosition = `-${cue.x}px -${cue.y}px`;

    setTimeText(fmt(hoverTime));
  };

  const scheduleUpdate = (clientX: number) => {
    lastXRef.current = clientX;
    if (rafRef.current) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      updateUI(lastXRef.current);
    });
  };

  const onMouseMove = (e: React.MouseEvent) => scheduleUpdate(e.clientX);
  const onMouseEnter = () => setVisible(true);
  const onMouseLeave = () => setVisible(false);

  const onTouchStart = (e: React.TouchEvent) => {
    setVisible(true);
    scheduleUpdate(e.touches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    scheduleUpdate(e.touches[0].clientX);
  };

  const onTouchEnd = () => setVisible(false);

  const onClick = (clientX: number) => {
    const bar = barRef.current;
    if (!bar) return;

    const rect = bar.getBoundingClientRect();
    const rawX = clientX - rect.left;
    const x = clamp(rawX, 0, rect.width);
    const ratio = rect.width > 0 ? x / rect.width : 0;
    onSeek(ratio * duration);
  };

  return (
    <div className="w-full select-none">
      <div className="relative">
        <div
          ref={tooltipRef}
          className={[
            "pointer-events-none absolute -top-[122px] left-0 z-[9999] transition-opacity duration-100",
            visible ? "opacity-100" : "opacity-0",
          ].join(" ")}
        >
          <div className="rounded-xl border border-white/15 bg-black/80 p-2 shadow-xl backdrop-blur">
            <div
              ref={previewRef}
              className="overflow-hidden rounded-lg border border-white/10"
              style={{
                width: 160,
                height: 90,
                backgroundRepeat: "no-repeat",
              }}
            />
            <div className="mt-2 text-center text-xs text-white/80">
              {timeText}
            </div>
          </div>
        </div>

        <div
          ref={barRef}
          className="h-3 w-full cursor-pointer rounded-full bg-white/15"
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          onMouseMove={onMouseMove}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onClick={(e) => onClick(e.clientX)}
        >
          <div
            className="h-3 rounded-full bg-white/70"
            style={{ width: `${clamp(progress, 0, 1) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
