// Store screenshots (DECISIONS #159): drives headless Chrome over the DevTools protocol (no Puppeteer needed).
// Serve dist first (the preview server on :8752 serves a copy of dist). Usage:
//   node native/tools/store-shots.mjs [base=http://localhost:8752]
// Writes native/store/1.4.0/ios/iphone-*.png (1206 × 2622), ipad-*.png (2064 × 2752) and native/store/phone-*.png (1080 × 2160).
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.argv[2] ?? "http://localhost:8752";
const STORE = join(dirname(fileURLToPath(import.meta.url)), "..", "store", "1.4.0");   // a new folder per release: older sets are kept
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9411;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// [file name, hash, optional script run on the page before the shot]
const SHOTS = [
  ["1-home", "#/"],
  ["2-lesson", "#/lesson/1.2", `await sleep(1500);`],
  ["3-mates", "#/mates"],
  ["4-mate", "#/mates/backrank/idea", `await sleep(2500);`],
  ["5-play", "#/play/kesri", `
    [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'White')?.click(); await sleep(2000);
    const tap = s => { const el = document.querySelector('[data-sq="' + s + '"]'), r = el.getBoundingClientRect(),
      o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, button: 0, isPrimary: true };
      el.dispatchEvent(new PointerEvent('pointerdown', o)); window.dispatchEvent(new PointerEvent('pointerup', o)); };
    tap('e2'); await sleep(200); tap('e4'); await sleep(5000);
    tap('g1'); await sleep(200); tap('f3'); await sleep(5000);`],
  ["6-endgames", "#/endgames"],
];
const SIZES = [
  { prefix: "ios/iphone-", w: 402, h: 874, dpr: 3, mobile: true },     // 1206 × 2622
  { prefix: "ios/ipad-", w: 1032, h: 1376, dpr: 2, mobile: true },     // 2064 × 2752
  { prefix: "phone-", w: 400, h: 800, dpr: 2.7, mobile: true, only: 5 }, // 1080 × 2160, Play takes up to 8
];

const profile = mkdtempSync(join(tmpdir(), "scc-shots-"));
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let ws, id = 0; const wait = new Map();
const send = (method, params = {}) => new Promise(res => { const i = ++id; wait.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
try {
  let list; for (let i = 0; i < 50 && !list; i++) { try { list = await (await fetch(`http://localhost:${PORT}/json`)).json(); } catch { await sleep(200); } }
  ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d.result ?? d); wait.delete(d.id); } };
  await send("Page.enable"); await send("Runtime.enable");
  for (const sz of SIZES) {
    await send("Emulation.setDeviceMetricsOverride", { width: sz.w, height: sz.h, deviceScaleFactor: sz.dpr, mobile: sz.mobile });
    for (const [name, hash, script] of SHOTS.slice(0, sz.only ?? SHOTS.length)) {
      // a fresh page each time: preview mode (?look=) unlocks everything and saves nothing
      await send("Page.navigate", { url: `${BASE}/?look=junior&lang=en&shots=1#/settings` }); await sleep(2500);
      // Epic pieces for the store pictures (the app's default stays Classic), then go to the screen in the same page
      await send("Runtime.evaluate", { expression: `(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms));
        [...document.querySelectorAll('button,[role=radio],label')].find(x => /^\\s*Epic\\s*$/.test(x.innerText))?.click(); await sleep(400);
        location.hash = '${hash}'; await sleep(2500);
        document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager');
        document.querySelector('.livepill, [data-music]')?.remove?.();
        ${script ?? ""} await sleep(600); })()`, awaitPromise: true });
      const shot = await send("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(STORE, `${sz.prefix}${name}.png`), Buffer.from(shot.data, "base64"));
      console.log("wrote", `${sz.prefix}${name}.png`);
    }
  }
} finally { ws?.close(); chrome.kill(); }
