import { serve, launch } from './lib.mjs';
import fs from 'fs';
const { srv, port } = await serve(); const { browser, page } = await launch(800, 600);
const B = `http://127.0.0.1:${port}`;
await page.setContent(`<!DOCTYPE html><html><body><script src="${B}/node_modules/three/build/three.min.js"></script><script src="${B}/site/js/geo.js"></script><script src="${B}/site/js/model1.js"></script><script src="${B}/site/js/model2.js"></script><script src="${B}/site/js/model3.js"></script><script src="${B}/site/js/steps.js"></script></body></html>`, { waitUntil: 'load' });
const r = await page.evaluate(() => M3D.parts.map((p) => ({ id: p.id, n: p.n, ref: p.ref, q: p.q, fig: p.fig, sys: p.sys, note: p.note || '', tq: p.tq || '' })));
fs.writeFileSync('/home/claude/manual/modelo.json', JSON.stringify(r, null, 0));
console.log(r.length, 'piezas');
await browser.close(); srv.close();
