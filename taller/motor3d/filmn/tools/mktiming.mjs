import fs from 'fs';
const t = JSON.parse(fs.readFileSync('/home/claude/motor3d/filmn/audio/timing.json', 'utf8'));
const o = {}; for (const k of Object.keys(t)) o[k] = { dur: t[k].dur, marks: t[k].marks };
fs.writeFileSync('/home/claude/motor3d/filmn/timing.js', 'window.FILM_TIMING = ' + JSON.stringify(o) + ';\n');
console.log('timing.js', Object.keys(o).length, 'clips');
