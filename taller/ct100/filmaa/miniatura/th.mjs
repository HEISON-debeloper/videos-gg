import { serve, launch } from '/home/claude/ct100/filmaa/tools/lib.mjs';
const { srv, port } = await serve(); const { browser, page } = await launch(1280, 720);
await page.goto(`http://127.0.0.1:${port}/ct100filmaa/out/thumb.html`); await page.waitForTimeout(1200);
await page.screenshot({ path: '/home/claude/ct100/filmaa/out/miniatura-carburador-inyeccion.jpg', type: 'jpeg', quality: 93 });
await browser.close(); srv.close();
