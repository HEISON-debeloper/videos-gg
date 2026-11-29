/* geo.js: materiales y constructores de geometría.
   Unidades: milímetros. Ejes del motor: X = izquierda(-)/derecha(+), Y = arriba, Z = frente(+). */
(function () {
  'use strict';
  const T = THREE;
  const M = (window.M3D = { parts: [], byId: {}, kin: [], mats: {}, ang: {}, subEx: [] });

  /* ---------- textura de ruido para fundición ---------- */
  function noiseCanvas(size, cells, octaves, lo, hi) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const layers = [];
    let n = cells;
    for (let o = 0; o < octaves; o++) {
      const g = new Float32Array(n * n);
      for (let i = 0; i < g.length; i++) g[i] = Math.random();
      layers.push({ n, g });
      n *= 2;
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let v = 0, amp = 1, tot = 0;
        for (const L of layers) {
          const fx = (x / size) * L.n, fy = (y / size) * L.n;
          const x0 = Math.floor(fx), y0 = Math.floor(fy);
          const tx = fx - x0, ty = fy - y0;
          const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
          const a = L.g[(y0 % L.n) * L.n + (x0 % L.n)];
          const b = L.g[(y0 % L.n) * L.n + ((x0 + 1) % L.n)];
          const c2 = L.g[((y0 + 1) % L.n) * L.n + (x0 % L.n)];
          const d = L.g[((y0 + 1) % L.n) * L.n + ((x0 + 1) % L.n)];
          v += amp * (a + (b - a) * sx + (c2 - a) * sy + (a - b - c2 + d) * sx * sy);
          tot += amp;
          amp *= 0.7;
        }
        v = lo + (hi - lo) * (v / tot);
        const k = (y * size + x) * 4;
        const g8 = Math.max(0, Math.min(255, Math.round(v * 255)));
        img.data[k] = img.data[k + 1] = img.data[k + 2] = g8;
        img.data[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
  const texOf = (cv) => { const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  /* grano fino para el relieve y variación suave para la rugosidad */
  const bumpTex = texOf(noiseCanvas(256, 48, 3, 0, 1));
  const roughTex = texOf(noiseCanvas(256, 12, 4, 0.74, 1));

  const mk = (o) => new T.MeshStandardMaterial(o);
  M.mats = {
    cast: mk({ color: 0xa9adb2, metalness: 0.92, roughness: 0.62, roughnessMap: roughTex, bumpMap: bumpTex, bumpScale: 0.07 }),
    castDark: mk({ color: 0x33373d, metalness: 0.82, roughness: 0.58, roughnessMap: roughTex, bumpMap: bumpTex, bumpScale: 0.06 }),
    mach: mk({ color: 0xc4c8cd, metalness: 1, roughness: 0.24 }),
    steel: mk({ color: 0x969ba1, metalness: 1, roughness: 0.3 }),
    gear: mk({ color: 0x7d838a, metalness: 1, roughness: 0.36 }),
    bolt: mk({ color: 0xb9bdc2, metalness: 1, roughness: 0.38 }),
    dark: mk({ color: 0x2a2c30, metalness: 0.85, roughness: 0.5 }),
    black: mk({ color: 0x17181a, metalness: 0.1, roughness: 0.7 }),
    rubber: mk({ color: 0x0f1011, metalness: 0, roughness: 0.92 }),
    gasket: mk({ color: 0x5c6a55, metalness: 0, roughness: 0.95 }),
    fric: mk({ color: 0x6a4a31, metalness: 0, roughness: 0.92 }),
    copper: mk({ color: 0xc9773a, metalness: 1, roughness: 0.38 }),
    bronze: mk({ color: 0xb8904d, metalness: 1, roughness: 0.38 }),
    ceramic: mk({ color: 0xf1efe8, metalness: 0, roughness: 0.32 }),
    plastic: mk({ color: 0x3a2f26, metalness: 0, roughness: 0.55 }),
    glass: mk({ color: 0xcfe3ea, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.5 }),
    mark: mk({ color: 0xffb21a, metalness: 0, roughness: 0.5, emissive: 0x7a4a00 })
  };
  Object.keys(M.mats).forEach((k) => (M.mats[k].name = k));

  /* ---------- utilidades de geometría (todas devuelven geometría sin índice, sólo posición) ---------- */
  function raw(g) {
    const q = g.index ? g.toNonIndexed() : g;
    const out = new T.BufferGeometry();
    out.setAttribute('position', q.attributes.position.clone());
    return out;
  }
  function merge() {
    const list = Array.prototype.slice.call(arguments).flat(Infinity).filter(Boolean);
    let n = 0;
    for (const g of list) n += g.attributes.position.array.length;
    const arr = new Float32Array(n);
    let o = 0;
    for (const g of list) {
      arr.set(g.attributes.position.array, o);
      o += g.attributes.position.array.length;
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(arr, 3));
    return out;
  }
  /* normales suavizadas sólo entre caras con ángulo menor al indicado */
  function crease(geo, angleDeg) {
    const cosT = Math.cos(((angleDeg || 38) * Math.PI) / 180);
    const pos = geo.attributes.position.array;
    const nTri = pos.length / 9;
    const fn = new Float32Array(nTri * 3);
    for (let t = 0; t < nTri; t++) {
      const i = t * 9;
      const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], az = pos[i + 5] - pos[i + 2];
      const bx = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1], bz = pos[i + 8] - pos[i + 2];
      fn[t * 3] = ay * bz - az * by;
      fn[t * 3 + 1] = az * bx - ax * bz;
      fn[t * 3 + 2] = ax * by - ay * bx;
    }
    const map = new Map();
    const nV = nTri * 3;
    const keys = new Int32Array(nV);
    for (let v = 0; v < nV; v++) {
      const i = v * 3;
      const k = (Math.round(pos[i] * 40) * 73856093) ^ (Math.round(pos[i + 1] * 40) * 19349663) ^ (Math.round(pos[i + 2] * 40) * 83492791);
      keys[v] = k;
      let l = map.get(k);
      if (!l) { l = []; map.set(k, l); }
      l.push((v / 3) | 0);
    }
    const nor = new Float32Array(pos.length);
    for (let v = 0; v < nV; v++) {
      const t = (v / 3) | 0;
      const nx = fn[t * 3], ny = fn[t * 3 + 1], nz = fn[t * 3 + 2];
      const l1 = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      let sx = 0, sy = 0, sz = 0;
      const l = map.get(keys[v]);
      for (let j = 0; j < l.length; j++) {
        const t2 = l[j];
        const mx = fn[t2 * 3], my = fn[t2 * 3 + 1], mz = fn[t2 * 3 + 2];
        const l2 = Math.sqrt(mx * mx + my * my + mz * mz);
        if (l2 === 0) continue;
        if ((nx * mx + ny * my + nz * mz) / (l1 * l2) >= cosT) { sx += mx; sy += my; sz += mz; }
      }
      let ls = Math.sqrt(sx * sx + sy * sy + sz * sz);
      if (ls === 0) { sx = nx; sy = ny; sz = nz; ls = l1; }
      nor[v * 3] = sx / ls; nor[v * 3 + 1] = sy / ls; nor[v * 3 + 2] = sz / ls;
    }
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    return geo;
  }
  function boxUV(geo, s) {
    const p = geo.attributes.position, n = geo.attributes.normal;
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      let u, v;
      if (ax >= ay && ax >= az) { u = p.getY(i); v = p.getZ(i); }
      else if (ay >= az) { u = p.getX(i); v = p.getZ(i); }
      else { u = p.getX(i); v = p.getY(i); }
      uv[i * 2] = u * s; uv[i * 2 + 1] = v * s;
    }
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  }

  /* primitivas (eje local = +Y, base en el origen) */
  function cyl(r, len, seg, rTop) {
    const g = new T.CylinderGeometry(rTop === undefined ? r : rTop, r, len, seg || 26, 1, false);
    g.translate(0, len / 2, 0);
    return raw(g);
  }
  function ring(ro, ri, len, seg) {
    const s = new T.Shape();
    s.absarc(0, 0, ro, 0, Math.PI * 2, false);
    const h = new T.Path();
    h.absarc(0, 0, ri, 0, Math.PI * 2, true);
    s.holes.push(h);
    const g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: seg || 26 });
    g.rotateX(-Math.PI / 2);
    return raw(g);
  }
  /* invierte el sentido de las caras si el volumen con signo es negativo */
  function fixWinding(g) {
    const p = g.attributes.position.array;
    let vol = 0;
    for (let i = 0; i < p.length; i += 9) {
      vol += p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6]);
    }
    if (vol < 0) {
      for (let i = 0; i < p.length; i += 9) {
        for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; }
      }
    }
    return g;
  }
  function lathe(pts, seg, phiStart, phiLen) {
    const g = new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), seg || 32, phiStart || 0, phiLen === undefined ? Math.PI * 2 : phiLen);
    return fixWinding(raw(g));
  }
  function box(sx, sy, sz) { return raw(new T.BoxGeometry(sx, sy, sz)); }
  function sphere(r, ws, hs) { return raw(new T.SphereGeometry(r, ws || 12, hs || 8)); }
  function torus(R, r, rs, ts, arc) {
    const g = new T.TorusGeometry(R, r, rs || 8, ts || 28, arc || Math.PI * 2);
    g.rotateX(Math.PI / 2);
    return raw(g);
  }
  function spring(R, wire, turns, len) {
    class Helix extends T.Curve {
      getPoint(t, target) {
        const a = t * turns * Math.PI * 2;
        return (target || new T.Vector3()).set(R * Math.cos(a), t * len, R * Math.sin(a));
      }
    }
    return raw(new T.TubeGeometry(new Helix(), Math.max(24, Math.round(turns * 14)), wire, 6, false));
  }
  function tubePath(pts, r, seg) {
    const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], p[2])));
    return raw(new T.TubeGeometry(c, seg || 32, r, 10, false));
  }

  /* orientación y traslación */
  const aX = (g) => { g.rotateZ(-Math.PI / 2); return g; };
  const aZ = (g) => { g.rotateX(Math.PI / 2); return g; };
  const aDir = (g, d) => {
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(d[0], d[1], d[2]).normalize());
    g.applyQuaternion(q);
    return g;
  };
  const tr = (g, x, y, z) => { g.translate(x || 0, y || 0, z || 0); return g; };
  const rotX = (g, a) => { g.rotateX(a); return g; };

  const cX = (r, x0, x1, y, z, seg, r2) => tr(aX(cyl(r, x1 - x0, seg, r2)), x0, y, z);
  const cY = (r, y0, y1, x, z, seg, r2) => tr(cyl(r, y1 - y0, seg, r2), x, y0, z);
  const cZ = (r, z0, z1, x, y, seg, r2) => tr(aZ(cyl(r, z1 - z0, seg, r2)), x, y, z0);
  const cD = (r, len, p, d, seg, r2) => tr(aDir(cyl(r, len, seg, r2), d), p[0], p[1], p[2]);
  const rX = (ro, ri, x0, x1, y, z, seg) => tr(aX(ring(ro, ri, x1 - x0, seg)), x0, y, z);
  const rY = (ro, ri, y0, y1, x, z, seg) => tr(ring(ro, ri, y1 - y0, seg), x, y0, z);
  const rZ = (ro, ri, z0, z1, x, y, seg) => tr(aZ(ring(ro, ri, z1 - z0, seg)), x, y, z0);
  const rD = (ro, ri, len, p, d, seg) => tr(aDir(ring(ro, ri, len, seg), d), p[0], p[1], p[2]);
  const bx = (sx, sy, sz, x, y, z) => tr(box(sx, sy, sz), x, y, z);

  /* formas 2D */
  function shp(pts) {
    const s = new T.Shape();
    pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
    s.closePath();
    return s;
  }
  function pth(pts) {
    const s = new T.Path();
    pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
    s.closePath();
    return s;
  }
  function hole(shape, cx, cy, r) {
    const h = new T.Path();
    h.absarc(cx, cy, r, 0, Math.PI * 2, true);
    shape.holes.push(h);
    return shape;
  }
  function circle(cx, cy, r) {
    const s = new T.Shape();
    s.absarc(cx, cy, r, 0, Math.PI * 2, false);
    return s;
  }
  function arcPts(cx, cy, r, a0, a1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return out;
  }
  function rrectPts(x0, y0, x1, y1, r, n) {
    n = n || 5;
    return [].concat(
      arcPts(x1 - r, y1 - r, r, 0, Math.PI / 2, n),
      arcPts(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, n),
      arcPts(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI, n),
      arcPts(x1 - r, y0 + r, r, 1.5 * Math.PI, 2 * Math.PI, n)
    );
  }
  function splinePts(pts, n, closed) {
    const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], 0)), !!closed, 'centripetal');
    const out = c.getPoints(n || 120).map((v) => [v.x, v.y]);
    if (closed) out.pop();
    return out;
  }
  function polyArea(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a / 2;
  }
  /* desplaza un polígono cerrado: d > 0 hacia adentro */
  function offsetClosed(pts, d) {
    const sgn = polyArea(pts) > 0 ? 1 : -1;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      let e1x = p1[0] - p0[0], e1y = p1[1] - p0[1], e2x = p2[0] - p1[0], e2y = p2[1] - p1[1];
      const l1 = Math.hypot(e1x, e1y) || 1, l2 = Math.hypot(e2x, e2y) || 1;
      e1x /= l1; e1y /= l1; e2x /= l2; e2y /= l2;
      let nx = -e1y - e2y, ny = e1x + e2x;
      const dot = 1 + (e1x * e2x + e1y * e2y);
      const k = Math.min(2.2, 1 / Math.max(0.3, dot));
      out.push([p1[0] + nx * k * d * sgn, p1[1] + ny * k * d * sgn]);
    }
    return out;
  }
  /* polilínea abierta con espesor d hacia la izquierda del avance (d<0: derecha) */
  function thickOpen(pts, d) {
    const n = pts.length, off = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let ex = b[0] - a[0], ey = b[1] - a[1];
      const l = Math.hypot(ex, ey) || 1;
      off.push([pts[i][0] - (ey / l) * d, pts[i][1] + (ex / l) * d]);
    }
    return pts.concat(off.reverse());
  }
  /* envolvente convexa de varios círculos [cx,cy,r] */
  function hullCircles(cs, n) {
    let pts = [];
    cs.forEach((c) => { pts = pts.concat(arcPts(c[0], c[1], c[2], 0, Math.PI * 2, n || 20)); });
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    lo.pop(); up.pop();
    return lo.concat(up);
  }

  /* extrusiones: eX usa coordenadas (z,y); eY usa (x,z) ya convertidas con sXZ; eZ usa (x,y) */
  function extr(shape, depth, bevel, cs) {
    const b = bevel || 0;
    const g = new T.ExtrudeGeometry(shape, {
      depth: depth - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b,
      bevelSegments: b > 0 ? 3 : 0, curveSegments: cs || 20, steps: 1
    });
    if (b) g.translate(0, 0, b);
    return raw(g);
  }
  const eX = (shape, x0, x1, bevel, cs) => { const g = extr(shape, x1 - x0, bevel, cs); g.rotateY(-Math.PI / 2); g.translate(x1, 0, 0); return g; };
  const eY = (shape, y0, y1, bevel, cs) => { const g = extr(shape, y1 - y0, bevel, cs); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g; };
  const eZ = (shape, z0, z1, bevel, cs) => { const g = extr(shape, z1 - z0, bevel, cs); g.translate(0, 0, z0); return g; };
  /* convierte puntos (x,z) del motor al plano de eY */
  const xz = (pts) => pts.map((p) => [p[0], -p[1]]);

  /* engranaje recto: diente 0 hacia +Y. Coordenadas de forma (z,y). */
  function gearPts(Z, m, tip) {
    const rp = (Z * m) / 2, ro = rp + (tip === undefined ? m : tip), rr = rp - 1.2 * m;
    const pa = (2 * Math.PI) / Z;
    const pts = [];
    for (let i = 0; i < Z; i++) {
      const a0 = Math.PI / 2 - i * pa;
      [[rr, 0.31], [rp, 0.22], [ro, 0.11], [ro, -0.11], [rp, -0.22], [rr, -0.31]].forEach((q) => {
        const t = a0 + q[1] * pa;
        pts.push([q[0] * Math.cos(t), q[0] * Math.sin(t)]);
      });
    }
    return pts;
  }
  function gearShape(Z, m, bore, tip) {
    const s = shp(gearPts(Z, m, tip));
    if (bore) hole(s, 0, 0, bore);
    return s;
  }
  const gearX = (Z, m, x0, x1, bore, tip) => eX(gearShape(Z, m, bore, tip), x0, x1, Math.min(0.5, (x1 - x0) / 6));
  /* piñón de cadena: valle 0 hacia +Y */
  function sprocketShape(Z, rp, rollerR, bore, tipH) {
    const pa = (2 * Math.PI) / Z, rv = rp - rollerR, rt = rp + (tipH || rollerR * 0.9);
    const pts = [];
    for (let i = 0; i < Z; i++) {
      const a0 = Math.PI / 2 - i * pa;
      [[rv, 0], [rv + rollerR * 0.35, -0.2], [rp + rollerR * 0.2, -0.33], [rt, -0.44], [rt, -0.56], [rp + rollerR * 0.2, -0.67], [rv + rollerR * 0.35, -0.8]].forEach((q) => {
        const t = a0 + q[1] * pa;
        pts.push([q[0] * Math.cos(t), q[0] * Math.sin(t)]);
      });
    }
    const s = shp(pts);
    if (bore) hole(s, 0, 0, bore);
    return s;
  }

  /* tornillería: eje local +Y, origen bajo la cabeza, vástago hacia -Y */
  function boltG(d, len, kind) {
    const parts = [tr(cyl(d / 2, len, 10), 0, -len, 0)];
    if (kind === 'allen') parts.push(cyl(d * 0.8, d, 14));
    else if (kind === 'pan') { parts.push(cyl(d * 0.95, d * 0.5, 14, d * 0.7)); parts.push(tr(box(d * 1.3, d * 0.2, d * 0.22), 0, d * 0.5, 0)); }
    else if (kind === 'hex') parts.push(cyl(d * 0.92, d * 0.65, 6));
    else if (kind === 'cap') { parts.push(cyl(d * 0.95, d * 1.1, 6)); parts.push(tr(sphere(d * 0.78, 12, 8), 0, d * 1.05, 0)); parts.push(cyl(d * 1.15, d * 0.2, 16)); }
    else { parts.push(cyl(d * 1.08, d * 0.22, 16)); parts.push(tr(cyl(d * 0.8, d * 0.62, 6), 0, d * 0.22, 0)); }
    return merge(parts);
  }
  /* varias copias de un tornillo: pts = [[x,y,z],...] (punto bajo la cabeza), dir = hacia la cabeza */
  function bolts(pts, dir, d, len, kind) {
    return merge(pts.map((p) => tr(aDir(boltG(d, len, kind), dir), p[0], p[1], p[2])));
  }
  function nutG(d, h) { return merge(cyl(d * 0.92, h || d * 0.8, 6), cyl(d * 0.55, (h || d * 0.8) + 0.4, 12)); }
  function bearing(od, id, w) {
    const ro = od / 2, ri = id / 2, t = ro - ri;
    const parts = [ring(ro, ro - t * 0.3, w, 28), ring(ri + t * 0.3, ri, w, 28)];
    const n = 8, rm = (ro + ri) / 2, rb = t * 0.23;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      parts.push(tr(sphere(rb, 10, 8), rm * Math.cos(a), w / 2, rm * Math.sin(a)));
    }
    parts.push(tr(ring(rm + rb * 0.55, rm - rb * 0.55, w * 0.3, 24), 0, w * 0.35, 0));
    return merge(parts);
  }
  const bearingX = (od, id, x0, x1, y, z) => tr(aX(bearing(od, id, x1 - x0)), x0, y, z);

  /* malla final */
  function mesh(geo, mat, creaseDeg) {
    if (typeof mat === 'string') mat = M.mats[mat];
    crease(geo, creaseDeg);
    if (mat.bumpMap) boxUV(geo, 0.02);
    const m = new T.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  M.G = { T, raw, merge, crease, cyl, ring, lathe, box, sphere, torus, spring, tubePath, aX, aZ, aDir, tr, rotX,
    cX, cY, cZ, cD, rX, rY, rZ, rD, bx, shp, pth, hole, circle, arcPts, rrectPts, splinePts, polyArea, offsetClosed, thickOpen, hullCircles,
    extr, eX, eY, eZ, xz, gearPts, gearShape, gearX, fixWinding, sprocketShape, boltG, bolts, nutG, bearing, bearingX, mesh };
})();
