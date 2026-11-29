import { serve, launch } from '/home/claude/ct100/film/tools/lib.mjs';
const { srv, port } = await serve(); const { browser, page, errs } = await launch();
await page.goto(`http://127.0.0.1:${port}/ct100film/index.html`); await page.waitForTimeout(8000);
console.log(errs.filter(e=>!e.includes('GPU')).join('\n')); await browser.close(); srv.close();
