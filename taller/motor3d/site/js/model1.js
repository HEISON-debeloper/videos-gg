/* model1.js: base del modelo, carcasas, cigüeñal, pistón, cilindro y culata */
(function () {
  'use strict';
  const M = window.M3D, g = M.G, T = g.T;
  const { merge, mesh, cX, cY, cZ, cD, rX, rY, bx, shp, pth, hole, arcPts, rrectPts, splinePts, offsetClosed, thickOpen, hullCircles,
    eX, eY, xz, gearX, sprocketShape, bolts, bearingX, lathe, torus, tubePath, tr, aX, aDir, cyl, ring, box, sphere } = g;
  const D = Math.PI / 180;
  /* Contornos, tornillos y ejes medidos sobre los dibujos del manual de partes de la Nitro 151 R (figuras 4 y 8),
     ya girados al sistema del modelo: Y sigue el eje del cilindro, Z apunta al frente. Medidas en mm. */
const TR = {"caseOut":[[89.1,50.0],[84.0,55.4],[77.7,57.3],[68.6,65.2],[61.6,70.3],[55.4,74.2],[37.9,74.6],[9.1,73.9],[4.6,76.7],[0.9,75.8],[-0.9,73.4],[-24.6,73.4],[-34.2,73.3],[-42.1,73.8],[-48.6,72.8],[-54.3,74.3],[-57.8,81.2],[-63.5,82.8],[-83.9,78.9],[-95.4,74.8],[-101.0,69.6],[-99.5,59.3],[-93.1,44.4],[-84.2,31.5],[-91.7,30.2],[-99.8,39.9],[-104.8,48.9],[-111.4,52.6],[-119.3,51.2],[-121.8,61.8],[-132.8,59.2],[-131.0,49.4],[-138.1,42.9],[-150.9,35.6],[-162.1,30.0],[-166.0,21.9],[-164.7,10.1],[-166.5,3.4],[-170.9,-4.2],[-164.0,-9.1],[-156.3,-33.3],[-152.1,-53.1],[-157.4,-61.4],[-151.7,-67.0],[-149.3,-89.6],[-147.6,-111.0],[-148.6,-121.3],[-144.6,-130.0],[-134.8,-132.6],[-125.5,-128.9],[-120.5,-123.4],[-118.9,-128.3],[-90.8,-126.5],[-62.5,-125.6],[-52.8,-126.2],[-47.3,-122.5],[-28.0,-116.5],[-3.2,-111.1],[7.4,-114.9],[12.8,-109.3],[19.8,-94.1],[28.8,-78.9],[36.9,-70.2],[46.4,-71.8],[54.1,-67.6],[69.3,-58.2],[81.2,-53.5],[85.1,-45.3],[87.8,-36.5],[92.6,-32.0],[97.0,-24.2],[95.2,-12.5],[95.2,2.0],[94.7,13.9],[100.1,22.0],[95.9,27.3],[92.4,38.0]],"caseBolts":{"b70a":[[45.2,38.5],[-39.6,65.5],[-59.2,30.7],[23.3,-47.6],[-31.1,-47.2]],"b40":[[94.0,21.0],[90.6,-25.7],[45.6,-65.3],[6.8,-110.7],[-53.7,-120.2],[-164.8,-2.7],[-151.3,-59.9]],"b70b":[[-110.0,46.4],[-105.9,-98.7]],"b45":[[3.5,73.0]]},"feat":{"cig":[-0.0,0.0],"salida":[-113.5,-30.5],"bal":[62.8,2.0],"arr":[-75.4,61.6],"red":[-52.5,46.3],"tambor":[-56.4,-73.9],"ejeCamb":[-83.1,-89.9],"montF":[79.8,45.4],"montTA":[-155.0,22.5],"montTB":[-136.1,-119.1],"montFB":[74.4,-44.0],"respiro":[-127.0,59.3],"sensor20":[-113.6,-76.3]},"rcOut":[[-116.9,34.9],[-114.2,43.4],[-106.6,48.5],[-99.7,45.0],[-99.0,46.1],[-77.4,51.2],[-74.9,48.5],[-53.7,53.5],[-49.5,57.3],[-44.1,61.9],[-37.1,59.8],[-30.9,55.2],[-7.4,59.4],[-1.6,64.5],[5.2,62.4],[9.8,58.8],[16.8,62.3],[22.4,60.4],[31.4,49.9],[41.4,45.3],[46.9,47.5],[53.1,44.8],[59.2,40.7],[65.7,32.9],[69.3,17.9],[76.2,12.1],[82.3,14.0],[88.5,9.4],[87.1,1.6],[82.2,-3.3],[86.2,-18.2],[85.4,-26.7],[81.7,-36.9],[77.6,-44.9],[70.0,-44.3],[51.2,-53.4],[45.7,-69.6],[42.7,-82.5],[41.2,-89.8],[35.1,-93.6],[23.3,-95.0],[-2.2,-103.3],[-9.7,-111.1],[-18.1,-107.1],[-47.1,-112.5],[-62.6,-113.9],[-68.5,-120.4],[-76.5,-116.2],[-81.4,-107.1],[-85.8,-96.5],[-97.0,-96.4],[-107.7,-108.2],[-108.5,-120.5],[-116.6,-117.8],[-122.1,-118.2],[-129.0,-114.7],[-132.2,-107.0],[-144.3,-105.2],[-155.2,-94.3],[-159.9,-78.7],[-158.6,-68.1],[-160.6,-57.9],[-157.3,-50.1],[-158.2,-36.4],[-153.4,-27.3],[-143.2,-21.2],[-146.9,-13.2],[-146.2,-2.3],[-139.1,-3.0],[-134.2,1.9],[-127.8,18.3],[-120.2,29.4]],"rcB40":[[-108.3,43.0],[83.2,7.9],[75.8,-39.2],[35.5,-87.4],[-11.4,-106.0],[-70.7,-114.9],[-123.5,-112.4],[-153.6,-60.9],[-143.0,-7.1]],"rcB30":[[-42.8,56.6],[-0.2,58.7],[48.1,41.5]],"rcFeat":{"visor":[14.6,-63.0],"bossTras":[-134.1,-84.2],"disco":[-52.7,-9.8],"r1a":[11.5,-0.9],"r1b":[70.4,6.1],"r2a":[13.9,-10.8],"r2b":[67.5,-6.3],"r3a":[16.2,-20.7],"r3b":[64.1,-16.4],"l1a":[-57.0,-90.4],"l1b":[3.1,-78.5],"l2a":[-50.2,-99.3],"l2b":[21.9,-84.1],"bandaA":[-104.1,-34.0],"bandaB":[2.8,-28.1],"lug":[-89.8,43.6],"tapon":[8.2,42.6],"flecha":[45.4,28.1]},"rcR":{"discoExt":63.4,"discoInt":58.9,"visor":13.1,"bossTras":15.0,"base":83.2},"caseCore":[[89.1,50.0],[84.0,55.4],[77.7,57.3],[68.6,65.2],[61.6,70.3],[55.4,74.2],[37.9,74.6],[9.1,73.9],[4.6,76.7],[0.9,75.8],[-0.9,73.4],[-24.6,73.4],[-34.2,73.3],[-42.1,73.8],[-48.6,72.8],[-46.9,66.9],[-46.5,61.0],[-47.3,55.1],[-49.2,49.6],[-52.0,44.6],[-55.7,40.2],[-60.1,36.6],[-65.2,33.8],[-70.7,32.0],[-76.6,31.2],[-82.7,31.5],[-88.8,33.1],[-94.5,35.9],[-99.8,39.9],[-104.8,48.9],[-111.4,52.6],[-119.3,51.2],[-121.8,61.8],[-132.8,59.2],[-131.0,49.4],[-138.1,42.9],[-150.9,35.6],[-162.1,30.0],[-166.0,21.9],[-164.7,10.1],[-166.5,3.4],[-170.9,-4.2],[-164.0,-9.1],[-156.3,-33.3],[-152.1,-53.1],[-157.4,-61.4],[-151.7,-67.0],[-149.3,-89.6],[-147.6,-111.0],[-148.6,-121.3],[-144.6,-130.0],[-134.8,-132.6],[-125.5,-128.9],[-120.5,-123.4],[-118.9,-128.3],[-90.8,-126.5],[-62.5,-125.6],[-52.8,-126.2],[-47.3,-122.5],[-28.0,-116.5],[-3.2,-111.1],[7.4,-114.9],[12.8,-109.3],[19.8,-94.1],[28.8,-78.9],[36.9,-70.2],[46.4,-71.8],[54.1,-67.6],[69.3,-58.2],[81.2,-53.5],[85.1,-45.3],[87.8,-36.5],[92.6,-32.0],[97.0,-24.2],[95.2,-12.5],[95.2,2.0],[94.7,13.9],[100.1,22.0],[95.9,27.3],[92.4,38.0]]};

  /* ---------- medidas y posiciones de ejes (y,z) ---------- */
  const K = (M.K = {
    R: 28.9, ROD: 100, RB: 57.3 / 2, DECK: 81, CYLTOP: 154, HB: 155, HFLOOR: 183, HTOP: 205, SHY: 221,
    CHX: -51,
    /* Como en el dibujo de las carcasas: caja de cambios detrás y más abajo del cigüeñal, balanceador al frente,
       motor de arranque arriba, detrás del cilindro. El cilindro va inclinado 13° hacia adelante (TILT). */
    MS: { y: 1.0, z: -78.7 }, CS: { y: -30.1, z: -112.6 }, DR: { y: -73.9, z: -56.4 }, BA: { y: 2.0, z: 61.97 },
    FC: { y: -69.8, z: -96.1 }, FM: { y: -33.9, z: -55.3 }, SS: { y: -89.9, z: -83.1 }, ST: { y: 59.8, z: -74.9 },
    ID: { y: 40.1, z: -44.8 }, PU: { y: -46, z: 14 }, TILT: 13.3
  });
  K.PIN0 = K.R + K.ROD;
  const { MS, CS, DR, BA, SS, ST, ID } = K;

  /* cadenilla: 86 eslabones de paso 6,35; piñones 16 y 32 dientes */
  (function () {
    const p = 6.35, N = 86, R1 = (16 * p) / (2 * Math.PI), R2 = (32 * p) / (2 * Math.PI);
    const Lf = (C) => { const d = Math.asin((R2 - R1) / C); return R1 * (Math.PI - 2 * d) + R2 * (Math.PI + 2 * d) + 2 * Math.sqrt(C * C - (R2 - R1) * (R2 - R1)); };
    let lo = 150, hi = 260;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (Lf(mid) < N * p) lo = mid; else hi = mid; }
    const C = (lo + hi) / 2, d = Math.asin((R2 - R1) / C), run = Math.sqrt(C * C - (R2 - R1) * (R2 - R1));
    const s1 = R1 * (Math.PI - 2 * d), s2 = s1 + run, s3 = s2 + R2 * (Math.PI + 2 * d), Lt = s3 + run;
    K.chain = { p, N, R1, R2, C, d, run, s1, s2, s3, Lt };
    K.CAMY = C;
    /* posición (y,z) a lo largo del recorrido */
    K.chain.pos = function (s) {
      s = ((s % Lt) + Lt) % Lt;
      const pf = Math.PI / 2 + d, pr = 1.5 * Math.PI - d;
      if (s < s1) { const a = pf + s / R1; return [R1 * Math.cos(a), R1 * Math.sin(a)]; }
      if (s < s2) { const t = (s - s1) / run; const a = [R1 * Math.cos(pr), R1 * Math.sin(pr)], b = [C + R2 * Math.cos(pr), R2 * Math.sin(pr)]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
      if (s < s3) { const a = pr + (s - s2) / R2; return [C + R2 * Math.cos(a), R2 * Math.sin(a)]; }
      const t = (s - s3) / run; const a = [C + R2 * Math.cos(pf), R2 * Math.sin(pf)], b = [R1 * Math.cos(pf), R1 * Math.sin(pf)];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };
    K.PHcs = Math.PI / 2 + d;
    const j = Math.ceil(s2 / p);
    K.PHcam = 1.5 * Math.PI - d + (j * p - s2) / R2;
  })();

  /* ---------- engranajes que engranan entre sí ---------- */
  const GE = (M.GE = {
    balDrive: { y: 0, z: 0, Z: 31 }, bal: { y: BA.y, z: BA.z, Z: 31 }, pump: { y: K.PU.y, z: K.PU.z, Z: 17 },
    prim: { y: 0, z: 0, Z: 21 }, basket: { y: MS.y, z: MS.z, Z: 69 }
  });
  [12, 16, 19, 22, 24].forEach((z, i) => { GE['m' + (i + 1)] = { y: MS.y, z: MS.z, Z: z }; });
  [34, 30, 27, 24, 22].forEach((z, i) => { GE['c' + (i + 1)] = { y: CS.y, z: CS.z, Z: z }; });
  function meshAng(g1, phi1, g2) {
    const beta = Math.atan2(g2.z - g1.z, g2.y - g1.y);
    return beta + Math.PI - Math.PI / g2.Z - (g1.Z / g2.Z) * (phi1 - beta);
  }
  const bump = (u) => (Math.abs(u) >= 1 ? 0 : Math.pow(Math.cos((Math.PI * u) / 2), 2));
  const wrap = (x) => ((((x + 360) % 720) + 720) % 720) - 360;
  M.bump = bump;

  /* ángulo del cigüeñal en radianes; 0 = PMS de compresión */
  M.setTheta = function (th, camTh) {
    const A = M.ang;
    M.theta = th;
    /* camTh: ángulo del eje de levas cuando no está unido al cigüeñal (motor sin piñón de levas) */
    A.crank = th; A.cam = camTh === undefined ? th / 2 : camTh; A.balS = -th;
    A.bal = meshAng(GE.balDrive, th, GE.bal);
    A.pump = meshAng(GE.balDrive, th, GE.pump);
    A.basket = meshAng(GE.prim, th, GE.basket);
    A.main = A.basket;
    for (let i = 1; i <= 5; i++) A['c' + i] = meshAng(GE['m' + i], A.main, GE['c' + i]);
    const s = Math.sin(th), c = Math.cos(th);
    A.pinY = K.R * c + Math.sqrt(K.ROD * K.ROD - K.R * K.R * s * s);
    A.dPist = A.pinY - K.PIN0;
    const deg = (((th / D) % 720) + 720) % 720;
    A.deg = deg;
    const vdeg = camTh === undefined ? deg : ((((2 * camTh) / D) % 720) + 720) % 720;
    A.liftIn = 7.0 * bump(wrap(vdeg - 465) / 118);
    A.liftEx = 6.6 * bump(wrap(vdeg - 255) / 118);
    for (const k of M.kin) { if (k.fn) k.fn(k.o, A, th); else k.o.rotation.x = A[k.key] + k.off; }
  };

  /* ---------- registro de piezas ---------- */
  M.add = function (def) {
    const root = new T.Group();
    root.name = def.id;
    const res = def.build();
    (Array.isArray(res) ? res : [res]).forEach((o) => o && root.add(o));
    const subs = [];
    root.traverse((o) => {
      if (o.isMesh) { o.userData.pid = def.id; o.userData.base = o.material; }
      if (o.userData.sx) subs.push({ o, rest: o.position.clone(), ex: new T.Vector3(o.userData.sx[0], o.userData.sx[1], o.userData.sx[2]) });
    });
    const p = Object.assign({ q: 1, ex: [0, 0, 0] }, def, { root, subs, state: 'in' });
    delete p.build;
    p.exV = new T.Vector3(p.ex[0], p.ex[1], p.ex[2]);
    if (!p.rm) {
      const v = p.exV.clone();
      if (v.length() < 1) v.set(0, 1, 0);
      v.normalize().multiplyScalar(170);
      p.rm = [v.x, v.y, v.z];
    }
    p.rmV = new T.Vector3(p.rm[0], p.rm[1], p.rm[2]);
    M.parts.push(p);
    M.byId[p.id] = p;
    return p;
  };
  M.piv = function (y, z, key, kids, off) {
    const p = new T.Group();
    p.position.set(0, y, z);
    (Array.isArray(kids) ? kids : [kids]).forEach((c) => p.add(c));
    M.kin.push({ o: p, key, off: off || 0 });
    return p;
  };
  M.kfn = function (obj, fn) { M.kin.push({ o: obj, fn }); return obj; };
  const grp = (M.grp = function (kids) { const p = new T.Group(); (Array.isArray(kids) ? kids : [kids]).forEach((c) => p.add(c)); return p; });
  const add = M.add, piv = M.piv, kfn = M.kfn;
  const sx = (o, v) => { o.userData.sx = v; return o; };
  M.sx = sx;

  /* ---------- contornos (z,y) ---------- */
  M.TR = TR; K.TR = TR;
  /* reparte n puntos a distancias iguales sobre un polígono cerrado */
  function resample(pts, n) {
    const L = [0];
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
    const tot = L[pts.length], out = [];
    let k = 0;
    for (let i = 0; i < n; i++) {
      const d = (i / n) * tot;
      while (L[k + 1] < d) k++;
      const p = pts[k], q = pts[(k + 1) % pts.length], u = (d - L[k]) / (L[k + 1] - L[k] || 1);
      out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]);
    }
    return out;
  }
  function inPoly(pt, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function distPoly(pt, poly) {
    let m = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ey = b[1] - a[1];
      const u = Math.max(0, Math.min(1, ((pt[0] - a[0]) * ex + (pt[1] - a[1]) * ey) / (ex * ex + ey * ey || 1)));
      m = Math.min(m, Math.hypot(pt[0] - a[0] - ex * u, pt[1] - a[1] - ey * u));
    }
    return m;
  }
  /* contorno interior para vaciar una pieza de pared d: el exterior suavizado y metido hacia adentro, siempre dentro del original */
  function innerOf(out, d, n) {
    let p = resample(out, n || 160);
    for (let k = 0; k < 6; k++) p = p.map((q, i) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
    p = offsetClosed(p, d);
    let cx = 0, cy = 0;
    out.forEach((q) => { cx += q[0] / out.length; cy += q[1] / out.length; });
    return p.map((q) => { let r = q; for (let k = 0; k < 40 && (!inPoly(r, out) || distPoly(r, out) < d * 0.7); k++) r = [r[0] + (cx - r[0]) * 0.04, r[1] + (cy - r[1]) * 0.04]; return r; });
  }
  K.resample = resample; K.innerOf = innerOf;
  /* cárter: el contorno trazado en la figura 8, con una cuna arriba donde se asienta el motor de arranque */
  /* agranda un contorno donde haga falta para que cubra por completo los piñones que guarda (círculos [z, y, r]) */
  function enclose(out, circles) {
    return resample(out, 240).map((q) => {
      let r = q;
      circles.forEach((c) => {
        const dz = r[0] - c[0], dy = r[1] - c[1], d = Math.hypot(dz, dy) || 1;
        if (d < c[2]) r = [c[0] + (dz / d) * c[2], c[1] + (dy / d) * c[2]];
      });
      return r;
    });
  }
  K.enclose = enclose;
  const OC = (K.outCase = enclose(TR.caseCore, [[0, 0, 56], [MS.z, MS.y, 34], [CS.z, CS.y, 44], [BA.z, BA.y, 38]]));
  const outA = (K.outA = OC), outB = (K.outB = OC);
  const ocIn = innerOf(OC, 5.5, 200);
  /* cubierta de la volante: envuelve la volante, el piñón reductor y la punta del motor de arranque */
  const outLC = (K.outLC = resample(hullCircles([[0, 0, 69], [ID.z, ID.y, 38], [ST.z, ST.y, 21]], 40), 150));
  /* cubierta del clutch: trazada sobre la vista de frente de la figura 4 */
  /* la cubierta del clutch tiene que tapar toda la corona del clutch y los piñones del lado derecho */
  const outRC = (K.outRC = enclose(TR.rcOut, [[MS.z, MS.y, 69], [0, 0, 44], [BA.z, BA.y, 40]]));
  function rimPts(out, n, d, t0) {
    const o2 = offsetClosed(out, -d), res = [];
    for (let i = 0; i < n; i++) res.push(o2[Math.floor(((i + (t0 || 0.5)) / n) * o2.length) % o2.length]);
    return res;
  }
  K.lcB = rimPts(outLC, 9, 5.5, 0.3);
  K.lcLen = [35, 35, 45, 35, 35, 35, 45, 35, 35];
  /* los 12 tornillos de la cubierta del clutch, donde los marca el manual: 9 de 6x40 y 3 de 6x30 */
  K.rcB = TR.rcB40.concat(TR.rcB30);
  K.rcLen = TR.rcB40.map(() => 40).concat(TR.rcB30.map(() => 30));
  K.caseBolts = TR.caseBolts;
  /* borde inferior y superior del cárter en una posición z */
  function yEdge(z, low) {
    let best = low ? Infinity : -Infinity;
    for (let i = 0; i < OC.length; i++) {
      const a = OC[i], b = OC[(i + 1) % OC.length];
      if ((a[0] - z) * (b[0] - z) <= 0 && a[0] !== b[0]) { const y = a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0]); best = low ? Math.min(best, y) : Math.max(best, y); }
    }
    return best;
  }
  K.yLow = (z) => yEdge(z, true);
  K.yTop = (z) => yEdge(z, false);

  /* ================= CARCASAS (figura 8) ================= */
  function deckHalf(sign) {
    const a = sign < 0 ? arcPts(0, 0, 33.5, -90 * D, -270 * D, 18) : arcPts(0, 0, 33.5, -90 * D, 90 * D, 18);
    const pts = [[46 * sign, -56], [0, -56]].concat(a, [[0, 56], [46 * sign, 56]]);
    return eY(shp(xz(pts)), 72, 81);
  }
  /* soportes del motor al chasis y demás resaltes que se ven en el dibujo */
  const MOUNTS = [TR.feat.montF, TR.feat.montTA, TR.feat.montTB, TR.feat.montFB];
  const band = () => { const q = shp(OC); q.holes.push(pth(ocIn)); return q; };
  add({
    id: 'carc_izq', n: 'Carcasa izquierda', ref: 'FJA11210A0B03', fig: 8, sys: 'carc', ex: [-95, 0, 0],
    note: 'Base del armado: aquí se montan cigüeñal, balanceador, caja y selector antes de cerrar.',
    build() {
      const s = shp(OC);
      [[0, 0, 32], [BA.z, BA.y, 17.5], [MS.z, MS.y, 16], [CS.z, CS.y, 23.5], [DR.z, DR.y, 8.5], [SS.z, SS.y, 7.5]].forEach((h) => hole(s, h[0], h[1], h[2]));
      /* piso de la cámara de la volante: sigue la cubierta y deja pasar la punta del motor de arranque */
      const floor = shp(outLC);
      [[0, 0, 33], [ST.z, ST.y, 14.5], [ID.z, ID.y, 5]].forEach((h) => hole(floor, h[0], h[1], h[2]));
      const rim = shp(outLC); rim.holes.push(pth(offsetClosed(outLC, 5)));
      /* alojamiento del piñón de salida: pared curva que rodea la cadena, como en el dibujo */
      const guard = shp(arcPts(CS.z, CS.y, 46, 20 * D, 230 * D, 26).concat(arcPts(CS.z, CS.y, 41.5, 230 * D, 20 * D, 26)));
      const parts = [
        eX(s, -46, -38), eX(band(), -38, 0), deckHalf(-1), eX(floor, -45.6, -38.4),
        rX(38, 32, -38, -31, 0, 0), rX(21, 17.5, -38, -35, BA.y, BA.z), rX(27.5, 23.5, -38, -32, CS.y, CS.z), rX(20, 16, -38, -34, MS.y, MS.z),
        rX(19, 15, -53, -46, CS.y, CS.z), rX(19, 14.5, -50, -36, ST.y, ST.z), rX(9, 5, -50, -46, ID.y, ID.z),
        eX(rim, -62, -46), eX(guard, -58, -46)
      ];
      K.lcB.forEach((p) => parts.push(cX(7.5, -62, -46, p[1], p[0], 14)));
      MOUNTS.forEach((m) => parts.push(rX(10, 5.2, -24, 0, m[1], m[0], 18)));
      K.caseBolts.b40.concat(K.caseBolts.b70b).forEach((p) => parts.push(cX(6.5, -46, -30, p[1], p[0], 12)));
      return mesh(merge(parts), 'cast');
    }
  });
  add({
    id: 'carc_der', n: 'Carcasa derecha', ref: 'FJA11110A0B03', fig: 8, sys: 'carc', ex: [95, 0, 0],
    tq: 'Tornillos de unión M6: 10 N·m, en cruz', note: 'Cierra sobre la izquierda con empaque nuevo y los 2 pines guía.',
    build() {
      const s = shp(OC);
      [[0, 0, 32], [BA.z, BA.y, 17.5], [MS.z, MS.y, 20], [CS.z, CS.y, 20], [DR.z, DR.y, 10.5], [SS.z, SS.y, 7.5]].forEach((h) => hole(s, h[0], h[1], h[2]));
      const parts = [eX(s, 38, 46), eX(band(), 0, 38), deckHalf(1),
        rX(38, 32, 31, 38, 0, 0), rX(21, 17.5, 35, 38, BA.y, BA.z), rX(24, 20, 32, 38, MS.y, MS.z), rX(24, 20, 32, 38, CS.y, CS.z),
        /* respiradero arriba y atrás, donde lo trae el dibujo */
        rY(5.2, 3.2, TR.feat.respiro[1] - 4, TR.feat.respiro[1] + 12, 10, TR.feat.respiro[0], 14)];
      MOUNTS.forEach((m) => parts.push(rX(10, 5.2, 0, 24, m[1], m[0], 18)));
      return mesh(merge(parts), 'cast');
    }
  });
  const cb = K.caseBolts;
  const caseBoltDef = (id, n, ref, q, pts, len) => add({
    id, n, ref, q, fig: 8, sys: 'carc', ex: [-180, 0, 0], tq: '10 N·m',
    note: 'Unen las dos carcasas. Se aprietan en cruz, en dos pasadas.',
    build: () => mesh(bolts(pts.map((p) => [-46, p[1], p[0]]), [-1, 0, 0], 6, len), 'bolt')
  });
  caseBoltDef('torn_carc_40', 'Tornillo 6x40 de carcasas', 'Q1860640F35', 7, cb.b40, 40);
  caseBoltDef('torn_carc_70a', 'Tornillo 6x70 de carcasas', 'Q1840670F35', 5, cb.b70a, 70);
  caseBoltDef('torn_carc_70b', 'Tornillo 6x70 de carcasas (brida)', 'Q1860670F35', 2, cb.b70b, 70);
  caseBoltDef('torn_carc_45', 'Tornillo 6x45 de carcasas', 'Q1840645F35', 1, cb.b45, 45);
  add({
    id: 'pin_guia_carc', n: 'Pin guía de carcasas', ref: 'PGA12218A0A00', q: 2, fig: 8, sys: 'carc', ex: [0, 0, 0], rm: [0, 0, 0],
    note: 'Centran una carcasa con la otra. Van puestos antes de cerrar.',
    build: () => mesh(merge([K.caseBolts.b40[0], K.caseBolts.b40[6]].map((p) => rX(5.5, 3.3, -6, 6, p[1] - 9, p[0] - (p[0] > 0 ? 9 : -9)))), 'bolt')
  });
  add({
    id: 'esparragos', n: 'Espárrago de carcasa', ref: 'FJA12342A0Z01', q: 4, fig: 8, sys: 'carc', ex: [0, 60, 0],
    note: 'Atraviesan cilindro y culata. Sobre ellos van las 4 tuercas de culata.',
    build: () => mesh(merge([[36, 36], [36, -36], [-36, 36], [-36, -36]].map((p) => cY(4, 70, 227, p[0], p[1], 12))), 'bolt')
  });
  add({
    id: 'platina_tope_der', n: 'Platina tope (carcasa derecha)', ref: 'FJA11116A0A00', q: 2, fig: 8, sys: 'carc', ex: [135, 0, 0],
    note: 'Retienen los rodamientos de la caja en la carcasa derecha. Posición deducida: el catálogo no dice dónde va.',
    build: () => mesh(merge(
      eX(shp(g.hullCircles([[MS.z + 24, MS.y + 10, 6], [MS.z + 14, MS.y + 22, 6]])), 46, 48.5),
      eX(shp(g.hullCircles([[CS.z - 24, CS.y + 6, 6], [CS.z - 16, CS.y + 20, 6]])), 46, 48.5)), 'steel')
  });
  add({
    id: 'torn_616_carc', n: 'Tornillo 6x16 (platinas tope)', ref: 'Q1840616F35', q: 2, fig: 8, sys: 'carc', ex: [165, 0, 0], tq: '10 N·m',
    build: () => mesh(bolts([[48.5, MS.y + 10, MS.z + 24], [48.5, CS.y + 6, CS.z - 24]], [1, 0, 0], 6, 16), 'bolt')
  });
  add({
    id: 'platina_tope_izq', n: 'Platina tope (carcasa izquierda)', ref: 'FJA11226A0A00', q: 1, fig: 8, sys: 'carc', ex: [-135, 0, 0],
    note: 'Retiene el rodamiento 6204 del eje de salida. Posición deducida: el catálogo no dice dónde va.',
    build: () => mesh(eX(shp(g.hullCircles([[CS.z + 26, CS.y + 10, 6], [CS.z + 20, CS.y + 24, 6]])), -48.5, -46), 'steel')
  });
  add({
    id: 'torn_618_carc', n: 'Tornillo 6x18 (platina tope)', ref: 'Q1840618F35', q: 1, fig: 8, sys: 'carc', ex: [-160, 0, 0], tq: '10 N·m',
    build: () => mesh(bolts([[-48.5, CS.y + 10, CS.z + 26]], [-1, 0, 0], 6, 18), 'bolt')
  });
  add({
    id: 'sensor_cambios', n: 'Sensor de cambios', ref: 'FJA35710A7A00', fig: 8, sys: 'carc', ex: [-170, -40, 0],
    note: 'Lee la posición del eje selector para el indicador de marchas.',
    build: () => mesh(merge(cX(16, -58, -46.5, DR.y, DR.z, 24), eX(shp(g.hullCircles([[DR.z + 21, DR.y, 6.5], [DR.z - 21, DR.y, 6.5]])), -53, -46.5), cX(5, -64, -58, DR.y - 6, DR.z, 12)), 'black')
  });
  add({
    id: 'reten_sensor', n: 'Retén del sensor de cambios', ref: 'GIA35740A5A00', fig: 8, sys: 'carc', ex: [-140, -40, 0],
    build: () => mesh(tr(aX(torus(11.5, 1.4)), -46.6, DR.y, DR.z), 'rubber')
  });
  add({
    id: 'torn_625_carc', n: 'Tornillo 6x25 (sensor de cambios)', ref: 'Q1860625F35', q: 2, fig: 8, sys: 'carc', ex: [-210, -40, 0], tq: '10 N·m',
    build: () => mesh(bolts([[-53, DR.y, DR.z + 21], [-53, DR.y, DR.z - 21]], [-1, 0, 0], 6, 25), 'bolt')
  });
  add({
    id: 'buje_carc', n: 'Buje (contacto del sensor)', ref: 'FJA11232A0A00', fig: 8, sys: 'carc', ex: [-120, -70, 0], note: 'Posición deducida: el catálogo no dice dónde va.',
    build: () => mesh(rX(4.5, 2.5, -50, -46, DR.y, DR.z, 14), 'bronze')
  });
  add({
    id: 'resorte_carc', n: 'Resorte (contacto del sensor)', ref: 'FJA11233A0Z50', fig: 8, sys: 'carc', ex: [-105, -70, 0], note: 'Posición deducida: el catálogo no dice dónde va.',
    build: () => mesh(tr(aX(g.spring(2, 0.5, 5, 7)), -46, DR.y, DR.z), 'steel')
  });
  add({
    id: 'tapon_drenaje', n: 'Tornillo tapón de drenaje de aceite', ref: 'PGA11212A0N01', fig: 8, sys: 'carc', ex: [0, -90, 0], tq: '20 N·m',
    note: 'Con arandela de sellado nueva.',
    build: () => mesh(bolts([[-20, K.yLow(-40) - 1.6, -40]], [0, -1, 0], 12, 13), 'bolt')
  });
  add({
    id: 'aran_drenaje', n: 'Arandela de sellado', ref: 'PGA11213A0A00', fig: 8, sys: 'carc', ex: [0, -60, 0],
    build: () => mesh(rY(11, 6.2, K.yLow(-40) - 1.6, K.yLow(-40), -20, -40), 'copper')
  });
  add({
    id: 'manguera_resp', n: 'Manguera de respiración', ref: 'VMX20151A0A00', fig: 8, sys: 'carc', ex: [0, 90, -90],
    build() {
      const r = TR.feat.respiro;
      return mesh(tubePath([[10, r[1] + 6, r[0]], [10, r[1] + 26, r[0] - 3], [7, r[1] + 48, r[0] - 16], [2, r[1] + 66, r[0] - 36]], 5.5), 'rubber');
    }
  });

  /* ================= CIGÜEÑAL, BALANCEADOR Y PISTÓN (figura 9) ================= */
  function webShape() {
    /* volantes redondas completas; dos aligeramientos del lado del muñón hacen el contrapeso */
    const w = shp(arcPts(0, 0, 50, 0, 2 * Math.PI, 56).slice(0, 56));
    hole(w, 0, K.R, 9); hole(w, 27, 18, 8.5); hole(w, -27, 18, 8.5);
    return w;
  }
  function rodShape() {
    const a1 = Math.acos(8.5 / 20), a2 = Math.acos(6 / 11.5);
    const s = shp(arcPts(0, 0, 20, Math.PI - a1, 2 * Math.PI + a1, 30).concat(arcPts(0, K.ROD, 11.5, -a2, Math.PI + a2, 20)));
    hole(s, 0, 0, 15); hole(s, 0, K.ROD, 7);
    return s;
  }
  add({
    id: 'ciguenal', n: 'Cigüeñal (con biela)', ref: 'FJA13100A0A00', fig: 9, sys: 'cig', ex: [0, 0, 0], rm: [0, 0, 220],
    note: 'Conjunto con biela, muñón y piñón de distribución. Se revisa juego axial y radial de la biela antes de montar.',
    build() {
      const rot = mesh(merge(
        eX(webShape(), -28, -10, 1.4), eX(webShape(), 10, 28, 1.4), cX(15, -10.5, 10.5, K.R, 0),
        cX(14, 28, 46, 0, 0), cX(12, 46, 61, 0, 0), cX(11, 61, 77, 0, 0), cX(10, 77, 85, 0, 0), cX(7, 85, 93, 0, 0, 16),
        cX(14, -46, -28, 0, 0), cX(12, -57, -46, 0, 0), cX(11, -68, -57, 0, 0), cX(8.5, -92, -68, 0, 0, 24, 11), cX(6, -101, -92, 0, 0, 16)), 'steel');
      const spr = mesh(eX(sprocketShape(16, K.chain.R1, 1.7, 0), -53.5, -48.5, 0.4), 'gear');
      const rod = grp(mesh(merge(eX(rodShape(), -7, 7, 1.2), rX(21, 15, -9, 9, 0, 0), rX(11.5, 7, -8.5, 8.5, K.ROD, 0)), 'steel'));
      kfn(rod, (o, A, th) => { const py = K.R * Math.cos(th), pz = K.R * Math.sin(th); o.position.set(0, py, pz); o.rotation.x = Math.atan2(-pz, A.pinY - py); });
      const brg = mesh(bearingX(64, 28, -46, -31, 0, 0), 'mach');
      return [piv(0, 0, 'crank', rot), piv(0, 0, 'crank', spr, K.PHcs), rod, brg];
    }
  });
  add({
    id: 'cunas', n: 'Cuña del cigüeñal', ref: 'FJA13118A0A00', q: 3, fig: 9, sys: 'cig', ex: [0, 60, 60],
    note: 'Fijan la volante, el piñón del balanceador y el piñón primario. Cada una en su ranura.',
    build: () => piv(0, 0, 'crank', mesh(merge(bx(9, 3, 4, -80, 10.4, 0), bx(8, 3, 4, 55, 12.6, 0), bx(10, 3, 4, 69, 11.6, 0)), 'dark'))
  });
  add({
    id: 'rod_cig', n: 'Rodamiento de bolas 809020 (cigüeñal)', ref: 'FJA13170A0A00', fig: 9, sys: 'cig', ex: [55, 0, 0],
    note: 'El catálogo lo lista en la figura del cigüeñal sin decir su posición; aquí va como principal del lado derecho.',
    build: () => mesh(bearingX(64, 28, 31, 46, 0, 0), 'mach')
  });
  add({
    id: 'eje_bal', n: 'Eje balanceador', ref: 'FJA13611A0A00', fig: 9, sys: 'cig', ex: [0, 40, 110],
    note: 'Gira al revés del cigüeñal para cancelar vibración. Su contrapeso queda sincronizado por las marcas de los piñones.',
    build() {
      const w = shp(arcPts(0, 0, 30, 180 * D, 360 * D, 24).concat(arcPts(0, 0, 11, 0, 180 * D, 12)));
      return piv(BA.y, BA.z, 'balS', mesh(merge(cX(8.5, -46, 62, 0, 0), cX(6, 62, 70, 0, 0, 14), eX(w, -8, 8, 1)), 'steel'));
    }
  });
  add({
    id: 'rod_bal', n: 'Rodamiento de bolas (balanceador)', ref: 'FB093850B1A00', q: 2, fig: 9, sys: 'cig', ex: [0, 40, 110],
    note: 'El catálogo los lista en la figura del cigüeñal sin decir su posición; aquí van en las puntas del eje balanceador.',
    build: () => [sx(mesh(bearingX(35, 17, -46, -35, BA.y, BA.z), 'mach'), [-45, 0, 0]), sx(mesh(bearingX(35, 17, 35, 46, BA.y, BA.z), 'mach'), [45, 0, 0])]
  });
  add({
    id: 'pin_bal_cig', n: 'Piñón balanceador (en el cigüeñal)', ref: 'FJA13631A1A00', fig: 9, sys: 'cig', ex: [170, 0, 0],
    note: 'Su marca (punto) debe quedar enfrentada con la del piñón del eje balanceador.',
    build: () => piv(0, 0, 'crank', [mesh(gearX(31, 2, 50, 60, 12), 'gear'), markDot('balDrive', 0, 26, 60.2)])
  });
  add({
    id: 'pin_bal_eje', n: 'Piñón balanceador (en el eje)', ref: 'FJA13640A1A00', fig: 9, sys: 'cig', ex: [170, 40, 110],
    note: 'Marca con marca contra el piñón del cigüeñal.',
    build: () => piv(BA.y, BA.z, 'bal', [mesh(gearX(31, 2, 50, 60, 8.5), 'gear'), markDot('bal', Math.PI, 26, 60.2)])
  });
  add({
    id: 'buje_bal', n: 'Buje balanceador', ref: 'FJA13657A0A00', fig: 9, sys: 'cig', ex: [140, 40, 110],
    build: () => piv(BA.y, BA.z, 'bal', mesh(rX(11, 8.5, 46.2, 50, 0, 0), 'steel'))
  });
  add({
    id: 'aran_bal', n: 'Arandela (balanceador)', ref: 'MIY31312A0N04', fig: 9, sys: 'cig', ex: [200, 40, 110],
    build: () => piv(BA.y, BA.z, 'bal', mesh(rX(12, 6.2, 60, 61.5, 0, 0), 'bolt'))
  });
  add({
    id: 'tuerca_bal', n: 'Tuerca (balanceador)', ref: 'FJA31311A0N01', fig: 9, sys: 'cig', ex: [225, 40, 110],
    tq: 'Sin dato confirmado: consultar con Auteco', note: 'Misma referencia que la tuerca de la volante. El manual de servicio que pude leer no trae su torque.',
    build: () => piv(BA.y, BA.z, 'bal', mesh(tr(aX(g.nutG(12, 6.5)), 61.5, 0, 0), 'bolt'))
  });
  add({
    id: 'pin_primario', n: 'Piñón primario', ref: 'FJA22621A0A00', fig: 9, sys: 'cig', ex: [205, 0, 0], tq: '40–55 N·m (lo aprieta la tuerca del filtro centrífugo)',
    note: 'Mueve la corona del clutch. 22 dientes; relación primaria 69/22 = 3,136 (dato de la familia Honda 57,3×57,8 mm).',
    build: () => piv(0, 0, 'crank', mesh(gearX(22, 1.73, 62, 76, 11), 'gear'))
  });
  /* punto de sincronización pintado sobre un engranaje: queda en la línea de centros cuando el motor está en PMS */
  function markDot(key, extra, r, x) {
    const beta = Math.atan2(BA.z, BA.y);
    const a0 = key === 'bal' ? meshAng(GE.balDrive, 0, GE.bal) : 0;
    const world = beta + extra, loc = world - a0;
    return mesh(cX(1.8, x, x + 0.5, r * Math.cos(loc), r * Math.sin(loc), 10), 'mark');
  }

  const PY = K.PIN0;
  const pistG = (kids) => kfn(grp(kids), (o, A) => { o.position.y = A.dPist; });
  add({
    id: 'piston', n: 'Pistón STD', ref: 'FJA13211A0Z03', fig: 9, sys: 'cil', ex: [0, 70, 0],
    note: 'La marca de la cabeza (IN) va hacia la admisión; si trae flecha, apunta al escape.',
    build() {
      const RB = K.RB, r = RB - 0.2;
      const crown = lathe([[0, 25], [RB - 1.4, 25], [r, 24], [r, 21.5], [RB - 3, 21.5], [RB - 3, 20.3], [r, 20.3], [r, 18], [RB - 3, 18], [RB - 3, 16.8], [r, 16.8], [r, 14.5], [RB - 3, 14.5], [RB - 3, 12.3], [r, 12.3], [r, 9], [RB - 6.5, 9], [RB - 6.5, 17], [RB - 9, 19.5], [0, 19.5]], 40);
      const sk = [[r, 9], [r, -19], [RB - 2.4, -19], [RB - 2.4, 9], [r, 9]];
      const wall = () => { const s = shp([[-18.4, -19], [18.4, -19], [18.4, 9], [-18.4, 9]]); hole(s, 0, 0, 7.2); return s; };
      const geo = merge(crown, lathe(sk, 14, -50 * D, 100 * D), lathe(sk, 14, 130 * D, 100 * D),
        eX(wall(), 19.9, 21.9), eX(wall(), -21.9, -19.9), rX(11, 7.2, 13, 19.9, 0, 0), rX(11, 7.2, -19.9, -13, 0, 0));
      return pistG(mesh(tr(geo, 0, PY, 0), 'mach', 30));
    }
  });
  add({
    id: 'anillos', n: 'Anillos STD (juego)', ref: 'FJA13300A1A00', fig: 9, sys: 'cil', ex: [0, 125, 0],
    note: 'Marca hacia arriba y puntas desfasadas unos 120°, lejos del eje del pasador.',
    build() {
      const RB = K.RB;
      const rg = (y0, y1, ph) => lathe([[RB - 2.8, y0], [RB + 0.15, y0], [RB + 0.15, y1], [RB - 2.8, y1], [RB - 2.8, y0]], 40, ph, Math.PI * 2 - 0.1);
      return pistG([
        sx(mesh(tr(rg(20.4, 21.4, 0.3), 0, PY, 0), 'steel'), [0, 24, 0]),
        sx(mesh(tr(rg(16.9, 17.9, 2.4), 0, PY, 0), 'dark'), [0, 12, 0]),
        mesh(tr(rg(12.5, 14.3, 4.5), 0, PY, 0), 'steel')]);
    }
  });
  add({
    id: 'pasador', n: 'Pasador del pistón', ref: 'FJA13221A0A00', fig: 9, sys: 'cil', ex: [95, 70, 0],
    note: 'Entra aceitado, a mano. Une pistón y biela.',
    build: () => pistG(mesh(rX(7, 4.2, -20.6, 20.6, PY, 0, 20), 'mach'))
  });
  add({
    id: 'pin_pasador', n: 'Pin del pasador (seguro)', ref: 'MIA13222A0A00', q: 2, fig: 9, sys: 'cil', ex: [0, 70, 0], rm: [0, 0, 150],
    note: 'Siempre nuevos. La abertura no debe coincidir con la muesca del pistón.',
    build: () => pistG([sx(mesh(tr(aX(torus(7.3, 0.65, 6, 20, 5.6)), -21.2, PY, 0), 'dark'), [-70, 0, 0]), sx(mesh(tr(aX(torus(7.3, 0.65, 6, 20, 5.6)), 21.2, PY, 0), 'dark'), [130, 0, 0])])
  });

  /* ================= CILINDRO Y CULATA (figura 1) ================= */
  const blk = (x0, x1, zh, r) => rrectPts(x0, -zh, x1, zh, r, 5);
  function topShape(pts, o) {
    const s = shp(xz(pts));
    if (o.bore) hole(s, 0, 0, o.bore);
    if (o.tunnel !== false) s.holes.push(pth(xz(rrectPts(-60, -36, -43, 36, 4, 3))));
    [[36, 36], [36, -36], [-36, 36], [-36, -36]].forEach((p) => hole(s, p[0], -p[1], 4.6));
    if (o.side) [[-56, 43], [-56, -43]].forEach((p) => hole(s, p[0], -p[1], 3.4));
    return s;
  }
  K.topShape = topShape; K.blk = blk;
  add({
    id: 'emp_cilindro', n: 'Empaque del cilindro', ref: 'FJA12121A2A00', fig: 1, sys: 'cil', ex: [0, 185, 0],
    note: 'Siempre nuevo, sobre superficies limpias y con los pines guía puestos.',
    build: () => mesh(eY(topShape(blk(-62, 46, 52, 10), { bore: 33.5, side: true }), 81, 81.9), 'gasket')
  });
  add({
    id: 'pin_guia_cil', n: 'Pin guía (cilindro y culata)', ref: 'FJA12218A0A00', q: 4, fig: 1, sys: 'cil', ex: [0, 160, 0],
    note: 'Dos entre carcasa y cilindro, dos entre cilindro y culata.',
    build: () => [
      mesh(merge(rY(6.4, 4.7, 77, 87, 36, 36, 16), rY(6.4, 4.7, 77, 87, -36, -36, 16)), 'bolt'),
      sx(mesh(merge(rY(6.4, 4.7, 149.5, 160, 36, -36, 16), rY(6.4, 4.7, 149.5, 160, -36, 36, 16)), 'bolt'), [0, 125, 0])]
  });
  add({
    id: 'cilindro', n: 'Cilindro', ref: 'FJA12110A3B03', fig: 1, sys: 'cil', ex: [0, 250, 0],
    note: 'Camisa aceitada. Se baja comprimiendo los anillos con los dedos y pasando la cadenilla por el túnel.',
    build() {
      const o = { bore: 31.5, side: true };
      const parts = [eY(topShape(blk(-62, 46, 52, 10), o), 82, 154), eY(topShape(blk(-66, 50, 56, 12), o), 82, 89), bx(30, 40, 4, K.CHX, 118, -54)];
      [97, 106, 115, 124, 133, 142, 150].forEach((y) => parts.push(eY(topShape(blk(-69, 53, 60, 16), o), y, y + 2.2)));
      return [mesh(merge(parts), 'cast'), mesh(rY(31.5, K.RB, 62, 154, 0, 0, 40), 'mach')];
    }
  });
  add({
    id: 'antivibrantes', n: 'Antivibrante del cilindro', ref: 'FJA12224A0A00', q: 3, fig: 1, sys: 'cil', ex: [0, 250, 70],
    note: 'Cauchos entre aletas: apagan el zumbido.',
    build: () => mesh(merge([-34, -8, 18].map((x) => bx(7, 30, 5, x, 121, 59))), 'rubber')
  });
  add({
    id: 'anillo_ret_cul', n: 'Anillo retenedor (paso de aceite)', ref: 'FJA12337A1A00', fig: 1, sys: 'culata', ex: [0, 305, 0], note: 'Posición deducida: el catálogo no dice dónde va.',
    build: () => mesh(tr(torus(4.2, 1.1, 8, 18), 40, 154.5, 0), 'rubber')
  });
  add({
    id: 'emp_culata', n: 'Empaque de culata', ref: 'FJA12221A0A00', fig: 1, sys: 'culata', ex: [0, 315, 0],
    note: 'Siempre nuevo. Revisar que no tape pasos de aceite ni el túnel de la cadenilla.',
    build: () => mesh(eY(topShape(blk(-62, 46, 52, 10), { bore: K.RB + 0.8, side: true }), 154, 155), 'dark')
  });
  K.plugP = [-22, 166, 41]; K.plugD = [-0.62, 0.25, 0.74];
  add({
    id: 'culata', n: 'Culata', ref: 'FJA12210A0B03', fig: 1, sys: 'culata', ex: [0, 370, 0],
    tq: '4 tuercas M8: 40 N·m en cruz; después 2 tornillos M6x105: 10 N·m',
    note: 'Aloja válvulas, eje de levas y bujía.',
    build() {
      const bh = blk(-62, 46, 54, 10), fin = blk(-69, 53, 61, 16);
      const o1 = { bore: 28.2, side: true }, o2 = { side: true };
      const boxS = shp(xz(bh)); boxS.holes.push(pth(xz(rrectPts(-58, -50, 42, 50, 7, 4))));
      const dIn = [0, 0.34, -0.94], dEx = [0, -0.26, 0.97];
      const parts = [
        eY(topShape(bh, o1), 155, 164), eY(topShape(bh, o2), 164, 183),
        eY(topShape(fin, o1), 159.5, 161.7), eY(topShape(fin, o2), 167.5, 169.7), eY(topShape(fin, o2), 175.5, 177.7),
        eY(boxS, 183, 205), bx(8, 13, 26, -34, 189.5, 0), bx(8, 13, 26, 26, 189.5, 0),
        cD(16, 24, [0, 172, -38], dIn, 24), tr(aDir(box(56, 5, 32), dIn), 0, 172 + 0.34 * 22, -38 - 0.94 * 22),
        cD(15, 20, [0, 168, 40], dEx, 24), tr(aDir(box(52, 5, 30), dEx), 0, 168 - 0.26 * 18, 40 + 0.97 * 18),
        cD(11, 15, [K.plugP[0] - 0.62 * 4, K.plugP[1] + 0.25 * 4, K.plugP[2] + 0.74 * 4], K.plugD, 16),
        bx(12, 12, 13, -56, 170, 43), bx(12, 12, 13, -56, 170, -43)
      ];
      [[36, 36], [36, -36], [-36, 36], [-36, -36]].forEach((p) => parts.push(rY(8, 4.6, 183, 207, p[0], p[1], 16)));
      return mesh(merge(parts), 'cast');
    }
  });
  add({
    id: 'torn_6105', n: 'Tornillo 6x105 de culata', ref: 'Q18606105TF35', q: 2, fig: 1, sys: 'culata', ex: [0, 500, 0], tq: '10 N·m',
    note: 'Van del lado de la cadenilla. Se instalan después de apretar las 4 tuercas M8.',
    build: () => mesh(bolts([[-56, 176, 43], [-56, 176, -43]], [0, 1, 0], 6, 105), 'bolt')
  });
  add({
    id: 'esparragos_esc', n: 'Espárrago 8x40 (escape)', ref: 'Q1290840F35', q: 2, fig: 1, sys: 'culata', ex: [0, 350, 60],
    build: () => mesh(merge(cD(4, 40, [19, 163.3 - 2.6, 57.5 - 9.7], [0, -0.26, 0.97], 12), cD(4, 40, [-19, 163.3 - 2.6, 57.5 - 9.7], [0, -0.26, 0.97], 12)), 'bolt')
  });
  add({
    id: 'bujia', n: 'Bujía CPR8EA', ref: 'BJX34210A0A00', fig: 1, sys: 'culata', ex: [-0.62 * 80, 370 + 0.25 * 80, 0.74 * 80], tq: '15 N·m',
    note: 'Rosca M10x1. Se asienta a mano y luego al torque.',
    build() {
      const P = K.plugP, d = K.plugD;
      const at = (s) => [P[0] + d[0] * s, P[1] + d[1] * s, P[2] + d[2] * s];
      const metal = merge(cD(5, 19, at(0), d, 14), cD(9.2, 8, at(19), d, 6), cD(7.5, 6, at(27), d, 16), cD(3.3, 8, at(58), d, 12));
      const cer = merge(cD(5.4, 25, at(33), d, 16, 4.6), cD(6, 2, at(40), d, 16), cD(6, 2, at(45), d, 16), cD(6, 2, at(50), d, 16));
      return [mesh(metal, 'bolt'), mesh(cer, 'ceramic')];
    }
  });
})();
