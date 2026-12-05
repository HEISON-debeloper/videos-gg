import { serve, launch } from '/home/claude/motor3d/filmc/tools/lib.mjs';
const [q, out] = process.argv.slice(2);
const { srv, port } = await serve(); const { browser, page } = await launch(1920, 1080);
await page.goto(`http://127.0.0.1:${port}/gancho/g.html?q=${encodeURIComponent(q)}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150);
await page.screenshot({ path: out, omitBackground: true }); await browser.close(); srv.close();
