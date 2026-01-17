import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { generateVTTMultiSprite } from "./vtt";

export function getVideoDurationSeconds(videoPath: string): number {
  const cmd = `ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "${videoPath}"`;
  const out = execSync(cmd).toString().trim();
  return Math.max(1, Math.floor(Number(out)));
}

function listThumbs(dir: string) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.startsWith("thumb_") && f.endsWith(".jpg"))
    .sort();
}

export function generateAssets(params: {
  videoPath: string;
  outDir: string;
  interval?: number;
  thumbW?: number;
  thumbH?: number;
  cols?: number;
  rows?: number;
}) {
  const {
    videoPath,
    outDir,
    interval = 2,
    thumbW = 160,
    thumbH = 90,
    cols = 10,
    rows = 10,
  } = params;

  fs.mkdirSync(outDir, { recursive: true });
  const thumbsDir = path.join(outDir, "thumbs");
  fs.mkdirSync(thumbsDir, { recursive: true });

  execSync(
    `ffmpeg -y -i "${videoPath}" -vf "fps=1/${interval},scale=${thumbW}:${thumbH}" "${path.join(
      thumbsDir,
      "thumb_%06d.jpg"
    )}"`,
    { stdio: "inherit" }
  );

  const thumbs = listThumbs(thumbsDir);
  const thumbsPerSprite = cols * rows;

  const spriteFiles: string[] = [];

  for (let i = 0; i < thumbs.length; i += thumbsPerSprite) {
    const chunk = thumbs.slice(i, i + thumbsPerSprite);

    const listFile = path.join(thumbsDir, `list_${String(i / thumbsPerSprite + 1).padStart(4, "0")}.txt`);
    fs.writeFileSync(listFile, chunk.map((f) => `file '${path.join(thumbsDir, f)}'`).join("\n"));

    const spriteName = `sprite_${String(i / thumbsPerSprite + 1).padStart(4, "0")}.jpg`;
    const spritePath = path.join(outDir, spriteName);

    execSync(
      `ffmpeg -y -f concat -safe 0 -i "${listFile}" -vf "tile=${cols}x${rows}" -frames:v 1 "${spritePath}"`,
      { stdio: "inherit" }
    );

    spriteFiles.push(spriteName);
  }

  const duration = getVideoDurationSeconds(videoPath);

  const vtt = generateVTTMultiSprite({
    duration,
    interval,
    thumbW,
    thumbH,
    cols,
    rows,
    spriteFiles,
  });

  fs.writeFileSync(path.join(outDir, "storyboard.vtt"), vtt);

  fs.rmSync(thumbsDir, { recursive: true, force: true });

  return { duration, sprites: spriteFiles };
}
