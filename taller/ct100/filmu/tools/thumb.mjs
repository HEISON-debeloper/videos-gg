/* miniatura de YouTube: node tools/thumb.mjs t salida.jpg */
import { serve, launch } from './lib.mjs';
import fs from 'fs';
const [t, out] = process.argv.slice(2);
const { srv, port } = await serve(); const { browser, page, errs } = await launch();
await page.goto(`http://127.0.0.1:${port}/ct100filmu/index.html`);
await page.evaluate(() => window.film.ready);
await page.evaluate((t) => film.seek(+t, true), t);
await page.evaluate(() => {
  ['hud','title','endc','scrim','banner','fade'].forEach((i) => { const e = document.getElementById(i); if (e) e.style.display = 'none'; });
  const d = document.createElement('div');
  d.innerHTML = `<style>
  #th{position:fixed;inset:0;z-index:99;font-family:var(--font-d);pointer-events:none}
  #th .sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,10,14,.92) 0%,rgba(8,10,14,.75) 36%,rgba(8,10,14,0) 62%)}
  #th .t{position:absolute;left:80px;top:150px;width:900px;color:#fff;text-transform:uppercase}
  #th .k{font:700 54px/1 var(--font-d);letter-spacing:.06em;color:#ffb21e}
  #th .h{font:800 170px/.88 var(--font-d);margin-top:22px;letter-spacing:-.01em}
  #th .h i{font-style:normal;color:#ffb21e}
  #th .s{display:inline-block;margin-top:44px;padding:14px 26px;background:#ffb21e;color:#111;font:800 64px/1 var(--font-d);letter-spacing:.03em}
  #th .b{position:absolute;right:60px;bottom:50px;padding:10px 22px;border:4px solid #fff;color:#fff;font:800 58px/1 var(--font-d);background:rgba(8,10,14,.55)}
  </style><div id="th"><div class="sh"></div><div class="t"><div class="k">Moto usada · antes de pagar</div>
  <div class="h">¿46.000 km?<br><i>¿La compro?</i></div><div class="s">Revisa esto primero</div></div><div class="b">3D</div></div>`;
  document.body.appendChild(d);
});
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 300));
const cdp = await page.context().newCDPSession(page);
const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync('/tmp/thumb_full.png', Buffer.from(shot.data, 'base64'));
if (errs.length) console.log('ERRORES:\n' + [...new Set(errs)].join('\n'));
await browser.close(); srv.close();
