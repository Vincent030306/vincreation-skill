// Portable multi-tab ANGLE GPU renderer for VinCreation Skill (Cartoon 3D Story Short v3).
// Usage:
//   node scripts/render-short.mjs <CompositionId> <out.mp4> [concurrency=4] [scale=1] [frameRange]
// Examples:
//   node scripts/render-short.mjs MyStoryShort out/video.mp4 4 1
//   node scripts/render-short.mjs MyStoryShort out/video-2k.mp4 4 1.3333
//   REMOTION_TMP=D:/remotion-tmp node scripts/render-short.mjs MyStoryShort D:/remotion-tmp/video.mp4 4
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmpDir = process.env.REMOTION_TMP || path.join(os.tmpdir(), "remotion-tmp");
fs.mkdirSync(tmpDir, { recursive: true });
process.env.TEMP = process.env.TMP = tmpDir;

import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const compId = process.argv[2];
const outPath = process.argv[3] || path.join("out", "video.mp4");
const concurrency = Number(process.argv[4] || "4");
const scale = Number(process.argv[5] || "1");
const frameRangeArg = process.argv[6];
const frameRange = frameRangeArg ? frameRangeArg.split("-").map(Number) : undefined;

if (!compId) {
  console.error("Usage: node scripts/render-short.mjs <CompositionId> <out.mp4> [concurrency=4] [scale=1] [frameRange]");
  process.exit(1);
}

function detectChrome() {
  if (process.env.CHROME_EXECUTABLE && fs.existsSync(process.env.CHROME_EXECUTABLE)) {
    return process.env.CHROME_EXECUTABLE;
  }
  const candidates =
    process.platform === "win32"
      ? [
          "C:/Program Files/Google/Chrome/Application/chrome.exe",
          "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
          path.join(os.homedir(), "AppData/Local/Google/Chrome/Application/chrome.exe"),
        ]
      : process.platform === "darwin"
        ? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
        : ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  return candidates.find((p) => fs.existsSync(p));
}

fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });

const browserExecutable = detectChrome();
const chromiumOptions = { gl: process.env.REMOTION_GL || "angle" };
const entryPoint = path.resolve(process.env.REMOTION_ENTRY || "src/index.ts");
const publicDir = fs.existsSync(path.resolve("public")) ? path.resolve("public") : undefined;

const tStart = Date.now();
console.log(`Bundling ${compId} (tmp=${tmpDir}, scale=${scale}, concurrency=${concurrency})...`);
const serveUrl = await bundle({ entryPoint, ...(publicDir ? { publicDir } : {}) });
console.log(`Bundled in ${((Date.now() - tStart) / 1000).toFixed(1)}s`);

const composition = await selectComposition({
  serveUrl,
  id: compId,
  ...(browserExecutable ? { browserExecutable } : {}),
  chromiumOptions,
});
console.log(
  `Selected ${composition.id}: ${Math.round(composition.width * scale)}x${Math.round(composition.height * scale)} @ ${composition.fps}fps (${composition.durationInFrames} frames)`
);

let lastLog = 0;
const tRender = Date.now();
await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  crf: 17,
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  jpegQuality: 92,
  scale,
  outputLocation: outPath,
  concurrency,
  frameRange,
  muted: true,
  ...(browserExecutable ? { browserExecutable } : {}),
  chromiumOptions,
  timeoutInMilliseconds: 180000,
  onBrowserLog: (log) => {
    if (log.type === "error") console.error("[browser:error]", log.text);
  },
  onProgress: ({ renderedFrames, encodedFrames, progress }) => {
    const now = Date.now();
    if (now - lastLog > 8000 || renderedFrames === composition.durationInFrames) {
      lastLog = now;
      const elapsed = (now - tRender) / 1000;
      const fps = renderedFrames / Math.max(elapsed, 0.1);
      const eta = fps > 0.05 ? (composition.durationInFrames - renderedFrames) / fps : 0;
      console.log(
        `progress ${(progress * 100).toFixed(1)}% | rendered ${renderedFrames}/${composition.durationInFrames} | encoded ${encodedFrames} | ${fps.toFixed(2)} fps | elapsed ${elapsed.toFixed(0)}s | ETA ${eta.toFixed(0)}s`
      );
    }
  },
});

console.log(`DONE in ${((Date.now() - tRender) / 1000).toFixed(1)}s -> ${outPath}`);
