import { serve, launch } from './lib.mjs';
const { srv, port } = await serve(); const { browser, page, errs } = await launch(800, 600);
await page.setContent(`<!DOCTYPE html><html><body><script src="http://127.0.0.1:${port}/node_modules/three/build/three.min.js"></script>
<script src="http://127.0.0.1:${port}/site/js/geo.js"></script><script src="http://127.0.0.1:${port}/site/js/model1.js"></script><script src="http://127.0.0.1:${port}/site/js/model2.js"></script><script src="http://127.0.0.1:${port}/site/js/model3.js"></script><script src="http://127.0.0.1:${port}/site/js/steps.js"></script></body></html>`, { waitUntil: 'load' });
const r = await page.evaluate(() => { const M = M3D; const stepOf = {}; M.STEPS.forEach((s, i) => s.ids.forEach((id) => (stepOf[id] = i))); M.setTheta(0);
  const g = new THREE.Group(); M.parts.forEach((p) => g.add(p.root)); g.updateMatrixWorld(true);
  return M.parts.map((p) => { const b = new THREE.Box3().setFromObject(p.root); const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); return [stepOf[p.id], p.id, p.ex.map((v) => Math.round(v)).join(','), p.rm.map((v) => Math.round(v)).join(','), [c.x, c.y, c.z].map((v) => Math.round(v)).join(','), [s.x, s.y, s.z].map((v) => Math.round(v)).join(',')]; }).sort((a, b) => a[0] - b[0]); });
console.log('step id | ex | rm | centro | tamaño'); r.forEach((x) => console.log(x.join(' | ')));
if (errs.length) console.log(errs.join('\n'));
await browser.close(); srv.close();
