/* clip vertical: node tools/clip.mjs t0 t1 salida.mp4 */
import { serve, launch } from './lib.mjs';
import { spawn } from 'child_process';
import { once } from 'events';
const [a, b, out] = process.argv.slice(2);
const { srv, port } = await serve(); const { browser, page } = await launch(1080, 1920);
await page.goto(`http://127.0.0.1:${port}/ct100filml/index.html?v=1`);
await page.evaluate(() => window.film.ready);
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
