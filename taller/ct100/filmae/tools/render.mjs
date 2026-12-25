/* Filma la página: un archivo por escena. Varios procesos pueden correr a la vez; cada uno toma la siguiente escena libre.
   node render.mjs [ids separados por coma]  */
import { serve, launch } from './lib.mjs';
import { spawn } from 'child_process';
import { once } from 'events';
import fs from 'fs';
const DIR = '/home/claude/ct100/filmae/out/scenes';
fs.mkdirSync(DIR, { recursive: true });
const only = process.argv[2] ? new Set(process.argv[2].split(',')) : null;
const tag = 'w' + process.pid;
const log = (m) => { fs.appendFileSync(DIR + '/render.log', new Date().toISOString().slice(11, 19) + ' ' + tag + ' ' + m + '\n'); };
const { srv, port } = await serve();
const { browser, page, errs } = await launch();
await page.goto(`http://127.0.0.1:${port}/ct100filmae/index.html`);
await page.evaluate(() => window.film.ready);
const info = await page.evaluate(() => ({ total: film.total, scenes: film.scenes }));
const cdp = await page.context().newCDPSession(page);
const VF = 'scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p';
for (const s of info.scenes) {
  if (only && !only.has(s.id)) continue;
  const fin = `${DIR}/${s.id}.mp4`, tmp = `${DIR}/${s.id}.${tag}.part.mp4`, lock = `${DIR}/${s.id}.lock`;
  if (fs.existsSync(fin)) continue;
  try { fs.mkdirSync(lock); } catch (e) { continue; }
  const f0 = Math.round(s.t0 * 30), n = Math.round((s.t1 - s.t0) * 30);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', VF, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-g', '60', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', '30', '-video_track_timescale', '30000', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  let code = null; ff.on('exit', (c) => { code = c; });
  let last = null, uniq = 0; const t0 = Date.now();
  for (let f = 0; f < n; f++) {
    const r = await page.evaluate(([t, force]) => film.seek(t, force), [(f0 + f) / 30, f === 0]);
    if (r || !last) { const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true }); last = Buffer.from(shot.data, 'base64'); uniq++; }
    if (code !== null) break;
    if (!ff.stdin.write(last)) await once(ff.stdin, 'drain');
    if (f % 150 === 149) log(`${s.id} ${f + 1}/${n} (${uniq} dibujados)`);
  }
  ff.stdin.end();
  if (code === null) await once(ff, 'exit');
  if (code === 0) { fs.renameSync(tmp, fin); log(`${s.id} listo: ${n} cuadros, ${uniq} dibujados, ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
  else { log(`${s.id} FALLÓ (ffmpeg ${code})`); try { fs.unlinkSync(tmp); } catch (e) {} }
  fs.rmdirSync(lock);
}
const bad = [...new Set(errs)].filter((e) => !/GPU stall|404/.test(e));
if (bad.length) log('errores de página: ' + bad.join(' | '));
log('fin');
await browser.close(); srv.close();
