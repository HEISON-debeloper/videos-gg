import { serve, launch } from '/home/claude/ct100/film/tools/lib.mjs';
const { srv, port } = await serve(); const { browser, page } = await launch();
await page.goto(`http://127.0.0.1:${port}/ct100film/index.html`); await page.evaluate(() => window.film.ready);
for (const t of [150, 175, 183, 186, 190]) {
  console.log(t, await page.evaluate((t) => { film.seek(t, true); const M = window.M3D; const vis = M.parts.filter((p) => p.root.visible && p.meshes && p.meshes.some((m) => m.material.opacity > 0.05 || !m.material.transparent)).length;
    const c = film.camera ? film.camera.position : null; return JSON.stringify({ vis, cam: c && [c.x, c.y, c.z].map((v) => Math.round(v)), keys: Object.keys(film) }); }, t));
}
await browser.close(); srv.close();
