export function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${s
    .toFixed(3)
    .padStart(6, "0")}`;
}

export function generateVTTMultiSprite(params: {
  duration: number;
  interval: number;
  thumbW: number;
  thumbH: number;
  cols: number;
  rows: number;
  spriteFiles: string[];
}) {
  const { duration, interval, thumbW, thumbH, cols, rows, spriteFiles } = params;

  const thumbsPerSprite = cols * rows;
  const totalThumbs = Math.ceil(duration / interval);

  const lines: string[] = ["WEBVTT", ""];

  for (let i = 0; i < totalThumbs; i++) {
    const start = i * interval;
    const end = Math.min((i + 1) * interval, duration);

    const spriteIndex = Math.floor(i / thumbsPerSprite);
    const sprite = spriteFiles[Math.min(spriteIndex, spriteFiles.length - 1)];

    const indexInSprite = i % thumbsPerSprite;
    const col = indexInSprite % cols;
    const row = Math.floor(indexInSprite / cols);

    const x = col * thumbW;
    const y = row * thumbH;

    lines.push(`${formatTime(start)} --> ${formatTime(end)}`);
    lines.push(`${sprite}#xywh=${x},${y},${thumbW},${thumbH}`);
    lines.push("");
  }

  return lines.join("\n");
}
