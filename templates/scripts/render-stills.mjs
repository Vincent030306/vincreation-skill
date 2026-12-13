// Portable still verifier for VinCreation Skill (renders key beat frames for visual inspection).
// Usage:
//   node scripts/render-stills.mjs <CompositionId> <outPrefix> <f1,f2,f3...> [scale=0.5]
// Example:
//   node scripts/render-stills.mjs MyStoryShort out/stills/v3_ 10,120,565,1090,1680,2895 0.5
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmpDir = process.env.REMOTION_TMP || path.join(os.tmpdir(), "remotion-tmp");
fs.mkdirSync(tmpDir, { recursive: true });
process.env.TEMP = process.env.TMP = tmpDir;

import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [compId, prefix, framesArg, scale = "0.5"] = process.argv.slice(2);
if (!compId || !prefix || !framesArg) {
  console.error("Usage: node scripts/render-stills.mjs <CompositionId> <outPrefix> <f1,f2,...> [scale=0.5]");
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

fs.mkdirSync(path.dirname(path.resolve(prefix + "0.jpg")), { recursive: true });

const browserExecutable = detectChrome();
const chromiumOptions = { gl: process.env.REMOTION_GL || "angle" };
const entryPoint = path.resolve(process.env.REMOTION_ENTRY || "src/index.ts");
const publicDir = fs.existsSync(path.resolve("public")) ? path.resolve("public") : undefined;

const serveUrl = await bundle({ entryPoint, ...(publicDir ? { publicDir } : {}) });
const composition = await selectComposition({
  serveUrl,
  id: compId,
  ...(browserExecutable ? { browserExecutable } : {}),
  chromiumOptions,
});

const onBrowserLog = (l) => {
  if (l.type === "error") console.error(`[browser:${l.type}]`, l.text);
};

for (const f of framesArg.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: `${prefix}${f}.jpg`,
    imageFormat: "jpeg",
    jpegQuality: 88,
    scale: Number(scale),
    ...(browserExecutable ? { browserExecutable } : {}),
    chromiumOptions,
    timeoutInMilliseconds: 180000,
    onBrowserLog,
  });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
