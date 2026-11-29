import { serve, launch } from './lib.mjs';
const { srv, port } = await serve();
const variants = process.argv.slice(2);
for (const q of variants) {
  const { browser, page } = await launch();
  await page.goto(`http://127.0.0.1:${port}/filmc/index.html?${q}`);
  await page.evaluate(() => window.film.ready);
  const info = await page.evaluate(() => film.scenes);
  const cdp = await page.context().newCDPSession(page);
  const T = { opaco: 6, rayosx: 14.5, medio: info.find((s) => s.id === 's11').a0 + 12.6, vacio: info.find((s) => s.id === 's09').a0 + 3.2 };
  const out = [];
  for (const [name, t] of Object.entries(T)) {
    await page.evaluate((t) => film.seek(t, true), t); await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true });
    const t0 = Date.now(); const N = 4; let bytes = 0;
    for (let i = 0; i < N; i++) { await page.evaluate((t) => film.seek(t, true), t + i / 30); const s = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true }); bytes += s.data.length; }
    out.push(name + ' ' + Math.round((Date.now() - t0) / N) + ' ms');
  }
  console.log((q || '(actual)').padEnd(22), out.join(' | '));
  await browser.close();
}
srv.close();
