/* model2.js: válvulas, eje de levas, distribución, tapa de culata, caja de cambios y selector */
(function () {
  'use strict';
  const M = window.M3D, g = M.G, T = g.T, K = M.K;
  const { merge, mesh, cX, cY, cZ, cD, rX, rY, bx, shp, pth, hole, arcPts, rrectPts, hullCircles,
    eX, eY, xz, gearPts, gearX, sprocketShape, bolts, bearingX, lathe, torus, spring, tr, aX, cyl, ring, sphere } = g;
  const D = Math.PI / 180;
  const add = M.add, piv = M.piv, kfn = M.kfn, grp = M.grp, sx = M.sx;
  const { MS, CS, DR, FC, FM, SS, CHX, SHY } = K;
  const CAMY = K.CAMY, ch = K.chain;

  /* ================= VÁLVULAS (figura 3) ================= */
  const VU = { i: [0, 0.927, -0.375], e: [0, 0.927, 0.375] };
  const VP = { i: [-5, 158.5, -13], e: [5, 158.5, 12] };
  function vFrame(w, kids, along) {
    const f = new T.Group();
    f.position.set(VP[w][0], VP[w][1], VP[w][2]);
    f.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(VU[w][0], VU[w][1], VU[w][2]).normalize());
    (Array.isArray(kids) ? kids : [kids]).forEach((c) => f.add(c));
    if (along) { const u = VU[w]; sx(f, [u[0] * along, u[1] * along, u[2] * along]); }
    return f;
  }
  const mover = (w, kids) => kfn(grp(kids), (o, A) => { o.position.y = -(w === 'i' ? A.liftIn : A.liftEx); });
  const valveGeo = (rh) => lathe([[0, -2.2], [rh, -2.2], [rh, -1], [4.6, 4.5], [2.75, 9.5], [2.75, 62], [0, 62]], 28);
  add({
    id: 'valv_adm', n: 'Válvula de admisión', ref: 'BJX14710A1Z04', fig: 3, sys: 'culata', ex: [0, 370, 0],
    tq: 'Holgura en frío: 0,05–0,08 mm', note: 'La más grande. Entra por debajo de la culata, vástago aceitado.',
    build: () => vFrame('i', mover('i', mesh(valveGeo(13.5), 'steel')), -55)
  });
  add({
    id: 'valv_esc', n: 'Válvula de escape', ref: 'BJX14720A1Z04', fig: 3, sys: 'culata', ex: [0, 370, 0],
    tq: 'Holgura en frío: 0,08–0,12 mm', note: 'La más pequeña, del lado del escape.',
    build: () => vFrame('e', mover('e', mesh(valveGeo(11.5), 'dark')), -55)
  });
  const both = (fn) => ['i', 'e'].map(fn);
  add({
    id: 'reten_valv', n: 'Retén de válvula', ref: 'PGA14730A0A00', q: 2, fig: 3, sys: 'culata', ex: [0, 370, 0],
    note: 'Nuevos en cada reparación: evitan que el aceite baje por la guía.',
    build: () => both((w) => vFrame(w, mesh(merge(tr(ring(5.2, 2.8, 5, 16), 0, 21.5, 0), tr(ring(4.2, 2.8, 4, 16), 0, 17.5, 0)), 'rubber'), 22))
  });
  add({
    id: 'aran_res_inf', n: 'Arandela de resorte (asiento)', ref: 'FJA14753A0A00', q: 2, fig: 3, sys: 'culata', ex: [0, 370, 0],
    build: () => both((w) => vFrame(w, mesh(tr(ring(11, 5.4, 1, 20), 0, 27, 0), 'steel'), 36))
  });
  const springDef = (id, n, ref, R, wire, turns, al) => add({
    id, n, ref, q: 2, fig: 3, sys: 'culata', ex: [0, 370, 0],
    note: 'Si el resorte es progresivo, las espiras más juntas van hacia la culata.',
    build: () => both((w) => {
      const s = kfn(grp(mesh(spring(R, wire, turns, 30), 'steel')), (o, A) => { o.scale.y = (30 - (w === 'i' ? A.liftIn : A.liftEx)) / 30; });
      s.position.y = 28;
      return vFrame(w, s, al);
    })
  });
  springDef('res_ext', 'Resorte externo de válvula', 'BJX14755A0Z50', 8.8, 1.5, 5.5, 62);
  springDef('res_int', 'Resorte interno de válvula', 'BJX14756A0Z50', 6, 1.15, 7.5, 48);
  add({
    id: 'aran_res_sup', n: 'Arandela de resorte (retenedor)', ref: 'BJX14751A0A00', q: 2, fig: 3, sys: 'culata', ex: [0, 370, 0],
    build: () => both((w) => vFrame(w, mover(w, mesh(merge(tr(ring(10, 3.4, 1.6, 20), 0, 58, 0), tr(ring(6.6, 3.4, 1.6, 20), 0, 59.6, 0)), 'steel')), 96))
  });
  add({
    id: 'cunas_valv', n: 'Cuña de válvula', ref: 'PGA14752A0A00', q: 4, fig: 3, sys: 'culata', ex: [0, 370, 0],
    note: 'Dos por válvula. Se asientan comprimiendo el resorte con el prensa-válvulas.',
    build: () => both((w) => {
      const c = (ph) => lathe([[2.8, 59], [4.3, 59], [3.7, 62.2], [2.8, 62.2], [2.8, 59]], 8, ph, Math.PI - 0.5);
      return vFrame(w, mover(w, mesh(merge(c(0.25), c(Math.PI + 0.25)), 'dark')), 112);
    })
  });

  /* ================= EJE DE LEVAS, BALANCINES Y SOPORTE ================= */
  function lobeShape(lam) {
    const pts = [];
    for (let i = 0; i < 72; i++) {
      const psi = (i / 72) * Math.PI * 2;
      let dlt = psi - lam;
      dlt = Math.atan2(Math.sin(dlt), Math.cos(dlt));
      const r = 13.5 + 5.5 * M.bump(dlt / (59 * D));
      pts.push([r * Math.sin(psi), r * Math.cos(psi)]);
    }
    return shp(pts);
  }
  add({
    id: 'eje_levas', n: 'Eje de levas', ref: 'FJA14100A1A00', fig: 3, sys: 'dist', ex: [0, 455, 0],
    note: 'Gira a la mitad de vueltas del cigüeñal. En PMS de compresión las dos levas miran hacia abajo.',
    build: () => piv(CAMY, 0, 'cam', mesh(merge(
      cX(7, -45, 30, 0, 0), cX(10, -40, -28, 0, 0), cX(10, 22, 30, 0, 0), cX(12, -49.5, -45, 0, 0),
      eX(lobeShape(109.7 * D), -10, -1, 0.5), eX(lobeShape(-109.7 * D), 1, 10, 0.5)), 'steel'))
  });
  add({
    id: 'pin_levas', n: 'Piñón del eje de levas', ref: 'FJA14321A0A00', fig: 3, sys: 'dist', ex: [-60, 455, 0],
    note: 'Con la «T» de la volante en su marca se alinean sus dos rayas laterales; en este tipo de motor quedan a ras del borde de la culata.',
    build() {
      const s = g.sprocketShape(32, ch.R2, 1.7, 7);
      [0, 120, 240].forEach((a) => hole(s, 19 * Math.cos(a * D + 0.5), 19 * Math.sin(a * D + 0.5), 6.5));
      const marks = [-1, 1].map((sg) => {
        const a = sg * Math.PI / 2 - K.PHcam;
        return tr(g.rotX(bx(0.6, 7, 1.6, -52.8, 27, 0), a), 0, 0, 0);
      });
      return piv(CAMY, 0, 'cam', [mesh(eX(s, -52.5, -49.5, 0.3), 'gear'), mesh(merge(marks), 'mark')], K.PHcam);
    }
  });
  add({
    id: 'torn_pin_levas', n: 'Tornillo del piñón de levas', ref: 'PGA14324A0N03', q: 2, fig: 3, sys: 'dist', ex: [-105, 455, 0], tq: '10 N·m',
    build: () => piv(CAMY, 0, 'cam', mesh(bolts([[-52.5, 9, 0], [-52.5, -9, 0]], [-1, 0, 0], 5, 12, 'hex'), 'bolt'), K.PHcam)
  });
  add({
    id: 'platina_tope_levas', n: 'Platina tope (eje de levas)', ref: 'FJA14137A0A00', fig: 1, sys: 'dist', ex: [50, 455, 0],
    note: 'Impide que el eje de levas se salga de lado.',
    build: () => mesh(bx(2.5, 14, 30, 31.75, CAMY + 2, 5), 'steel')
  });
  add({
    id: 'torn_614_cul', n: 'Tornillo 6x14 (platina del eje de levas)', ref: 'Q1840614F35', fig: 1, sys: 'dist', ex: [85, 455, 0], tq: '10 N·m',
    build: () => mesh(bolts([[33, CAMY - 1, 15]], [1, 0, 0], 6, 14), 'bolt')
  });
  add({
    id: 'soporte_bal', n: 'Soporte de balancines', ref: 'FJA14441A0A00', fig: 1, sys: 'dist', ex: [0, 530, 0],
    tq: 'Lo aprietan las 4 tuercas de culata: 40 N·m en cruz', note: 'Sujeta los balancines y cierra el eje de levas contra la culata.',
    build() {
      const s = shp(xz(rrectPts(-44, -49, 44, 49, 8, 5)));
      s.holes.push(pth(xz(rrectPts(-13, -11, 13, 11, 3, 3))));
      hole(s, -5, 36.5, 10.5); hole(s, 5, -36.5, 10.5);
      [[36, 36], [36, -36], [-36, 36], [-36, -36]].forEach((p) => hole(s, p[0], -p[1], 4.6));
      return mesh(merge(eY(s, 207, 213, 0.6),
        bx(17, 13, 12, -21.5, SHY, -17), bx(27, 13, 12, 16.5, SHY, -17), bx(27, 13, 12, -16.5, SHY, 17), bx(17, 13, 12, 21.5, SHY, 17)), 'cast');
    }
  });
  add({
    id: 'pin_guia_sop', n: 'Pin guía (soporte de balancines)', ref: 'PGA12218A0A00', fig: 1, sys: 'dist', ex: [0, 495, 0], note: 'Posición deducida: el catálogo no dice dónde va.',
    build: () => mesh(rY(6.2, 4.7, 203, 210, 36, 36, 16), 'bolt')
  });
  add({
    id: 'pasador_bal', n: 'Pasador de balancín', ref: 'FJA14413A0A00', q: 2, fig: 1, sys: 'dist', ex: [70, 530, 0],
    note: 'Eje sobre el que pivota cada balancín.',
    build: () => mesh(merge(cX(4.5, -30, 30, SHY, -17, 14), cX(4.5, -30, 30, SHY, 17, 14)), 'mach')
  });
  add({
    id: 'balancines', n: 'Balancín', ref: 'BJX14410A0A00', q: 2, fig: 1, sys: 'dist', ex: [0, 580, 0],
    tq: 'Contratuerca de calibración: 14–16 N·m', note: 'Con el tornillo de la punta se calibra la holgura de la válvula.',
    build() {
      const one = (sg, x0, x1) => {
        const s = shp(hullCircles([[0, 0, 7.5], [sg * 19.5, 2, 5], [-sg * 12.5, -8, 4.2]]));
        hole(s, 0, 0, 4.6);
        const xc = (x0 + x1) / 2;
        const geo = merge(eX(s, x0, x1, 0.8), cY(2.6, -5, 9, xc, sg * 19.5, 10), tr(cyl(4.6, 3.2, 6), xc, 6.5, sg * 19.5));
        const p = kfn(grp(mesh(geo, 'steel')), (o, A) => { o.rotation.x = sg * (sg < 0 ? A.liftIn : A.liftEx) / 19.5; });
        p.position.set(0, SHY, sg * 17);
        return p;
      };
      return [one(-1, -11, 1), one(1, -1, 11)];
    }
  });
  const studXZ = [[36, 36], [36, -36], [-36, 36], [-36, -36]];
  add({
    id: 'aran_culata', n: 'Arandela (tuercas de culata)', ref: 'GIA12344A0N02', q: 4, fig: 1, sys: 'dist', ex: [0, 610, 0],
    build: () => mesh(merge(studXZ.map((p) => rY(9, 4.3, 213, 214.6, p[0], p[1], 18))), 'bolt')
  });
  add({
    id: 'tuercas_culata', n: 'Tornillo/tuerca de culata M8', ref: 'FJA12313A0N03', q: 4, fig: 1, sys: 'dist', ex: [0, 645, 0], tq: '40 N·m, en cruz y en dos pasadas',
    note: 'Aprietan soporte de balancines, culata y cilindro contra la carcasa. Rosca y asiento aceitados.',
    build: () => mesh(merge(studXZ.map((p) => merge(tr(cyl(7.4, 9, 6), p[0], 214.6, p[1]), tr(sphere(6.2, 12, 8), p[0], 223.6, p[1]), tr(cyl(9, 1.6, 16), p[0], 214.6, p[1])))), 'bolt')
  });

  /* ================= CADENILLA, GUÍAS Y TENSOR ================= */
  add({
    id: 'cadenilla', n: 'Cadenilla de distribución', ref: 'FJA14350A0A00', fig: 3, sys: 'dist', ex: [-175, 60, 0],
    note: 'Une el cigüeñal con el eje de levas. El lado de atrás es el flojo: ahí trabaja el tensor.',
    build() {
      const N = ch.N;
      const rol = new T.InstancedMesh(g.crease(aX(cyl(1.75, 5.4, 8)).translate(-2.7, 0, 0)), M.mats.steel, N);
      const cap = shp(arcPts(0, ch.p / 2, 2.3, 0, Math.PI, 6).concat(arcPts(0, -ch.p / 2, 2.3, Math.PI, 2 * Math.PI, 6)).map((p) => [p[0], p[1]]));
      const pl = new T.InstancedMesh(g.crease(eX(cap, -0.45, 0.45)), M.mats.gear, N * 2);
      [rol, pl].forEach((m) => { m.castShadow = true; m.frustumCulled = false; });
      const mt = new T.Matrix4(), q = new T.Quaternion(), ax = new T.Vector3(1, 0, 0), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
      const grpC = grp([rol, pl]);
      grpC.position.x = CHX;
      kfn(grpC, (o, A, th) => {
        const s0 = ch.R1 * th;
        let a = ch.pos(s0);
        for (let i = 0; i < N; i++) {
          const b = ch.pos(s0 + (i + 1) * ch.p);
          mt.makeTranslation(0, a[0], a[1]);
          rol.setMatrixAt(i, mt);
          q.setFromAxisAngle(ax, Math.atan2(b[1] - a[1], b[0] - a[0]));
          const off = i % 2 ? 3.3 : 2.4;
          mt.compose(v.set(off, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), q, one); pl.setMatrixAt(i * 2, mt);
          mt.compose(v.set(-off, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), q, one); pl.setMatrixAt(i * 2 + 1, mt);
          a = b;
        }
        rol.instanceMatrix.needsUpdate = true; pl.instanceMatrix.needsUpdate = true;
      });
      return grpC;
    }
  });
  /* tramo recto delantero (f) o trasero (r): punto a fracción t y normal hacia afuera */
  function runPt(side, t, out) {
    const a = side === 'f' ? Math.PI / 2 + ch.d : 1.5 * Math.PI - ch.d;
    const ny = Math.cos(a), nz = Math.sin(a);
    const y = ch.R1 * ny + t * (CAMY + (ch.R2 - ch.R1) * ny), z = (ch.R1 + t * (ch.R2 - ch.R1)) * nz;
    return [z + nz * out, y + ny * out];
  }
  add({
    id: 'guia_cad', n: 'Guía de cadenilla', ref: 'FJA14610A1A00', fig: 3, sys: 'dist', ex: [-175, 60, 70],
    note: 'Guía fija del tramo delantero (el tenso).',
    build: () => mesh(eX(shp([runPt('f', 0.2, 2.6), runPt('f', 0.9, 2.6), runPt('f', 0.9, 7.2), runPt('f', 0.2, 7.2)]), CHX - 3.6, CHX + 3.6, 0.6), 'plastic')
  });
  add({
    id: 'guia_cad_tensor', n: 'Guía de cadenilla, lado tensor', ref: 'FJA14650A1A00', fig: 3, sys: 'dist', ex: [-175, 60, -70],
    note: 'Pivota abajo; el tensor la empuja contra el tramo flojo.',
    build() {
      const pts = [0.22, 0.4, 0.58, 0.74, 0.88].map((t, i) => runPt('r', t, 2.6 - [0, 1.2, 1.8, 1.2, 0][i]));
      const out = [0.88, 0.74, 0.58, 0.4, 0.22].map((t, i) => runPt('r', t, 7.4 - [0, 1.2, 1.8, 1.2, 0][i]));
      const pv = runPt('r', 0.22, 5);
      return mesh(merge(eX(shp(pts.concat(out)), CHX - 3.6, CHX + 3.6, 0.6), cX(4.5, CHX - 3.6, CHX + 3.6, pv[1], pv[0], 14)), 'plastic');
    }
  });
  const pvG = runPt('r', 0.22, 5);
  add({
    id: 'platina_guia', n: 'Platina soporte de la guía', ref: 'FJA14664A0A00', fig: 3, sys: 'dist', ex: [-205, 60, -70],
    build: () => mesh(eX(shp(hullCircles([[pvG[0], pvG[1], 6], [pvG[0] - 12, pvG[1] + 4, 6]])), CHX - 6, CHX - 3.8), 'steel')
  });
  add({
    id: 'torn_616_guia', n: 'Tornillo 6x16 (platina de la guía)', ref: 'Q1840616F35', fig: 3, sys: 'dist', ex: [-235, 60, -70], tq: '10 N·m',
    build: () => mesh(bolts([[CHX - 6, pvG[1] + 4, pvG[0] - 12]], [-1, 0, 0], 6, 16), 'bolt')
  });
  add({
    id: 'emp_tensor', n: 'Empaque del tensor', ref: 'FJA14519A2A00', fig: 3, sys: 'dist', ex: [0, 250, -55],
    build: () => mesh(bx(26, 40, 0.8, CHX, 118, -56.4), 'gasket')
  });
  add({
    id: 'tensor', n: 'Tensor de cadenilla', ref: 'FJA14500A0Z50', fig: 3, sys: 'dist', ex: [0, 250, -95], tq: 'Tornillos M6x22: 10 N·m',
    note: 'Se monta recogido y se libera al final. Después se dan dos vueltas a mano y se revisan las marcas.',
    build: () => mesh(merge(bx(26, 40, 4, CHX, 118, -58.8), cZ(9, -78, -60.8, CHX, 118, 20), cZ(4, -56.8, -35, CHX, 118, 12), cZ(5.5, -83, -78, CHX, 118, 6)), 'mach')
  });
  add({
    id: 'torn_622_tensor', n: 'Tornillo 6x22 (tensor)', ref: 'Q1840622F35', q: 2, fig: 3, sys: 'dist', ex: [0, 250, -150], tq: '10 N·m',
    build: () => mesh(bolts([[CHX, 132, -60.8], [CHX, 104, -60.8]], [0, 0, -1], 6, 22), 'bolt')
  });

  /* ================= ADMISIÓN Y TAPA DE CULATA (figuras 1 y 2) ================= */
  const dIn = [0, 0.34, -0.94];
  const inP = (s) => [0, 172 + 0.34 * s, -38 - 0.94 * s];
  add({
    id: 'anillo_ret_adm', n: 'Anillo retenedor (múltiple de admisión)', ref: 'PHY17318A0A00', fig: 1, sys: 'culata', ex: [0, 395, -60],
    build: () => mesh(tr(g.aDir(torus(15, 1.3), dIn), inP(24.8)[0], inP(24.8)[1], inP(24.8)[2]), 'rubber')
  });
  add({
    id: 'multiple', n: 'Múltiple de admisión', ref: 'FJA17310B4Z50', fig: 1, sys: 'culata', ex: [0, 410, -110],
    note: 'Une el carburador con la culata. Una entrada de aire aquí descompone el ralentí.',
    build: () => [mesh(tr(g.aDir(g.box(56, 5, 32), dIn), inP(27.5)[0], inP(27.5)[1], inP(27.5)[2]), 'cast'), mesh(g.rD(17.5, 13, 34, inP(30), dIn, 24), 'rubber')]
  });
  add({
    id: 'torn_622_mult', n: 'Tornillo 6x22 (múltiple de admisión)', ref: 'Q1840622F35', q: 2, fig: 1, sys: 'culata', ex: [0, 430, -165], tq: '10 N·m',
    build: () => mesh(bolts([[22, inP(30)[1], inP(30)[2]], [-22, inP(30)[1], inP(30)[2]]], dIn, 6, 22), 'bolt')
  });
  add({
    id: 'emp_tapa', n: 'Empaque de la tapa de culata', ref: 'FJA12312A1A00', fig: 2, sys: 'tapa', ex: [0, 690, 0],
    build() {
      const s = shp(xz(K.blk(-62, 46, 54, 10)));
      s.holes.push(pth(xz(rrectPts(-58, -50, 42, 50, 7, 4))));
      return mesh(eY(s, 205, 206.5), 'rubber');
    }
  });
  add({
    id: 'tapa_culata', n: 'Tapa de culata', ref: 'FJA12310A1B03', fig: 2, sys: 'tapa', ex: [0, 740, 0], tq: 'Tornillos: 10 N·m',
    note: 'Por aquí se calibran las válvulas.',
    build() {
      const o = K.blk(-62, 46, 54, 10);
      const s = shp(xz(o));
      s.holes.push(pth(xz(rrectPts(-58, -50, 42, 50, 7, 4))));
      const parts = [eY(s, 206.5, 236), eY(shp(xz(o)), 234, 244, 4)];
      [-30, -15, 0, 15, 30].forEach((z) => parts.push(bx(70, 3, 5, -8, 245, z)));
      parts.push(cY(9, 244, 246, -30, 0, 16), cY(9, 244, 246, 22, 0, 16), bx(16, 10, 6, 30, 226, 57));
      return mesh(merge(parts), 'castDark');
    }
  });
  add({
    id: 'sello_torn_tapa', n: 'Sello del tornillo de la tapa', ref: 'FJA12330A1A00', q: 2, fig: 2, sys: 'tapa', ex: [0, 790, 0],
    build: () => mesh(merge(rY(8, 3.2, 246, 247.6, -30, 0, 16), rY(8, 3.2, 246, 247.6, 22, 0, 16)), 'rubber')
  });
  add({
    id: 'torn_tapa', n: 'Tornillo de la tapa de culata', ref: 'FJA12341A0M01', q: 2, fig: 2, sys: 'tapa', ex: [0, 830, 0], tq: '10 N·m',
    build: () => mesh(bolts([[-30, 247.6, 0], [22, 247.6, 0]], [0, 1, 0], 6, 34), 'bolt')
  });
  add({
    id: 'conducto_tapa', n: 'Conducto de la tapa de culata', ref: 'FJA20650A0M01', fig: 2, sys: 'tapa', ex: [40, 740, 90],
    note: 'Toma del sistema de aire secundario.',
    build: () => mesh(merge(bx(20, 4, 12, 30, 226, 62), cZ(4.5, 62, 78, 30, 226, 12), cY(4.5, 226, 244, 30, 78, 12), sphere(4.5, 10, 8).translate(30, 226, 78)), 'bolt')
  });
  add({
    id: 'anillo_ret_cond', n: 'Anillo retenedor (conducto)', ref: 'FJA20672A0A00', fig: 2, sys: 'tapa', ex: [40, 740, 60],
    build: () => mesh(tr(g.aZ(torus(4.5, 1, 6, 16)), 30, 226, 60.5), 'rubber')
  });
  add({
    id: 'torn_612_tapa', n: 'Tornillo 6x12 (conducto)', ref: 'Q1840612F35', fig: 2, sys: 'tapa', ex: [40, 740, 130], tq: '10 N·m',
    build: () => mesh(bolts([[23, 226, 64]], [0, 0, 1], 6, 12), 'bolt')
  });
  add({
    id: 'torn_614_tapa', n: 'Tornillo 6x14 (conducto)', ref: 'Q1840614F35', fig: 2, sys: 'tapa', ex: [40, 740, 130], tq: '10 N·m',
    build: () => mesh(bolts([[37, 226, 64]], [0, 0, 1], 6, 14), 'bolt')
  });
  add({
    id: 'anillo_ret_tapa', n: 'Anillo retenedor (tapa)', ref: 'GIA15131A1A00', fig: 2, sys: 'tapa', ex: [0, 705, 0], note: 'Posición deducida: el catálogo no dice dónde va.',
    build: () => mesh(tr(torus(5, 1.1, 6, 16), -45, 206, 0), 'rubber')
  });
  add({
    id: 'aran_tapa', n: 'Arandela (tapa de culata)', ref: 'GIA12315A0A00', fig: 2, sys: 'tapa', ex: [0, 715, 0], note: 'Posición deducida: el catálogo no dice dónde va.',
    build: () => mesh(rY(7, 3.3, 206, 207.2, 20, 30, 16), 'copper')
  });

  /* ================= CAJA DE CAMBIOS (figura 10) ================= */
  const collar = (x0, x1, ri) => merge(rX(13, ri, x0, x0 + 1.5, 0, 0), rX(10.4, ri, x0 + 1.5, x1 - 1.5, 0, 0), rX(13, ri, x1 - 1.5, x1, 0, 0));
  const TEX = [0, 30, -70], CEX = [0, -20, -175];
  const gx = (x) => (x / 13) * 24;
  const mAdd = (id, n, ref, key, y, z, base, x, geoFn, o) => add(Object.assign({
    id, n, ref, fig: 10, sys: 'caja', ex: [base[0] + gx(x), base[1], base[2]],
    build: () => piv(y, z, key, mesh(geoFn(), (o && o.mat) || 'gear'))
  }, o || {}));
  add({
    id: 'eje_clutch', n: 'Eje clutch (primario)', ref: 'FJA23610A0A00', fig: 10, sys: 'caja', ex: TEX,
    note: 'Recibe el giro del clutch. La primera viene tallada en el eje. Entra a la carcasa junto con el eje de salida.',
    build: () => piv(MS.y, MS.z, 'main', mesh(merge(cX(8, -34, 100, 0, 0), cX(6, -44, -34, 0, 0, 16), cX(8.5, 32, 44, 0, 0), gearX(13, 1.736, 22, 30, 0),
      gearX(16, 1.05, -6, 10, 0, 0.9), gearX(15, 1.15, 77, 100, 0, 0.9), cX(6, 100, 107, 0, 0, 16)), 'steel'))
  });
  mAdd('pin2_ec', 'Piñón de 2.ª, eje clutch (19 dientes)', 'FJA23621A0A00', 'main', MS.y, MS.z, TEX, -26, () => gearX(19, 1.736, -30, -22, 8));
  mAdd('pin3_ec', 'Piñón de 3.ª, eje clutch (23 dientes)', 'FJA23631A1A00', 'main', MS.y, MS.z, TEX, 0, () => merge(gearX(23, 1.736, -4, 4, 8.6), collar(4, 9, 8.6)), { note: 'Deslizante: lo mueve una horquilla.' });
  mAdd('pin4_ec', 'Piñón de 4.ª, eje clutch (26 dientes)', 'FJA23641A1A00', 'main', MS.y, MS.z, TEX, 13, () => gearX(26, 1.704, 9, 17, 10.5));
  mAdd('buje4_ec', 'Buje del piñón de 4.ª, eje clutch', 'FJA23643A0A00', 'main', MS.y, MS.z, TEX, 13, () => rX(10.5, 8, 9, 17, 0, 0), { mat: 'bronze', ex: [gx(13), 85, -70] });
  mAdd('pin5_ec', 'Piñón de 5.ª, eje clutch (28 dientes)', 'FJA23651A1A00', 'main', MS.y, MS.z, TEX, -13, () => gearX(28, 1.704, -17, -9, 10.5));
  mAdd('buje5_ec', 'Buje del piñón de 5.ª, eje clutch', 'FJA23652A0A00', 'main', MS.y, MS.z, TEX, -13, () => merge(rX(10.5, 8, -17, -13.1, 0, 0), rX(10.5, 8, -12.9, -9, 0, 0)), { mat: 'bronze', q: 2, ex: [gx(-13), 85, -70] });
  mAdd('pin_seg_ec', 'Pin de seguridad, eje clutch', 'FJA23672A0A00', 'main', MS.y, MS.z, TEX, 0, () => merge(tr(aX(torus(8.9, 0.8, 6, 18, 5.6)), -8.4, 0, 0), tr(aX(torus(8.9, 0.8, 6, 18, 5.6)), 17.7, 0, 0)), { mat: 'dark', q: 2, ex: [0, 110, -70], note: 'Seguros (circlips): con el filo vivo hacia el lado que no recibe carga.' });
  mAdd('aran_ec_a', 'Arandela de caja, eje clutch', 'FJA23674A0A00', 'main', MS.y, MS.z, TEX, 34, () => rX(13, 8.2, 30.2, 31.2, 0, 0), { mat: 'bolt' });
  mAdd('aran_ec_b', 'Arandela de caja, eje clutch', 'FJA23675A0A00', 'main', MS.y, MS.z, TEX, -36, () => merge(rX(12.5, 8.2, -21.6, -20.7, 0, 0), rX(12.5, 8.2, -31.2, -30.3, 0, 0)), { mat: 'bolt', q: 2 });
  add({
    id: 'eje_salida', n: 'Eje piñón de salida (secundario)', ref: 'FJA23770A1A00', fig: 10, sys: 'caja', ex: CEX,
    note: 'En su punta izquierda va el piñón de salida de la cadena.',
    build: () => mesh(merge(cX(10, -64, 32, CS.y, CS.z), cX(8.5, 32, 44, CS.y, CS.z), tr(gearX(20, 1.05, 6, 20, 0, 0.9), 0, CS.y, CS.z), tr(gearX(20, 1.05, -20, -6, 0, 0.9), 0, CS.y, CS.z), tr(gearX(18, 1.15, -64, -52, 0, 0.9), 0, CS.y, CS.z)), 'steel')
  });
  mAdd('pin1_es', 'Piñón de 1.ª, eje de salida (40 dientes)', 'FJA23711A0A00', 'c1', CS.y, CS.z, CEX, 26, () => gearX(40, 1.736, 22, 30, 12));
  mAdd('buje1_es', 'Buje del piñón de 1.ª, eje de salida', 'FJA23712A0Z02', 'c1', CS.y, CS.z, CEX, 26, () => rX(12, 10, 22, 30, 0, 0), { mat: 'bronze', ex: [gx(26), -85, -175] });
  mAdd('pin2_es', 'Piñón de 2.ª, eje de salida (34 dientes)', 'FJA23721A0A00', 'c2', CS.y, CS.z, CEX, -26, () => gearX(34, 1.736, -30, -22, 12));
  add({
    id: 'buje_es', n: 'Buje de piñón, eje de salida', ref: 'FJA23722A0A00', q: 2, fig: 10, sys: 'caja', ex: [0, -85, -175],
    build: () => [sx(mesh(rX(12, 10, -30, -22, CS.y, CS.z), 'bronze'), [gx(-26), 0, 0]), mesh(rX(12, 10, -4, 4, CS.y, CS.z), 'bronze')]
  });
  mAdd('pin3_es', 'Piñón de 3.ª, eje de salida (30 dientes)', 'FJA23731A1A00', 'c3', CS.y, CS.z, CEX, 0, () => gearX(30, 1.736, -4, 4, 12));
  mAdd('pin4_es', 'Piñón de 4.ª, eje de salida (28 dientes)', 'FJA23741A1A00', 'c4', CS.y, CS.z, CEX, 13, () => merge(gearX(28, 1.704, 9, 17, 10.6), collar(17, 22, 10.6)), { note: 'Deslizante: lo mueve una horquilla.' });
  mAdd('pin5_es', 'Piñón de 5.ª, eje de salida (26 dientes)', 'FJA23751A1A00', 'c5', CS.y, CS.z, CEX, -13, () => merge(gearX(26, 1.704, -17, -9, 10.6), collar(-22, -17, 10.6)), { note: 'Deslizante: lo mueve una horquilla.' });
  add({
    id: 'pin_seg_es', n: 'Pin de seguridad, eje de salida', ref: 'FJA23772A0A00', fig: 10, sys: 'caja', ex: [0, -110, -175],
    build: () => mesh(tr(aX(torus(10.8, 0.8, 6, 18, 5.6)), 4.6, CS.y, CS.z), 'dark')
  });
  add({
    id: 'aran_es_a', n: 'Arandela de caja, eje de salida', ref: 'FJA23773A0A00', q: 3, fig: 10, sys: 'caja', ex: [0, -135, -175],
    build: () => mesh(merge(rX(14, 10.2, 30.2, 31, CS.y, CS.z), rX(14, 10.2, -31, -30.2, CS.y, CS.z), rX(14, 10.2, 4.9, 5.6, CS.y, CS.z)), 'bolt')
  });
  add({
    id: 'aran_es_b', n: 'Arandela de caja, eje de salida', ref: 'FJA23774A0A00', q: 2, fig: 10, sys: 'caja', ex: [0, -160, -175],
    build: () => mesh(merge(rX(13.5, 10.2, -5.2, -4.5, CS.y, CS.z), rX(13.5, 10.2, 8.2, 8.9, CS.y, CS.z)), 'bolt')
  });
  add({
    id: 'aran_es_c', n: 'Arandela de caja, eje de salida', ref: 'FJA23775A0A00', fig: 10, sys: 'caja', ex: [0, -185, -175],
    build: () => mesh(rX(13.5, 10.2, -8.9, -8.2, CS.y, CS.z), 'bolt')
  });
  const brg = (id, n, ref, od, idd, x0, x1, S, exx, note) => add({
    id, n, ref, fig: 10, sys: 'caja', ex: [exx, 0, 0], note, build: () => mesh(bearingX(od, idd, x0, x1, S.y, S.z), 'mach')
  });
  brg('rod_6203_ec', 'Rodamiento de bolas 6203 (eje clutch)', 'FB093850A8A00', 40, 17, 32, 44, MS, 55, 'Lado derecho del eje clutch.');
  brg('rod_6201', 'Rodamiento de bolas 6201-RS (eje clutch)', 'Q965D6201', 32, 12, -44, -34, MS, -55, 'Lado izquierdo del eje clutch.');
  brg('rod_6203_es', 'Rodamiento de bolas 6203 (eje de salida)', 'Q9656203F', 40, 17, 32, 44, CS, 55, 'Lado derecho del eje de salida.');
  brg('rod_6204', 'Rodamiento de bolas 6204 (eje de salida)', 'Q9656204P6F', 47, 20, -46, -32, CS, -55, 'Lado izquierdo, el del piñón de salida.');
  add({
    id: 'reten_es', n: 'Retén del eje de salida', ref: 'GIA23790A5A00', fig: 10, sys: 'caja', ex: [-140, 0, 0],
    note: 'Nuevo, con el labio aceitado. Si gotea aquí, mancha la cadena.',
    build: () => mesh(rX(15, 10.2, -52.5, -46.5, CS.y, CS.z, 24), 'rubber')
  });
  add({
    id: 'pin_salida', n: 'Piñón de salida', ref: 'GLX22711A1Z52', fig: 10, sys: 'caja', ex: [-185, 0, 0],
    note: 'Arrastra la cadena de la rueda.',
    build: () => mesh(tr(eX(sprocketShape(14, (14 * 12.7) / (2 * Math.PI), 4.2, 10.4, 3.6), -60, -53.5, 0.8), 0, CS.y, CS.z), 'gear')
  });
  add({
    id: 'platina_ps', n: 'Platina del piñón de salida', ref: 'GIA22712A0N03', fig: 10, sys: 'caja', ex: [-215, 0, 0],
    build() {
      const s = shp(hullCircles([[14, 0, 6.5], [-14, 0, 6.5], [0, 0, 15]]));
      hole(s, 0, 0, 10.2);
      return mesh(tr(eX(s, -62.2, -60.2), 0, CS.y, CS.z), 'steel');
    }
  });
  add({
    id: 'torn_610_ps', n: 'Tornillo 6x10 (piñón de salida)', ref: 'Q150D0610F35', q: 2, fig: 10, sys: 'caja', ex: [-245, 0, 0], tq: '10 N·m',
    build: () => mesh(bolts([[-62.2, CS.y, CS.z + 14], [-62.2, CS.y, CS.z - 14]], [-1, 0, 0], 6, 10), 'bolt')
  });

  /* ================= SELECTOR DE CAMBIOS (figura 11) ================= */
  const SEX = [0, -150, -30];
  add({
    id: 'eje_selector', n: 'Eje selector de cambios (tambor)', ref: 'FJA24211A0A00', fig: 11, sys: 'sel', ex: SEX,
    note: 'Sus ranuras mueven las tres horquillas. Con todo montado deben entrar las 5 marchas girándolo a mano.',
    build: () => mesh(tr(aX(lathe([[0, -46], [8, -46], [8, -30], [18, -30], [18, -22], [14, -22], [14, -17], [18, -17], [18, 4], [14, 4], [14, 9], [18, 9], [18, 17], [14, 17], [14, 22], [18, 22], [18, 30], [10, 30], [10, 48], [0, 48]], 36)), 0, DR.y, DR.z), 'steel')
  });
  function forkG(x, S, Gx, rg) {
    const a = Math.atan2(S.y - Gx.y, S.z - Gx.z);
    const claw = arcPts(Gx.z, Gx.y, rg + 6, a - 1.3, a + 1.3, 16).concat(arcPts(Gx.z, Gx.y, rg, a + 1.3, a - 1.3, 16));
    const dy = DR.y - S.y, dz = DR.z - S.z, dl = Math.hypot(dy, dz);
    return merge(eX(shp(claw), x - 2.2, x + 2.2),
      eX(shp(hullCircles([[S.z, S.y, 8], [Gx.z + (rg + 3) * Math.cos(a), Gx.y + (rg + 3) * Math.sin(a), 5]])), x - 2.2, x + 2.2),
      rX(8.5, 5, x - 7, x + 7, S.y, S.z), cD(3, dl - 21.5, [x, S.y + (dy / dl) * 7, S.z + (dz / dl) * 7], [0, dy / dl, dz / dl], 10));
  }
  add({
    id: 'horq_a', n: 'Horquilla de cambios (eje de salida)', ref: 'FJA24411A0A00', q: 2, fig: 11, sys: 'sel', ex: [0, -95, -230],
    note: 'Mueven los piñones deslizantes de 4.ª y 5.ª del eje de salida.',
    build: () => [sx(mesh(forkG(19.5, FC, CS, 10.6), 'steel'), [35, 0, 0]), sx(mesh(forkG(-19.5, FC, CS, 10.6), 'steel'), [-35, 0, 0])]
  });
  add({
    id: 'horq_b', n: 'Horquilla de cambios (eje clutch)', ref: 'FJA24412A0A00', fig: 11, sys: 'sel', ex: [0, -120, 70],
    note: 'Mueve el piñón deslizante de 3.ª del eje clutch.',
    build: () => mesh(forkG(6.5, FM, MS, 10.6), 'steel')
  });
  add({
    id: 'eje_horq_a', n: 'Eje de horquillas (eje de salida)', ref: 'FJA24421A0A00', fig: 11, sys: 'sel', ex: [0, -125, -230],
    build: () => mesh(cX(5, -37, 37, FC.y, FC.z, 14), 'mach')
  });
  add({
    id: 'eje_horq_b', n: 'Eje de horquilla (eje clutch)', ref: 'FJA24422A0A00', fig: 11, sys: 'sel', ex: [0, -150, 70],
    build: () => mesh(cX(5, -37, 37, FM.y, FM.z, 14), 'mach')
  });
  add({
    id: 'pin_selector', n: 'Pin del eje selector', ref: 'FJA24222A0A00', q: 2, fig: 11, sys: 'sel', ex: [140, -150, -30],
    build: () => mesh(merge(cX(2, 44, 51.5, DR.y + 9, DR.z, 10), cX(2, 44, 51.5, DR.y - 9, DR.z, 10)), 'mach')
  });
  add({
    id: 'estrella', n: 'Estrella del eje selector', ref: 'FJA24220A0A00', fig: 11, sys: 'sel', ex: [170, -150, -30],
    note: 'Sus valles fijan cada marcha contra el rodillo de la leva.',
    build() {
      const pts = [];
      for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, r = 17 + 3 * Math.cos(6 * a); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
      const s = shp(pts);
      hole(s, 0, 0, 3.2);
      return mesh(tr(eX(s, 48, 53, 0.5), 0, DR.y, DR.z), 'steel');
    }
  });
  add({
    id: 'torn_620_estrella', n: 'Tornillo 6x20 (estrella selectora)', ref: 'FB093131B9N01', fig: 11, sys: 'sel', ex: [205, -150, -30], tq: '10 N·m',
    build: () => mesh(bolts([[53, DR.y, DR.z]], [1, 0, 0], 6, 20), 'bolt')
  });
  const LV = { py: K.DR.y + 36, pz: K.DR.z - 36, ry: K.DR.y + 19.2, rz: K.DR.z - 14.4 };
  add({
    id: 'res_leva', n: 'Resorte de la leva', ref: 'FJA24323A0Z50', fig: 11, sys: 'sel', ex: [140, -60, -60],
    build: () => mesh(merge(tr(aX(spring(8, 0.9, 2.5, 2.4)), 46.4, LV.py, LV.pz), cD(0.9, 20, [47.5, LV.py + 8, LV.pz], [0, -0.6, 0.8], 6)), 'steel')
  });
  add({
    id: 'leva_cambios', n: 'Leva del eje de cambios (tope)', ref: 'FJA24310A0A00', fig: 11, sys: 'sel', ex: [165, -60, -60],
    note: 'Su rodillo cae en los valles de la estrella y deja cada marcha en su sitio.',
    build() {
      const s = shp(hullCircles([[LV.pz, LV.py, 6.5], [LV.rz, LV.ry, 4]]));
      hole(s, LV.pz, LV.py, 3.2);
      return mesh(merge(eX(s, 49, 52), cX(5.5, 48, 54, LV.ry, LV.rz, 16)), 'steel');
    }
  });
  add({
    id: 'aran_leva', n: 'Arandela (leva)', ref: 'FJA24322A0Z02', fig: 11, sys: 'sel', ex: [190, -60, -60],
    build: () => mesh(rX(7, 3.2, 52, 53.5, LV.py, LV.pz, 16), 'bolt')
  });
  add({
    id: 'torn_leva', n: 'Tornillo de la leva', ref: 'FJA24321A0Z02', fig: 11, sys: 'sel', ex: [215, -60, -60], tq: '10 N·m',
    build: () => mesh(bolts([[53.5, LV.py, LV.pz]], [1, 0, 0], 6, 15), 'bolt')
  });
  add({
    id: 'torn_ajuste', n: 'Tornillo de ajuste (retorno del eje de cambios)', ref: 'FJA24131A0Z01', fig: 11, sys: 'sel', ex: [150, -210, -80],
    note: 'Entre las dos patas del resorte: centra el pedal después de cada cambio.',
    build: () => mesh(merge(bolts([[49, SS.y + 22, SS.z + 12]], [1, 0, 0], 8, 12, 'hex'), cX(3, 54, 60, SS.y + 22, SS.z + 12, 10)), 'bolt')
  });
  add({
    id: 'eje_cambios', n: 'Eje de cambios', ref: 'FJA24100A0N02', fig: 11, sys: 'sel', ex: [40, -215, -80],
    note: 'Del pedal (izquierda) al mecanismo que gira la estrella (derecha).',
    build() {
      const arm = shp(hullCircles([[SS.z, SS.y, 11], [DR.z - 12, DR.y - 15, 7]]));
      const d1 = [0, 22 - 3, 12 - 5], d2 = [0, 22 + 3, 12 + 5];
      return mesh(merge(cX(7, -122, 60, SS.y, SS.z, 18), tr(gearX(18, 0.8, -136, -122, 0, 0.6), 0, SS.y, SS.z), eX(arm, 55, 58, 0.5),
        tr(aX(spring(11, 1.5, 3, 7)), 47, SS.y, SS.z), cD(1.5, 27, [48, SS.y, SS.z], d1, 6), cD(1.5, 30, [53, SS.y, SS.z], d2, 6)), 'steel');
    }
  });
})();
