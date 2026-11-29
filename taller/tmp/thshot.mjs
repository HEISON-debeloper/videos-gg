import { serve, launch } from '/home/claude/ct100/film/tools/lib.mjs';
const { srv, port } = await serve(); const { browser, page } = await launch(1280, 720);
await page.goto(`http://127.0.0.1:${port}/ct100film/out/thumbc.html`); await page.waitForTimeout(1500);
await page.screenshot({ path: '/home/claude/ct100/film/out/miniatura-nitro-clutch-caja.jpg', type: 'jpeg', quality: 92 });
await browser.close(); srv.close();
