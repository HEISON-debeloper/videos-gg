import { serve, launch } from '/home/claude/motor3d/filmc/tools/lib.mjs';
import { spawn } from 'child_process'; import { once } from 'events';
const v = process.argv[2] === 'v'; const W = v ? 1080 : 1920, H = v ? 1920 : 1080; const out = process.argv[3];
const { srv, port } = await serve(); const { browser, page } = await launch(W, H);
await page.goto(`http://127.0.0.1:${port}/intro/intro.html?v=${v ? 1 : 0}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
const VF = 'scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p';
const ff = spawn('ffmpeg', ['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf',VF,'-c:v','libx264','-preset','veryfast','-crf','18','-g','60','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-r','30','-video_track_timescale','30000',out], { stdio: ['pipe','inherit','inherit'] });
const cdp = await page.context().newCDPSession(page);
for (let f = 0; f < 90; f++) { await page.evaluate((t) => window.seek(t), f / 30); const s = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); if (!ff.stdin.write(Buffer.from(s.data, 'base64'))) await once(ff.stdin, 'drain'); }
ff.stdin.end(); await once(ff, 'exit'); await browser.close(); srv.close(); console.log('ok', out);
