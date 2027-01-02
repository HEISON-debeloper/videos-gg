/* clip vertical: node tools/clip.mjs t0 t1 salida.mp4 */
import { serve, launch } from './lib.mjs';
import { spawn } from 'child_process';
import { once } from 'events';
const [a, b, out] = process.argv.slice(2);
const { srv, port } = await serve(); const { browser, page } = await launch(process.env.HK ? 1920 : 1080, process.env.HK ? 1080 : 1920);
await page.goto(`http://127.0.0.1:${port}/ct100filmam/index.html?${process.env.HK ? 'hk=1' : 'v=1'}`);
await page.evaluate(() => window.film.ready);
const Q = process.env.Q || '';
if (Q) await page.evaluate(([q, t0, QT]) => {
  const d = document.createElement('div');
  d.innerHTML = '<div id="qq" style="position:absolute;left:60px;right:60px;top:300px;z-index:50;text-align:center;font:800 104px/1.0 \'Barlow Condensed\',sans-serif;color:#fff;text-transform:uppercase;text-shadow:0 6px 24px rgba(0,0,0,.9);text-wrap:balance">' + q.replace(/\*(.+?)\*/g, '<span style="color:#ffb21e">$1</span>') + '</div>';
  document.querySelector('#stage').appendChild(d.firstChild);
  const el = document.getElementById('qq'), sk = window.film.seek;
  window.film.seek = function (t, f, dry) { const r = sk(t, f, dry); const u = t - t0; const a = u < 0.15 ? u / 0.15 : u > QT ? Math.max(0, 1 - (u - QT) / 0.25) : 1; const v = Math.round(Math.max(0, a) * 1000) / 1000; if (el._v !== v) { el._v = v; el.style.opacity = v; const dd = document.getElementById('dats'); if (dd) dd.style.opacity = 1 - v; el.style.transform = 'scale(' + (0.92 + 0.08 * Math.min(1, u / 0.25)) + ')'; return (r || 0) | 2; } return r; };
}, [Q, +a, +(process.env.QT || 2.9)]);
const cdp = await page.context().newCDPSession(page);
const VF = 'scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p';
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', VF, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-g', '60', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', '30', '-video_track_timescale', '30000', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const f0 = Math.round(+a * 30), n = Math.round((+b - +a) * 30); let last = null;
for (let f = 0; f < n; f++) {
  const r = await page.evaluate(([t, force]) => film.seek(t, force), [(f0 + f) / 30, f === 0]);
  if (r || !last) { const s = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true }); last = Buffer.from(s.data, 'base64'); }
  if (!ff.stdin.write(last)) await once(ff.stdin, 'drain');
}
ff.stdin.end(); await once(ff, 'exit'); await browser.close(); srv.close(); console.log('ok', out, n);
