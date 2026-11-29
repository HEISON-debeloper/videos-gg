/* cuenta cuántos cuadros distintos hay que dibujar en cada escena (sin dibujar nada) */
import { serve, launch } from './lib.mjs';
const { srv, port } = await serve(); const { browser, page, errs } = await launch();
await page.goto(`http://127.0.0.1:${port}/filmc/index.html?sh=0&aa=0`);
await page.evaluate(() => window.film.ready);
const r = await page.evaluate(() => { const out = []; let tot3 = 0, totH = 0, tot = 0; for (const s of film.scenes) { const f0 = Math.round(s.t0 * 30), n = Math.round((s.t1 - s.t0) * 30); let c3 = 0, cu = 0; for (let f = 0; f < n; f++) { const r = film.seek((f0 + f) / 30, f === 0, true); if (r & 1) c3++; if (r) cu++; } out.push([s.id, n, c3, cu]); tot3 += c3; totH += cu; tot += n; } return { out, tot, tot3, totH, total: film.total }; });
console.log('escena cuadros 3D-nuevos capturas'); r.out.forEach((x) => console.log(x.join('\t')));
console.log('total', r.tot, 'cuadros;', r.tot3, 'renders 3D;', r.totH, 'capturas; duración', r.total.toFixed(2), 's');
if (errs.length) console.log([...new Set(errs)].filter((e) => !/GPU stall|404/.test(e)).join('\n'));
await browser.close(); srv.close();
