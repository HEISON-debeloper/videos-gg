import { serve, launch } from './lib.mjs';
import fs from 'fs';
const { srv, port } = await serve(); const { browser, page } = await launch(640, 360);
await page.goto(`http://127.0.0.1:${port}/ct100filmab/index.html?sh=0&fx=0`);
await page.evaluate(() => window.film.ready);
const info = await page.evaluate(() => ({ total: film.total, scenes: film.scenes, cards: film.cards }));
fs.writeFileSync('/home/claude/ct100/filmab/out/timeline.json', JSON.stringify(info, null, 1));
console.log('total', info.total.toFixed(3), 'escenas', info.scenes.length, 'rótulos', info.cards.length);
await browser.close(); srv.close();
