const F = require('../script.js'), TL = require('../out/timeline.json'), TM = require('../audio/timing.json');
const out = [];
F.scenes.forEach((s) => {
  const S = TL.scenes.find((x) => x.id === s.id), tm = TM[s.id];
  const anc = [[0, 0]].concat(Object.keys(s.marks).map((k) => [s.marks[k], tm.marks[k]]).filter((a) => a[1] !== undefined)).concat([[s.len, tm.dur - 0.3]]).sort((a, b) => a[0] - b[0]);
  const tAt = (c) => { for (let i = 1; i < anc.length; i++) if (c <= anc[i][0]) { const [c0, t0] = anc[i - 1], [c1, t1] = anc[i]; return t0 + (t1 - t0) * ((c - c0) / Math.max(1, c1 - c0)); } return tm.dur; };
  let plain = ''; s.text.split(/(\{[a-z]\})/).forEach((g) => { if (!/^\{[a-z]\}$/.test(g)) plain += g; });
  plain = plain.replace('Bóxer C T cien', 'Boxer      CT100').replace(/C D I/g, '  CDI');
  const words = []; const re = /\S+/g; let m; while ((m = re.exec(plain))) words.push([m[0], m.index]);
  let chunk = [];
  const flush = () => { if (!chunk.length) return; const a = chunk[0][1], b = chunk[chunk.length - 1][1] + chunk[chunk.length - 1][0].length;
    let txt = chunk.map((w) => w[0]).join(' ').replace('Bóxer C T cien', 'Boxer CT100').replace(/C D I/g, 'CDI');
    out.push([+(S.a0 + tAt(a)).toFixed(2), +(S.a0 + tAt(b) + 0.25).toFixed(2), txt]); chunk = []; };
  words.forEach((w) => { chunk.push(w); if (chunk.length >= 6 || /[.,:;]$/.test(w[0]) && chunk.length >= 3) flush(); });
  flush();
});
for (let i = 0; i < out.length - 1; i++) if (out[i][1] > out[i + 1][0]) out[i][1] = out[i + 1][0];
require('fs').writeFileSync(__dirname + '/../caps.js', 'window.FILM_CAPS=' + JSON.stringify(out) + ';\n');
console.log(out.length, out.slice(0, 3));
