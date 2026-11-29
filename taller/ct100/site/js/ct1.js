/* ct1.js: base del modelo Boxer CT100 (99,27 cc), carcasas, cigüeñal, pistón, cilindro, culata y distribución.
   Medidas en mm. Y sigue el eje del cilindro, Z apunta al frente, X a la derecha (lado del clutch). */
(function () {
  'use strict';
  const M = window.M3D, g = M.G, T = g.T;
  const { merge, mesh, cX, cY, rX, shp, pth, hole, circle, arcPts, rrectPts, hullCircles, offsetClosed,
    eX, eY, gearX, sprocketShape, bolts, bearingX, lathe, torus, spring, tubePath, tr, aX, aDir, cyl, ring, box, sphere, rotX } = g;
  const D = Math.PI / 180;

  /* Diámetro 53 x carrera 45 (manual del propietario Bajaj Boxer 100). Distancias entre ejes elegidas para que
     engranen los dientes del catálogo; el catálogo no trae medidas de las carcasas. */
  const K = (M.K = {
    R: 22.5, ROD: 90, BORE: 53, DECK: 58, CYLTOP: 132, HTOP: 186, CAMY: 163, TILT: 0, ETILT: 15,
    MS: { y: 10, z: -71.3 }, PU: { y: -52, z: 25 }, DR: { y: -62, z: -80 }, SH: { y: -80, z: -34 }, KS: { y: -50, z: -146 }
  });
  K.CS = { y: K.MS.y - 35.36, z: K.MS.z - 35.36 };
  K.PIN0 = K.R + K.ROD;
  const { MS, CS, PU, DR, SH, KS } = K;

  /* ---------- engranajes (Z de dientes del catálogo; módulo según la distancia entre ejes) ---------- */
  const C2 = 50; /* eje primario a eje de salida */
  const GE = (M.GE = { prim: { y: 0, z: 0, Z: 21 }, basket: { y: MS.y, z: MS.z, Z: 75 }, pdrv: { y: 0, z: 0, Z: 32 }, pump: { y: PU.y, z: PU.z, Z: 45 } });
  /* pares de la caja: [eje primario, eje de salida] */
  K.PAIRS = { 1: [12, 36], 2: [19, 34], 3: [25, 32], 4: [28, 27] };
  Object.keys(K.PAIRS).forEach((k) => {
    const [a, b] = K.PAIRS[k];
    GE['m' + k] = { y: MS.y, z: MS.z, Z: a }; GE['c' + k] = { y: CS.y, z: CS.z, Z: b };
    K['mod' + k] = (2 * C2) / (a + b);
  });
  function meshAng(g1, phi1, g2) {
    const beta = Math.atan2(g2.z - g1.z, g2.y - g1.y);
    return beta + Math.PI - Math.PI / g2.Z - (g1.Z / g2.Z) * (phi1 - beta);
  }
  M.meshAng = meshAng;

  const bump = (u) => (Math.abs(u) >= 1 ? 0 : Math.pow(Math.cos((Math.PI * u) / 2), 2));
  const wrap = (x) => ((((x + 360) % 720) + 720) % 720) - 360;
  M.setTheta = function (th) {
    const A = M.ang;
    M.theta = th;
    A.crank = th; A.cam = th / 2;
    A.basket = meshAng(GE.prim, th, GE.basket); A.main = A.basket;
    A.pump = meshAng(GE.pdrv, th, GE.pump);
    for (let i = 1; i <= 4; i++) A['c' + i] = meshAng(GE['m' + i], A.main, GE['c' + i]);
    A.cs = A.c1;
    const s = Math.sin(th), c = Math.cos(th);
    A.pinY = K.R * c + Math.sqrt(K.ROD * K.ROD - K.R * K.R * s * s);
    A.rodA = Math.asin((K.R * s) / K.ROD);
    const deg = (((th / D) % 720) + 720) % 720;
    A.deg = deg;
    A.liftIn = 6.2 * bump(wrap(deg - 465) / 118);
    A.liftEx = 6.0 * bump(wrap(deg - 255) / 118);
    for (const k of M.kin) { if (k.fn) k.fn(k.o, A, th); else k.o.rotation.x = A[k.key] + k.off; }
  };

  /* ---------- registro de piezas ---------- */
  M.add = function (def) {
    const root = new T.Group();
    root.name = def.id;
    const res = def.build();
    /* las piezas del motor se dibujan en el sistema del motor y aquí se inclinan como van en el chasis */
    const host = def.bike ? root : new T.Group();
    if (!def.bike) { host.rotation.x = K.ETILT * D; root.add(host); }
    (Array.isArray(res) ? res : [res]).forEach((o) => o && host.add(o));
    root.traverse((o) => { if (o.isMesh) { o.userData.pid = def.id; o.userData.base = o.material; } });
    const p = Object.assign({ q: 1, ex: [0, 0, 0] }, def, { root, subs: [], state: 'in' });
    delete p.build;
    p.exV = new T.Vector3(p.ex[0], p.ex[1], p.ex[2]);
    if (!p.rm) { const v = p.exV.clone(); if (v.length() < 1) v.set(0, 1, 0); v.normalize().multiplyScalar(170); p.rm = [v.x, v.y, v.z]; }
    p.rmV = new T.Vector3(p.rm[0], p.rm[1], p.rm[2]);
    M.parts.push(p); M.byId[p.id] = p;
    return p;
  };
  M.piv = function (y, z, key, kids, off) {
    const p = new T.Group(); p.position.set(0, y, z);
    (Array.isArray(kids) ? kids : [kids]).forEach((c) => p.add(c));
    M.kin.push({ o: p, key, off: off || 0 });
    return p;
  };
  M.kfn = function (obj, fn) { M.kin.push({ o: obj, fn }); return obj; };
  M.grp = function (kids) { const p = new T.Group(); (Array.isArray(kids) ? kids : [kids]).forEach((c) => p.add(c)); return p; };
  const add = M.add, piv = M.piv, kfn = M.kfn, grp = M.grp;

  /* piezas pequeñas repetidas */
  const washerX = (ro, ri, t, x, y, z) => rX(ro, ri, x, x + t, y, z, 24);
  const oringX = (R, r, x, y, z) => tr(aX(torus(R, r, 8, 28)), x, y, z);
  const L = (M.L = { washerX, oringX });

  /* ---------- carcasas ---------- */
  const OUT = (K.caseOut = hullCircles([[0, 0, 56], [MS.z, MS.y, 40], [CS.z, CS.y, 40], [KS.z, KS.y, 24], [DR.z, DR.y, 24], [SH.z, SH.y, 16],
    [PU.z, PU.y, 18], [-30, 50, 10], [30, 50, 10], [-6, -88, 10]], 18));
  K.caseIn = offsetClosed(OUT, -5);
  function shellShape(outer, inner) { const s = shp(outer); s.holes.push(pth(inner.slice().reverse())); return s; }
  function caseHalf(side) {
    const sg = side; /* -1 izquierda, +1 derecha */
    const wall = shp(OUT);
    const shafts = [[0, 0, 14], [MS.z, MS.y, 9], [CS.z, CS.y, 10], [SH.z, SH.y, 7], [KS.z, KS.y, 9]];
    shafts.forEach((c) => hole(wall, c[0], c[1], c[2]));
    const x0 = sg < 0 ? -42 : 36, x1 = sg < 0 ? -36 : 42;
    const parts = [eX(wall, x0, x1, 0.8), eX(shellShape(OUT, K.caseIn), sg < 0 ? -36 : 0, sg < 0 ? 0 : 36, 0.5)];
    /* alojamientos de rodamientos y nervios */
    [[0, 0, 32], [MS.z, MS.y, 24], [CS.z, CS.y, 25]].forEach((c) => parts.push(rX(c[2], c[2] - 6, sg < 0 ? -46 : 42, sg < 0 ? -42 : 46, c[1], c[0], 30)));
    /* boca del cilindro */
    const deck = shp(rrectPts(-36, -34, 36, 34, 8, 4).map((p) => [p[0], p[1]]));
    hole(deck, 0, 0, 30);
    parts.push(tr(eY(deck, 0, 4), 0, K.DECK - 4, 0));
    /* soportes del motor al chasis */
    [[42, 46], [-150, 6], [-20, -92]].forEach((m) => parts.push(rX(9, 4.5, sg < 0 ? -36 : 0, sg < 0 ? 0 : 36, m[1], m[0], 18)));
    return merge(parts);
  }
  /* la mitad derecha se recorta del lado x>0: la boca y los soportes se reparten entre las dos */
  add({ id: 'carc_izq', n: 'Carcasa izquierda', ref: 'DU101216', fig: 10, sys: 'carc', ex: [-190, 0, 0],
    note: 'Lleva el eje de cambios, el piñón de salida y el interruptor de neutro. El catálogo la marca «sin guía».',
    build: () => mesh(caseHalf(-1), 'cast') });
  add({ id: 'carc_der', n: 'Carcasa derecha', ref: 'DU101075', fig: 9, sys: 'carc', ex: [190, 0, 0],
    note: 'Del lado del clutch. Aquí van la rejilla del filtro de aceite y el tornillo de drenaje.',
    build: () => mesh(caseHalf(1), 'cast') });

  /* tornillos y pines de carcasa */
  const caseBoltPts = (x) => [[-40, 40], [40, 40], [-110, 32], [-158, -20], [-120, -72], [-60, -84], [30, -64], [55, 0]].map((p) => [x, p[1], p[0]]);
  add({ id: 'pin_guia_carc', n: 'Pin guía carcasa', ref: 'DU101075 / 39105006', fig: 9, sys: 'carc', q: 5, ex: [-60, 0, 0],
    build: () => mesh(merge([[-40, 40], [-158, -20], [55, 0]].map((p) => cX(4, -6, 6, p[1], p[0], 10))), 'steel') });
  add({ id: 'torn_carc_izq', n: 'Tornillo carcasa (lado izquierdo)', ref: '39107504', fig: 10, sys: 'carc', q: 7, ex: [-260, 0, 0],
    build: () => { const P = offsetClosed(OUT, -3); return mesh(bolts(Array.from({ length: 7 }, (_, i) => P[Math.floor((i * P.length) / 7 + 2)]).map((p) => [-42, p[1], p[0]]), [-1, 0, 0], 6, 40, 'hex'), 'bolt'); } });
  add({ id: 'torn_carc_der', n: 'Tornillo carcasa (lado derecho)', ref: '39106804 / 39105604', fig: 9, sys: 'carc', q: 3, ex: [260, 0, 0],
    build: () => mesh(bolts([[42, -84, -60], [42, -64, 30], [42, 40, 40]], [1, 0, 0], 6, 40, 'hex'), 'bolt') });
  add({ id: 'tuerca_carc', n: 'Tuerca con arandela 10 mm (soportes)', ref: '39122515 / 39024811', fig: 9, sys: 'carc', q: 3, ex: [230, -30, 0],
    build: () => mesh(merge([[46, 42], [6, -150], [-92, -20]].map((m) => merge(cX(8, 36, 44, m[0], m[1], 6), washerX(10, 5, 2, 34, m[0], m[1])))), 'bolt') });
  add({ id: 'rejilla_aceite', n: 'Rejilla filtro de aceite', ref: 'DP101452', fig: 9, sys: 'lub', ex: [200, -80, 0],
    note: 'Malla que retiene las partículas grandes antes de la bomba. Se lava con cada desarme.',
    build: () => mesh(merge(tr(box(4, 22, 40), 20, -78, -10), tr(box(10, 3, 40), 20, -66, -10)), 'steel') });
  add({ id: 'torn_drenaje', n: 'Tornillo de drenaje con arandela', ref: 'DU101223 / DG101498', fig: 9, sys: 'lub', ex: [0, -140, 0],
    build: () => mesh(merge(tr(aDir(g.boltG(12, 14, 'hex'), [0, -1, 0]), 12, -96, -10), tr(ring(9, 6, 1.5, 20), 12, -97.5, -10)), 'bolt') });
  add({ id: 'switch_neutro', n: 'Switch de neutro con junta', ref: '31201081 / 30101015', fig: 10, sys: 'sel', ex: [-200, -60, 0],
    build: () => mesh(merge(cX(8, -50, -42, DR.y, DR.z, 6), cX(4, -56, -50, DR.y, DR.z, 10)), 'dark') });
  add({ id: 'guia_cable_clutch', n: 'Guía cable clutch (carcasa)', ref: '31101056', fig: 10, sys: 'carc', ex: [-200, 60, 0],
    build: () => mesh(merge(tr(box(14, 6, 30), -40, 30, -40)), 'dark') });
  add({ id: 'reten_eje_salida', n: 'Retén eje de salida 22-32-5,5', ref: '39108019', fig: 10, sys: 'caja', ex: [-160, 0, 0],
    build: () => mesh(rX(16, 11, -48, -42.5, CS.y, CS.z, 26), 'rubber') });
  add({ id: 'reten_eje_cambios', n: 'Retén eje de cambios 13-22-5,5', ref: '39104319', fig: 10, sys: 'sel', ex: [-160, -20, 0],
    build: () => mesh(rX(11, 6.5, -47.5, -42, SH.y, SH.z, 22), 'rubber') });
  add({ id: 'rod_6203_izq', n: 'Balinera 6203 (carcasa izquierda)', ref: '01170111', fig: 10, sys: 'caja', ex: [-140, 0, 0],
    note: 'En la carcasa izquierda, del eje primario de la caja. 17×40×12 mm.',
    build: () => mesh(bearingX(40, 17, -42, -30, MS.y, MS.z), 'steel') });
  add({ id: 'rod_6203_der', n: 'Balinera 6203 (carcasa derecha)', ref: '01170111', fig: 9, sys: 'caja', ex: [140, 0, 0],
    note: 'Lado derecho del eje de salida. 17×40×12 mm.',
    build: () => mesh(bearingX(40, 17, 30, 42, CS.y, CS.z), 'steel') });
  add({ id: 'rod_6201', n: 'Balinera 6201 (carcasa derecha)', ref: '01170110', fig: 9, sys: 'caja', ex: [140, 20, 0],
    note: 'Lado derecho del eje primario. 12×32×10 mm.',
    build: () => mesh(bearingX(32, 12, 32, 42, MS.y, MS.z), 'steel') });
  add({ id: 'buje_carc_der', n: 'Buje carcasa derecha', ref: 'DU101085', fig: 9, sys: 'caja', ex: [150, -40, 0],
    build: () => mesh(rX(11, 8.5, 30, 42, CS.y - 0, CS.z - 0.01, 20), 'bronze') });
  add({ id: 'rodillo_eje_clutch', n: 'Rodillo eje clutch', ref: '39100820', fig: 10, sys: 'clu', ex: [-150, 40, 0],
    note: 'Va dentro del eje primario y empuja el mecanismo del clutch.',
    build: () => mesh(cX(3, -30, 40, MS.y, MS.z, 10), 'steel') });
  add({ id: 'manguera_resp', n: 'Manguera respiradero con abrazaderas', ref: 'DD101219 / 30141015', fig: 10, sys: 'carc', q: 1, ex: [-120, 120, -40],
    build: () => mesh(merge(tubePath([[-20, 50, -40], [-20, 80, -60], [-30, 70, -120]], 4, 10)), 'rubber') });

  /* ---------- cigüeñal ---------- */
  function webShape() {
    const pts = arcPts(0, 0, 44, 200 * D, 340 * D, 26).concat(arcPts(0, K.R, 15, -20 * D, 200 * D, 20));
    return shp(pts.map((p) => [p[1] * 0 + p[0], p[1]]).map((p) => [p[0], p[1]]));
  }
  const crankPiv = (kids) => piv(0, 0, 'crank', kids);
  add({ id: 'ciguenal', n: 'Cigüeñal', ref: 'DU101005', fig: 5, sys: 'cig', ex: [0, -150, 60],
    note: 'Carrera de 45 mm: el muñón de la biela va a 22,5 mm del centro.',
    build: () => {
      const wsh = webShape();
      return crankPiv(mesh(merge(eX(wsh, -26, -10, 0.8), eX(wsh, 10, 26, 0.8), cX(12, -110, -26, 0, 0, 20), cX(12, 26, 80, 0, 0, 20),
        cX(9, -10, 10, K.R, 0, 18), cX(8, 80, 92, 0, 0, 16), cX(9, -120, -110, 0, 0, 16, 7)), 'mach'));
    } });
  add({ id: 'biela', n: 'Kit biela', ref: '36DU4026', fig: 5, sys: 'cig', ex: [0, -40, 150],
    note: 'Biela de una pieza prensada en el cigüeñal: se cambia como kit, con su pasador y rodamiento.',
    build: () => {
      const o = new T.Group();
      const prof = shp([[-5, 13], [5, 13], [8, K.ROD - 10], [-8, K.ROD - 10]]);
      const m = mesh(merge(eX(prof, -5, 5, 0.6), rX(15, 9, -6, 6, 0, 0, 24), rX(10, 7.5, -6, 6, K.ROD, 0, 20)), 'steel');
      o.add(m);
      return kfn(o, (ob, A, th) => { ob.position.set(0, K.R * Math.cos(th), K.R * Math.sin(th)); ob.rotation.x = -A.rodA; });
    } });
  add({ id: 'rod_ciguenal', n: 'Rodamiento de bolas del cigüeñal', ref: '39186420', fig: 5, sys: 'cig', q: 2, ex: [0, -100, -60],
    note: 'Uno a cada lado del cigüeñal; el catálogo da como alterno el 39229320.',
    build: () => mesh(merge(bearingX(52, 25, -40, -30, 0, 0), bearingX(52, 25, 30, 40, 0, 0)), 'steel') });
  add({ id: 'cuna_cig', n: 'Cuñas del cigüeñal', ref: '01100610 / 31101173 / 28101107', fig: 5, sys: 'cig', q: 4, ex: [0, -60, 120],
    build: () => crankPiv(mesh(merge(tr(box(10, 3, 4), -100, 12.5, 0), tr(box(10, 3, 4), 50, 12.5, 0), tr(box(6, 3, 4), 40, 12.5, 0)), 'steel')) });
  add({ id: 'pin_primario', n: 'Piñón cigüeñal (21T)', ref: 'FA101334', fig: 5, sys: 'cig', ex: [210, 0, 40],
    note: 'Mueve la corona del clutch. 21 dientes; la CT100 actual usa la misma pareja 75/21.',
    build: () => piv(0, 0, 'crank', mesh(gearX(21, 1.5, 44, 54, 12), 'gear')) });
  add({ id: 'pin_bomba_cig', n: 'Piñón primario (mando de la bomba)', ref: 'DX101047', fig: 5, sys: 'lub', ex: [190, -40, 40],
    note: 'Va en el cigüeñal junto al de 21 dientes. Su función de mover la bomba es deducida del dibujo; el número de dientes es aproximado.',
    build: () => piv(0, 0, 'crank', mesh(gearX(32, 1.5, 37, 42, 12), 'gear')) });
  add({ id: 'aran_pin_prim', n: 'Arandela piñón primario', ref: '39220011', fig: 5, sys: 'cig', ex: [230, 0, 40],
    build: () => mesh(washerX(16, 12.5, 1.5, 54, 0, 0), 'steel') });
  add({ id: 'filtro_centrifugo', n: 'Cubierta filtro aceite centrífugo', ref: 'DX101053', fig: 5, sys: 'lub', ex: [290, 20, 40],
    note: 'Gira con el cigüeñal: la fuerza centrífuga pega la mugre del aceite contra sus paredes. Se limpia por dentro en cada desarme.',
    build: () => piv(0, 0, 'crank', mesh(tr(aX(lathe([[12.5, 0], [22, 0], [22, 18], [14, 22], [12.5, 22]], 36)), 56, 0, 0), 'castDark')) });
  add({ id: 'cub_filtro_centr', n: 'Cubierta filtro centrífugo (tapa)', ref: 'DU101041', fig: 5, sys: 'lub', ex: [320, 30, 40],
    build: () => piv(0, 0, 'crank', mesh(tr(aX(lathe([[0, 0], [22.5, 0], [22.5, 2], [6, 3], [0, 3]], 36)), 78, 0, 0), 'cast')) });
  add({ id: 'torn_filtro_centr', n: 'Tornillos de la cubierta del filtro', ref: '39169901', fig: 5, sys: 'lub', q: 3, ex: [350, 30, 40],
    build: () => piv(0, 0, 'crank', mesh(bolts([0, 120, 240].map((a) => [81, 17 * Math.cos(a * D), 17 * Math.sin(a * D)]), [1, 0, 0], 4, 8, 'pan'), 'bolt')) });
  add({ id: 'junta_centr', n: 'Junta centrífugo de aceite', ref: 'DU101010', fig: 5, sys: 'lub', ex: [300, 0, 40],
    build: () => mesh(rX(22, 13, 77.5, 78, 0, 0, 30), 'gasket') });
  add({ id: 'tuerca_cig_der', n: 'Tuerca cigüeñal (lado del filtro)', ref: 'DH101195', fig: 5, sys: 'cig', ex: [330, 0, 40],
    note: 'Aprieta el filtro centrífugo y los piñones del lado derecho.',
    build: () => mesh(merge(cX(11, 74, 78, 0, 0, 6)), 'bolt') });
  add({ id: 'union_aceite', n: 'Unión conducto aceite con resorte y pin', ref: 'DH101066 / DH101067 / 39219908', fig: 5, sys: 'lub', q: 1, ex: [340, -20, 40],
    build: () => mesh(merge(cX(4, 81, 92, 0, 0, 12), tr(aX(spring(3.5, 0.6, 5, 8)), 84, 0, 0)), 'steel') });
  add({ id: 'aran_cig', n: 'Arandela cigüeñal', ref: 'DD101475', fig: 6, sys: 'cig', ex: [-120, 0, 40],
    build: () => mesh(washerX(18, 12.5, 1.5, -30, 0, 0), 'steel') });
  add({ id: 'pin_cadenilla_cig', n: 'Piñón de cadenilla del cigüeñal (parte del cigüeñal)', ref: 'DU101005', fig: 5, sys: 'dist', ex: [-90, -60, 40],
    note: 'En este motor el piñón de 14 dientes de la cadenilla va con el cigüeñal; no tiene referencia aparte.',
    build: () => piv(0, 0, 'crank', mesh(eX(sprocketShape(14, 14.1, 2.4, 12.5, 2.2), -39, -33, 0.3), 'gear')) });
  add({ id: 'tuerca_cig_izq', n: 'Tuerca cigüeñal (volante)', ref: '39105515', fig: 5, sys: 'enc', ex: [-380, 0, 0],
    build: () => mesh(merge(cX(11, -122, -115, 0, 0, 6), washerX(13, 7, 1.5, -116.5, 0, 0)), 'bolt') });

  /* ---------- pistón y cilindro ---------- */
  add({ id: 'piston', n: 'Kit pistón STD', ref: 'DU101207', fig: 4, sys: 'cil', ex: [0, 140, 0],
    note: 'Diámetro 53 mm. La flecha de la cabeza va hacia el escape.',
    build: () => {
      const o = new T.Group();
      o.add(mesh(merge(tr(lathe([[0, 19], [25.5, 19], [26.3, 16], [26.3, -18], [24, -20], [21, -20], [21, -4], [0, -4]], 40), 0, 0, 0),
        cX(7.5, -21, 21, 0, 0, 18)), 'mach'));
      return kfn(o, (ob, A) => { ob.position.y = A.pinY; });
    } });
  add({ id: 'anillos', n: 'Anillos STD', ref: '36DD4001', fig: 4, sys: 'cil', ex: [0, 180, 40],
    note: 'Dos de compresión y uno de aceite. Las puntas se desfasan 120°.',
    build: () => {
      const o = new T.Group();
      o.add(mesh(merge([14, 10, 5].map((y) => tr(ring(26.6, 24.2, 1.6, 40), 0, y - 0.8, 0))), 'steel'));
      return kfn(o, (ob, A) => { ob.position.y = A.pinY; });
    } });
  add({ id: 'pasador_piston', n: 'Seguros del pasador del pistón', ref: '39098517', fig: 4, sys: 'cil', q: 2, ex: [80, 140, 0],
    build: () => {
      const o = new T.Group();
      o.add(mesh(merge(rX(7.5, 6.2, -21, -20, 0, 0, 16), rX(7.5, 6.2, 20, 21, 0, 0, 16)), 'steel'));
      return kfn(o, (ob, A) => { ob.position.y = A.pinY; });
    } });
  add({ id: 'junta_cil', n: 'Junta cilindro', ref: 'DD101007', fig: 4, sys: 'cil', ex: [0, 60, 90],
    build: () => { const s = shp(rrectPts(-36, -34, 36, 34, 8, 4)); hole(s, 0, 0, 27.5); return mesh(tr(eY(s, 0, 0.6), 0, K.DECK, 0), 'gasket'); } });
  add({ id: 'pin_guia_cil', n: 'Pin guía cilindro', ref: '39100006', fig: 4, sys: 'cil', q: 2, ex: [0, 70, 120],
    build: () => mesh(merge(cY(4.5, K.DECK - 4, K.DECK + 6, -26, -26, 12), cY(4.5, K.DECK - 4, K.DECK + 6, 26, 26, 12)), 'steel') });
  function finStack(y0, y1, w, d, step, core) {
    const parts = [];
    for (let y = y0; y < y1 - 1; y += step) parts.push(tr(eY(shp(rrectPts(-w / 2, -d / 2, w / 2, d / 2, 9, 4)), 0, 2.4), 0, y, 0));
    if (core) parts.push(core);
    return merge(parts);
  }
  add({ id: 'cilindro', n: 'Cilindro completo', ref: 'DU101218', fig: 4, sys: 'cil', ex: [0, 230, 0],
    note: 'Camisa de 53 mm. A la izquierda lleva el túnel de la cadenilla.',
    build: () => {
      const core = shp(rrectPts(-48, -33, 36, 33, 10, 4)); hole(core, 0, 0, 26.5); hole(core, -40, 0, 6.5);
      const fins = finStack(K.DECK + 3, K.CYLTOP - 2, 96, 88, 7);
      const flange = shp(rrectPts(-48, -36, 36, 36, 8, 4)); hole(flange, 0, 0, 26.5);
      return mesh(merge(tr(eY(core, 0, K.CYLTOP - K.DECK), 0, K.DECK, 0), fins, tr(eY(flange, 0, 5), 0, K.DECK, 0)), 'cast');
    } });
  add({ id: 'antivib_cil', n: 'Antivibrante cilindro', ref: 'DH101430', fig: 4, sys: 'cil', q: 3, ex: [0, 200, 120],
    note: 'Cauchos entre las aletas para que no zumben.',
    build: () => mesh(merge([[-30, 90, 40], [30, 90, 40], [0, 104, -44]].map((p) => tr(box(10, 6, 6), p[0], p[1], p[2]))), 'rubber') });

  /* ---------- culata ---------- */
  const VA = 20 * D; /* ángulo de las válvulas respecto al cilindro */
  K.VIN = { z: -11, ang: -VA }; K.VEX = { z: 11, ang: VA };
  add({ id: 'junta_culata', n: 'Junta culata', ref: 'DD101343', fig: 1, sys: 'culata', ex: [0, 120, 90],
    build: () => { const s = shp(rrectPts(-48, -36, 36, 36, 8, 4)); hole(s, 0, 0, 27); hole(s, -40, 0, 6.5); return mesh(tr(eY(s, 0, 0.8), 0, K.CYLTOP, 0), 'gasket'); } });
  add({ id: 'culata', n: 'Culata (pasador de balancín de 8 mm)', ref: 'DU101208', fig: 1, sys: 'culata', ex: [0, 300, 0],
    note: 'Escape al frente, admisión atrás. Las guías de válvula van prensadas en ella.',
    build: () => {
      const blk = shp(rrectPts(-48, -36, 36, 36, 10, 4)); hole(blk, -40, 0, 6.5);
      const fins = finStack(K.CYLTOP + 4, K.HTOP - 8, 92, 84, 6.5);
      const exPort = tr(rotX(cyl(11, 32, 20), 70 * D), 0, K.CYLTOP + 22, 20);
      const inPort = tr(rotX(cyl(12, 36, 20), -72 * D), 0, K.CYLTOP + 26, -18);
      const plug = tr(aDir(cyl(9, 14, 16), [0.55, 0.3, 0.78]), 14, K.CYLTOP + 10, 10);
      return mesh(merge(tr(eY(blk, 0, K.HTOP - K.CYLTOP), 0, K.CYLTOP + 0.8, 0), fins, exPort, inPort, plug), 'cast');
    } });
  add({ id: 'guia_valvulas', n: 'Guía válvulas con anillo retén', ref: '31101008 / 39102121', fig: 1, sys: 'culata', q: 2, ex: [60, 280, 0],
    build: () => mesh(merge([K.VIN, K.VEX].map((v) => tr(rotX(cY(5.5, 0, 30, 0, 0, 14), v.ang), 0, K.CYLTOP + 18, v.z + Math.sin(v.ang) * 18))), 'bronze') });
  add({ id: 'esparrago_cil', n: 'Espárragos y tornillos de culata', ref: 'DD101350 / DD101349 / DD101347', fig: 1, sys: 'culata', q: 8, ex: [0, 340, 90],
    note: 'Cuatro tornillos de culata atraviesan culata y cilindro hasta la carcasa; se aprietan en cruz y en dos pasadas.',
    build: () => mesh(merge([[-26, -26], [26, -26], [-26, 26], [26, 26]].map((p) => tr(aDir(g.boltG(8, K.HTOP - K.DECK + 10, 'hex'), [0, 1, 0]), p[0], K.HTOP + 1, p[1]))), 'bolt') });
  add({ id: 'arandela_culata', n: 'Arandelas de culata', ref: '39161211', fig: 1, sys: 'culata', q: 4, ex: [0, 320, 90],
    build: () => mesh(merge([[-26, -26], [26, -26], [-26, 26], [26, 26]].map((p) => tr(ring(8, 4.2, 1.4, 16), p[0], K.HTOP, p[1]))), 'steel') });
  add({ id: 'antivib_culata', n: 'Antivibrantes culata', ref: 'DD101481', fig: 1, sys: 'culata', q: 4, ex: [0, 290, 130],
    build: () => mesh(merge([[-30, 160, 40], [30, 160, 40], [-30, 160, -40], [30, 160, -40]].map((p) => tr(box(9, 5, 6), p[0], p[1], p[2]))), 'rubber') });
  add({ id: 'multiple', n: 'Múltiple admisión con junta y O-ring', ref: 'DU101058 / 31101175 / 39101721', fig: 1, sys: 'culata', ex: [0, 300, -160],
    note: 'Aquí se monta el carburador. Si entra aire por la junta, el ralentí no se estabiliza.',
    build: () => mesh(merge(tr(rotX(cyl(11, 30, 20, 10), -72 * D), 0, K.CYLTOP + 26 - 0, -18 - 0), tr(rotX(eY(shp(rrectPts(-24, -8, 24, 8, 6, 3)), 0, 4), -72 * D), 0, K.CYLTOP + 34, -44)).translate(0, 0, -16), 'cast') });

  /* ---------- tren de válvulas ---------- */
  function valve(v, liftKey) {
    const o = new T.Group();
    const parts = [lathe([[0, 0], [12.5, 0], [12.5, 1.2], [3, 6], [2.7, 8], [2.7, 62], [0, 62]], 28)];
    o.add(mesh(merge(parts), 'mach'));
    const holder = new T.Group(); holder.position.set(0, K.CYLTOP + 3, v.z); holder.rotation.x = v.ang; holder.add(o);
    kfn(o, (ob, A) => { ob.position.y = -A[liftKey]; });
    return holder;
  }
  add({ id: 'valvulas', n: 'Kit válvulas (admisión y escape)', ref: '36311028', fig: 2, sys: 'culata', q: 2, ex: [0, 360, 40],
    note: 'La de admisión (atrás) es la de cabeza más grande.',
    build: () => [valve(K.VIN, 'liftIn'), valve(K.VEX, 'liftEx')] });
  function onValve(v, liftKey, geo, mat) {
    const o = new T.Group(); o.add(mesh(geo, mat));
    const holder = new T.Group(); holder.position.set(0, K.CYLTOP + 3, v.z); holder.rotation.x = v.ang; holder.add(o);
    kfn(o, (ob, A) => { ob.position.y = -A[liftKey]; });
    return holder;
  }
  add({ id: 'resortes_valv', n: 'Resortes de válvulas', ref: 'DD101440', fig: 2, sys: 'culata', q: 2, ex: [0, 400, 40],
    build: () => [onValve(K.VIN, 'liftIn', tr(spring(9, 1.6, 6, 26), 0, 30, 0), 'steel'), onValve(K.VEX, 'liftEx', tr(spring(9, 1.6, 6, 26), 0, 30, 0), 'steel')] });
  add({ id: 'aran_resorte_valv', n: 'Arandelas resorte válvula (superior e inferior)', ref: '31101018 / 31101045', fig: 2, sys: 'culata', q: 4, ex: [0, 420, 40],
    build: () => [onValve(K.VIN, 'liftIn', merge(tr(ring(11, 3, 2, 20), 0, 56, 0)), 'mach'), onValve(K.VEX, 'liftEx', merge(tr(ring(11, 3, 2, 20), 0, 56, 0)), 'mach'),
      mesh(merge([K.VIN, K.VEX].map((v) => tr(rotX(tr(ring(10, 5.6, 1, 20), 0, 28, 0), v.ang), 0, K.CYLTOP + 3, v.z))), 'steel')] });
  add({ id: 'cunas_valv', n: 'Cuñas de válvula', ref: '31101019', fig: 2, sys: 'culata', q: 2, ex: [0, 440, 40],
    build: () => [onValve(K.VIN, 'liftIn', tr(cyl(4.5, 6, 12, 3.2), 0, 55, 0), 'steel'), onValve(K.VEX, 'liftEx', tr(cyl(4.5, 6, 12, 3.2), 0, 55, 0), 'steel')] });
  add({ id: 'retenes_valv', n: 'Kit retenes y cuñas de válvula', ref: '36311008', fig: 2, sys: 'culata', q: 1, ex: [0, 380, 90],
    build: () => mesh(merge([K.VIN, K.VEX].map((v) => tr(rotX(tr(cyl(5, 7, 14), 0, 28, 0), v.ang), 0, K.CYLTOP + 3, v.z))), 'rubber') });
  add({ id: 'gorros_valv', n: 'Gorros de válvula', ref: '39103519', fig: 2, sys: 'culata', q: 2, ex: [0, 460, 40],
    build: () => [onValve(K.VIN, 'liftIn', tr(cyl(3.6, 3, 12), 0, 62, 0), 'mach'), onValve(K.VEX, 'liftEx', tr(cyl(3.6, 3, 12), 0, 62, 0), 'mach')] });

  /* eje de levas y balancines */
  const tipOf = (v) => [v.z + Math.sin(v.ang) * 65, K.CYLTOP + 3 + Math.cos(v.ang) * 65];
  K.TIPIN = tipOf(K.VIN); K.TIPEX = tipOf(K.VEX);
  add({ id: 'eje_levas', n: 'Eje de levas', ref: 'DZ101075', fig: 3, sys: 'dist', ex: [0, 380, -90],
    note: 'Gira a la mitad de vueltas del cigüeñal. Dos levas: admisión y escape.',
    build: () => {
      const lobe = shp(arcPts(0, 0, 11, 0, Math.PI * 2, 30).map((p) => [p[0], p[1] + (p[1] > 0 ? Math.max(0, p[1] - 3) * 0.45 : 0)]));
      return piv(K.CAMY, 0, 'cam', mesh(merge(cX(7, -36, 22, 0, 0, 16), eX(lobe, -9, -1, 0.5), rotX(eX(lobe, 1, 9, 0.5), Math.PI * 0.6)), 'mach'));
    } });
  add({ id: 'pin_levas', n: 'Piñón eje levas (28T)', ref: 'DU101056', fig: 3, sys: 'dist', ex: [-120, 380, -60],
    note: 'Con la marca de la volante en «T», la marca del piñón queda alineada con la de la culata.',
    build: () => piv(K.CAMY, 0, 'cam', mesh(eX(sprocketShape(28, 28.3, 2.4, 7, 2.2), -39, -33, 0.3), 'gear')) });
  add({ id: 'torn_pin_levas', n: 'Tornillo y arandela piñón eje levas', ref: 'DU101096 / DU101066', fig: 3, sys: 'dist', ex: [-160, 380, -60],
    build: () => piv(K.CAMY, 0, 'cam', mesh(merge(tr(aDir(g.boltG(6, 10, 'hex'), [-1, 0, 0]), -39, 0, 0), washerX(9, 3.2, 1.2, -40.2, 0, 0)), 'bolt')) });
  add({ id: 'buje_levas', n: 'Buje eje levas con anillos retén', ref: 'DU101067 / 39204021 / 39179021', fig: 3, sys: 'dist', ex: [100, 380, -60],
    build: () => mesh(merge(rX(10, 7, 18, 26, K.CAMY, 0, 20), rX(9, 7, -30, -28, K.CAMY, 0, 18)), 'bronze') });
  add({ id: 'cadenilla', n: 'Cadenilla distribución', ref: '31101033', fig: 3, sys: 'dist', ex: [-140, 120, 0],
    build: () => {
      const R1 = 16, R2 = 30, C = K.CAMY;
      const pts = arcPts(0, 0, R1, Math.PI * 0.5, Math.PI * 1.5, 16).concat(arcPts(C, 0, R2, Math.PI * 1.5, Math.PI * 2.5, 30));
      const loop = pts.map((p) => [-36, p[0], p[1]]); loop.push(loop[0]);
      return mesh(tubePath(loop, 2.2, 120), 'dark');
    } });
  add({ id: 'guias_cadenilla', n: 'Guías cadenilla distribución', ref: '36311006', fig: 3, sys: 'dist', ex: [-120, 180, 80],
    build: () => mesh(merge(tr(box(5, 110, 6), -36, 85, 20), tr(box(5, 110, 6), -36, 85, -20)), 'black') });
  add({ id: 'tensor', n: 'Tensor cadenilla con tornillos', ref: 'DD101487 / 39195904 / DD101062', fig: 3, sys: 'dist', ex: [-80, 120, -160],
    note: 'Marca Advik según el catálogo.',
    build: () => mesh(merge(tr(rotX(cyl(8, 30, 16), -90 * D), -36, 95, -38), tr(box(24, 22, 6), -36, 95, -66)), 'cast') });
  add({ id: 'pin_guia_carc_dist', n: 'Pin guía carcasa (distribución) y tornillos 6x25', ref: '39099906 / 39074801', fig: 3, sys: 'dist', q: 4, ex: [-80, 160, -140],
    build: () => mesh(bolts([[-36, 104, -70], [-36, 86, -70]], [0, 0, -1], 6, 25, 'pan'), 'bolt') });
  add({ id: 'platina_culata', n: 'Platina culata con tornillos', ref: '31101104 / 39070201', fig: 2, sys: 'dist', ex: [80, 400, -60],
    note: 'Retiene el eje de levas de lado.',
    build: () => mesh(merge(tr(box(3, 22, 30), 24, K.CAMY, 0), bolts([[25.5, K.CAMY + 7, 10], [25.5, K.CAMY - 7, -10]], [1, 0, 0], 5, 8, 'pan')), 'steel') });
  function rocker(v, lk) {
    const piv0 = [v.z * 1.9, K.CAMY + 13];
    const tip = v === K.VIN ? K.TIPIN : K.TIPEX;
    const arm = shp([[piv0[0] - 6, piv0[1] - 5], [tip[0] - 5, tip[1] - 3], [tip[0] + 5, tip[1] + 3], [piv0[0] + 6, piv0[1] + 6]]);
    const o = new T.Group();
    o.add(mesh(merge(eX(arm, -5, 5, 0.6), cX(7, -6, 6, piv0[1], piv0[0], 16)).translate(0, -piv0[1], -piv0[0]), 'steel'));
    const h = new T.Group(); h.position.set(0, piv0[1], piv0[0]); h.add(o);
    kfn(o, (ob, A) => { ob.rotation.x = (v === K.VIN ? 1 : -1) * A[lk] * 0.045; });
    return h;
  }
  add({ id: 'balancines', n: 'Balancines', ref: 'DU101060', fig: 2, sys: 'culata', q: 2, ex: [0, 470, -40],
    note: 'Sin canastilla. El tornillo de cada balancín calibra la holgura de su válvula.',
    build: () => [rocker(K.VIN, 'liftIn'), rocker(K.VEX, 'liftEx')] });
  add({ id: 'pasador_bal', n: 'Pasadores balancines (8 mm)', ref: 'DU101191', fig: 2, sys: 'culata', q: 2, ex: [140, 470, -40],
    build: () => mesh(merge([K.VIN, K.VEX].map((v) => cX(4, -26, 26, K.CAMY + 13, v.z * 1.9, 12))), 'steel') });
  add({ id: 'torn_calib', n: 'Tornillos y tuercas de calibración', ref: 'DF101055 / 39097315', fig: 2, sys: 'culata', q: 4, ex: [0, 500, -40],
    build: () => mesh(merge([K.TIPIN, K.TIPEX].map((t) => merge(tr(cyl(2.5, 14, 10), 0, t[1] - 2, t[0]), tr(cyl(4.5, 3, 6), 0, t[1] + 9, t[0])))), 'bolt') });
  add({ id: 'tapa_culata', n: 'Tapa culata con kit de anillos', ref: '31101007 / 36DU1001', fig: 1, sys: 'tapa', ex: [0, 560, 0],
    build: () => { const s = shp(rrectPts(-48, -36, 36, 36, 12, 4)); return mesh(merge(tr(eY(s, 0, 16, 2), 0, K.HTOP + 1, 0)), 'cast'); } });
  add({ id: 'torn_tapa_culata', n: 'Tornillos tapa culata', ref: 'DD101351', fig: 1, sys: 'tapa', q: 2, ex: [0, 620, 0],
    build: () => mesh(bolts([[-20, K.HTOP + 17, 0], [20, K.HTOP + 17, 0]], [0, 1, 0], 6, 30, 'hex'), 'bolt') });
  add({ id: 'tapas_valv', n: 'Tapas de válvulas con tornillos', ref: '31101006 / 39167304', fig: 1, sys: 'tapa', q: 2, ex: [0, 470, 120],
    note: 'Dos tapas redondas para calibrar las válvulas sin quitar la tapa de culata.',
    build: () => mesh(merge([K.TIPIN, K.TIPEX].map((t) => tr(rotX(merge(cyl(17, 6, 28), bolts([0, 120, 240].map((a) => [13 * Math.cos(a * D), 6, 13 * Math.sin(a * D)]), [0, 1, 0], 4, 8, 'pan')), t[0] > 0 ? 70 * D : -70 * D), 0, t[1] + 4, t[0] + (t[0] > 0 ? 18 : -18)))), 'cast') });
  add({ id: 'aran_culata_19', n: 'Arandelas (culata)', ref: '59110004', fig: 1, sys: 'tapa', q: 2, ex: [0, 600, 40],
    build: () => mesh(merge([-20, 20].map((x) => tr(ring(7, 3.2, 1, 14), x, K.HTOP + 16.5, 0))), 'copper') });
  add({ id: 'bujia', n: 'Bujía Champion P-RZ9HC', ref: 'DD111018', fig: 21, sys: 'enc', ex: [80, 200, 160],
    build: () => mesh(merge(tr(aDir(merge(cyl(5.5, 14, 12), tr(cyl(8, 8, 6), 0, 14, 0), tr(cyl(4.5, 16, 14), 0, 22, 0)), [0.55, 0.3, 0.78]), 14 + 0.55 * 8, K.CYLTOP + 10 + 0.3 * 8, 10 + 0.78 * 8)), 'ceramic') });
})();
