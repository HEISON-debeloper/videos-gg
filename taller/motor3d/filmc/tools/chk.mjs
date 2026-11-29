import { serve, launch } from '/home/claude/motor3d/filmc/tools/lib.mjs';
const { srv, port } = await serve(); const { browser, page } = await launch();
await page.goto(`http://127.0.0.1:${port}/filmc/index.html`);
await page.evaluate(() => window.film.ready);
console.log(await page.evaluate(() => {
  const T = THREE, bad = [];
  window.M3D.parts.forEach((p) => { const b = new T.Box3().setFromObject(p.root); if (![b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].every(Number.isFinite)) bad.push(p.id); });
  film.seek(8, true);
  return JSON.stringify({ bad, n: window.M3D.parts.length });
}));
await browser.close(); srv.close();
