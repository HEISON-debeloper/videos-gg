import { serve, launch } from '/home/claude/motor3d/filmc/tools/lib.mjs';
import fs from 'fs';
const list = JSON.parse(fs.readFileSync(process.argv[2]));
const { srv, port } = await serve(); const { browser, page } = await launch(1080, 1920);
for (const s of list) {
  await page.goto(`http://127.0.0.1:${port}/historias/ov.html?p=${encodeURIComponent(s.pill)}&t=${encodeURIComponent(s.title)}`);
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150);
  await page.screenshot({ path: `/home/claude/motor3d/historias/ov_${s.id}.png`, omitBackground: true });
}
await browser.close(); srv.close();
