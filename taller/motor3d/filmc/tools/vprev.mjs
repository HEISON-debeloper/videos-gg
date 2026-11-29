import { serve, launch } from './lib.mjs';
import fs from 'fs';
const ts = process.argv.slice(2);
const { srv, port } = await serve(); const { browser, page, errs } = await launch(1080, 1920);
await page.goto(`http://127.0.0.1:${port}/filmc/index.html?v=1`);
await page.evaluate(() => window.film.ready);
for (const t of ts) { await page.evaluate((t) => film.seek(+t, true), t); await page.screenshot({ path: `/tmp/vp_${t}.jpg`, type: 'jpeg', quality: 85 }); }
console.log(errs.filter((e) => !/GPU stall|404/.test(e)).join('\n'));
await browser.close(); srv.close();
