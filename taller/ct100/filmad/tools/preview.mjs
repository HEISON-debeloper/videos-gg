/* cuadros sueltos a tamaño final: node preview.mjs "<query>" t1 t2 ...  (t en segundos, o id+desfase: s05+3.2) */
import { serve, launch } from './lib.mjs';
import fs from 'fs';
const [query, ...times] = process.argv.slice(2);
const { srv, port } = await serve(); const VQ = /(^|&)v=1/.test(query || ""); const { browser, page, errs } = await launch(VQ ? 1080 : 1920, VQ ? 1920 : 1080);
await page.goto(`http://127.0.0.1:${port}/ct100filmad/index.html?${query || ''}`);
await page.evaluate(() => window.film.ready);
const info = await page.evaluate(() => ({ total: film.total, scenes: film.scenes }));
if (!times.length) { console.log(JSON.stringify(info, null, 0)); }
const cdp = await page.context().newCDPSession(page);
for (const tk of times) {
  let t; const m = tk.match(/^(s\d\d)([+-][\d.]+)?$/);
  if (m) { const s = info.scenes.find((x) => x.id === m[1]); t = s.a0 + (m[2] ? +m[2] : 0); } else t = +tk;
  const t0 = Date.now();
  const r = await page.evaluate((t) => film.seek(t, true), t);
  const t1 = Date.now();
  const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true });
  const f = `/home/claude/ct100/filmad/out/prev_${tk.replace(/[^\w.]/g, '_')}.jpg`;
  fs.writeFileSync(f, Buffer.from(shot.data, 'base64'));
  console.log(tk, 't=' + t.toFixed(2), 'render', t1 - t0, 'ms, captura', Date.now() - t1, 'ms →', f);
}
if (errs.length) console.log('ERRORES:\n' + [...new Set(errs)].join('\n'));
await browser.close(); srv.close();
