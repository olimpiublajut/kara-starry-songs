import { chromium } from 'playwright';
const jobs = JSON.parse(process.argv[2]);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
for (const j of jobs) {
  const q = new URLSearchParams({ f: j.f, t: JSON.stringify(j.t), x: j.x, y: j.y, s: j.s });
  await p.goto('file:///home/claude/thumbs/thumb.html?' + q); await p.waitForFunction(() => window.done === true, null, { timeout: 15000 });
  await p.screenshot({ path: j.out, type: 'jpeg', quality: 90 });
}
await b.close();
