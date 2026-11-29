import { serve, launch } from '/home/claude/motor3d/film/tools/lib.mjs';
const { srv, port } = await serve(); const { browser, page } = await launch(1400, 875);
await page.route('**/cdn.jsdelivr.net/npm/three@0.147.0/**', (r) => { const u = r.request().url().split('three@0.147.0/')[1]; r.fulfill({ path: '/home/claude/motor3d/node_modules/three/' + u }); });
await page.goto(`http://127.0.0.1:${port}/ct100/index.html`);
await page.waitForTimeout(6000);
await page.waitForTimeout(500);
const url = await page.evaluate(() => { M3D.app.render(); return M3D.app.renderer.domElement.toDataURL('image/png'); });
(await import('fs')).writeFileSync('/tmp/cv.png', Buffer.from(url.split(',')[1], 'base64'));
await browser.close(); srv.close();
