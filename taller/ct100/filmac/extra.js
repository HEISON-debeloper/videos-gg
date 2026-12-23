/* extra.js: carburador de cortina en corte (didáctico, formas aproximadas): cuerpo, cuba, cortina, aguja, boquerel de alta y de baja, flota. */
(function () {
  const M = window.M3D, g = M.G, T = g.T, { merge, mesh, tr, cyl, box, lathe, sphere, spring, eX, shp, rrectPts } = g;
  const mk = (n, o) => { M.mats[n] = new T.MeshStandardMaterial(o); M.mats[n].name = n; };
  mk('cvCuerpo', { color: 0x9ba3ad, metalness: 0.35, roughness: 0.6 });
  mk('cvCorte', { color: 0x2f5688, metalness: 0.05, roughness: 0.6 });
  mk('cvCortina', { color: 0xd5dae0, metalness: 0.55, roughness: 0.35 });
  mk('cvAguja', { color: 0xf2f4f6, metalness: 0.3, roughness: 0.3 });
  mk('cvLaton', { side: T.DoubleSide, color: 0xc98a2c, metalness: 0.45, roughness: 0.4 });
  mk('cvBaja', { side: T.DoubleSide, color: 0xe8560f, metalness: 0.3, roughness: 0.4 });
  mk('cvFlota', { color: 0xf0ead8, metalness: 0, roughness: 0.6 });
  mk('cvGas', { color: 0xff8a00, emissive: 0x5a2600, metalness: 0, roughness: 0.4, transparent: true, opacity: 0.5, depthWrite: false });
  mk('cvMugre', { color: 0x2b1a0e, metalness: 0, roughness: 0.95 });
  mk('cvBroca', { color: 0xaab2bb, metalness: 0.7, roughness: 0.3 });
  mk('cvRojo', { color: 0xb00c04, metalness: 0, roughness: 0.8, emissive: 0x8a0600 });
  const e = M.E(150, -60), C = M.CARB = { y: e.y + 7, z: e.z - 46 };
  const P = (pts) => shp(pts.map((p) => [p[0] + C.z, p[1] + C.y]));
  const ext = (pts, x0, x1) => eX(P(pts), x0, x1);
  const rect = (z0, z1, y0, y1) => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
  const at = (q, z, y, x) => tr(q, x || 0, C.y + y, C.z + z);
  const half = (pts, z, seg) => at(lathe(pts, seg || 24, Math.PI, Math.PI), z, 0); /* media pieza, abierta hacia la cámara */
  const A = (id, n, build) => M.add({ id, n, ref: '', fig: 0, sys: 'adm', bike: true, ex: [0, 0, 0], build });
  const cara = (z, ri, ro, y0, y1) => [ext(rect(z - ro, z - ri, y0, y1), -0.3, 0.15), ext(rect(z + ri, z + ro, y0, y1), -0.3, 0.15)];
  /* cuerpo: pared del fondo + piezas cortadas con las cavidades */
  const TOPL = [[-44, 10], [-24, 8.4], [-10.6, 8.4], [-10.6, 52], [-14.5, 52], [-14.5, 15], [-44, 15]], TOPR = TOPL.map((p) => [-p[0], p[1]]).reverse();
  const FL = [[-44, -15], [-3.3, -15], [-3.3, -8], [-14, -8], [-24, -8.4], [-44, -10]], FM = [[3.3, -15], [12.5, -15], [12.5, -8], [3.3, -8]], FR = [[15.5, -15], [44, -15], [44, -10], [24, -8.4], [15.5, -8]];
  const BODY = [TOPL, TOPR, FL, FM, FR];
  const CUBA = [rect(-27, -23.5, -54, -15.6), rect(23.5, 27, -54, -15.6), rect(-23.5, 23.5, -54, -50.5)];
  A('cv_cuerpo', 'Cuerpo del carburador', () => [
    mesh(merge(ext(rect(-44, 44, -15, 15), -17, -13), ext(rect(-14.5, 14.5, 15, 52), -17, -13), BODY.map((b) => ext(b, -13, 0))), 'cvCuerpo'),
    mesh(merge(BODY.map((b) => ext(b, 0, 0.7))), 'cvCorte'),
    mesh(merge(ext(rect(-17, 17, 52, 57), -17, 0), at(cyl(3, 16, 18), 0, 57, -4)), 'castDark')
  ]);
  A('cv_cuba', 'Cuba', () => [
    mesh(merge(ext(rect(-27, 27, -54, -15.6), -17, -13), CUBA.map((b) => ext(b, -13, 0))), 'cvCuerpo'),
    mesh(merge(CUBA.map((b) => ext(b, 0, 0.7))), 'cvCorte')
  ]);
  A('cv_cortina', 'Cortina', () => mesh(merge(ext([[-10, 0.5], [-3, -6.6], [-2, -6.6], [-2, 30], [-10, 30]], -10, -0.6), ext([[2, -6.6], [10, -6.6], [10, 30], [2, 30]], -10, -0.6), ext(rect(-2, 2, -6.6, 6), -10, -2.4)), 'cvCortina'));
  A('cv_resorte', 'Resorte', () => mesh(at(spring(6, 0.8, 5, 21), 0, 30.5, -5), 'dark'));
  A('cv_aguja', 'Aguja', () => mesh(merge(at(cyl(0.5, 30, 14, 1.5), 0, -37, -0.4), at(cyl(1.5, 30, 14), 0, -7, -0.4)), 'cvAguja'));
  A('cv_alta', 'Boquerel de alta y tubo', () => mesh(merge(half([[2.2, -36], [3.2, -36], [3.2, -8], [2.2, -8], [2.2, -36]], 0), half([[1.1, -43], [4.4, -43], [4.4, -36], [1.1, -36], [1.1, -43]], 0), cara(0, 2.2, 3.2, -36, -8), cara(0, 1.1, 4.4, -43, -36)), 'cvLaton'));
  A('cv_baja', 'Boquerel de baja', () => mesh(merge(half([[1.2, -31], [2.9, -31], [2.9, -13], [1.2, -13], [1.2, -31]], 14), half([[1.2, -36], [4.2, -36], [4.2, -31], [1.2, -31], [1.2, -36]], 14), cara(14, 1.2, 2.9, -31, -13), cara(14, 1.2, 4.2, -36, -31)), 'cvBaja'));
  A('cv_flota', 'Flota', () => mesh(ext(rrectPts(-20, -33, -8, -20, 3, 4), -12, -1.5), 'cvFlota'));
  A('cv_gas', 'Gasolina', () => mesh(ext(rect(-23.4, 23.4, -50.4, -25), -12.9, -0.4), 'cvGas'));
  A('cv_mugre', 'Mugre', () => mesh(merge([[0, -33, 1.5], [0.5, -31, 1.4], [-0.5, -29, 1.5], [0.4, -27.2, 1.4], [-0.3, -25.4, 1.3], [1.4, -35.2, 1.3], [-1.5, -35.6, 1.2]].map((q) => at(sphere(q[2], 10, 8), 14 + q[0], q[1], -0.2))), 'cvMugre'));
  const X = (a) => { const b = box(1.4, 26, 3.4); b.rotateX(a); return at(b, 14, -44, 7); };
  A('cv_broca', 'Broca', () => {
    const c = new T.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => new T.Vector3(1.5 * Math.cos(i * 0.55), i * 0.42, 1.5 * Math.sin(i * 0.55))));
    return mesh(merge(at(cyl(1.5, 25, 14), 14, -64, 1.5), at(cyl(1.5, 3, 14, 0.2), 14, -39, 1.5), at(g.raw(new T.TubeGeometry(c, 160, 0.75, 8, false)), 14, -64, 1.5), at(cyl(3.4, 14, 18), 14, -78, 1.5)), 'cvBroca');
  });
  A('cv_equis', 'No', () => mesh(merge(X(Math.PI / 4), X(-Math.PI / 4)), 'cvRojo'));
  /* flota y punzón: entrada de gasolina, canal, asiento, punzón, tubo de rebose, mugre en el asiento */
  mk('cvCanal', { color: 0x0d1116, metalness: 0, roughness: 0.9 });
  mk('cvGoma', { color: 0x2a2f36, metalness: 0.1, roughness: 0.7 });
  A('cv_entrada', 'Entrada de gasolina', () => mesh(merge(ext(rect(-62, -44.5, -13, -10), -3, 0.9), ext(rect(-44.5, -12.6, -13, -10), 0.7, 0.9), ext(rect(-15.4, -12.6, -15.6, -13), 0.7, 0.9)), 'cvCanal'));
  A('cv_tubo_in', 'Niple de entrada', () => mesh(merge(ext(rect(-62, -44, -14.4, -13), -3.4, 0.8), ext(rect(-62, -44, -10, -8.6), -3.4, 0.8)), 'cvLaton'));
  A('cv_asiento', 'Asiento del punzón', () => mesh(merge(ext(rect(-17, -15.4, -15.6, -15), -6, 0.9), ext(rect(-12.6, -11, -15.6, -15), -6, 0.9)), 'cvLaton'));
  A('cv_punzon', 'Punzón', () => mesh(merge(ext([[-15.2, -20], [-12.8, -20], [-12.8, -17], [-13.6, -15.2], [-14.4, -15.2], [-15.2, -17]], -3.5, 0.6), ext(rect(-15.6, -12.4, -20.6, -20), -3.5, 0.6)), 'cvAguja'));
  A('cv_rebose', 'Tubo de rebose', () => mesh(merge(ext(rect(18.2, 19.4, -70, -19), -3, 0.8), ext(rect(21.6, 22.8, -70, -19), -3, 0.8)), 'cvLaton'));
  A('cv_mugre2', 'Mugre en el asiento', () => mesh(merge([[-1.2, 0, 0.9], [0.4, 0.3, 0.8], [1.2, -0.2, 0.7], [-0.3, -0.4, 0.7]].map((q) => at(sphere(q[2], 10, 8), -14 + q[0], -16.2 + q[1], 0.9))), 'cvMugre'));

  /* ---------- mezcla: tornillo de mínima, tornillo de mezcla, caucho de admisión, filtro de aire y bujías ---------- */
  mk('cvGoma2', { color: 0x23272d, metalness: 0.05, roughness: 0.85 });
  mk('cvCaja', { color: 0x3b4048, metalness: 0.1, roughness: 0.7 });
  mk('cvPapel', { side: T.DoubleSide, color: 0xe3c88f, metalness: 0, roughness: 0.9 });
  mk('cvSucio', { color: 0x3a2a18, metalness: 0, roughness: 1 });
  mk('cvTorn', { color: 0xd9b04a, metalness: 0.7, roughness: 0.3 });
  mk('cvTornM', { color: 0xc7ced6, metalness: 0.75, roughness: 0.28 });
  mk('bjNegra', { color: 0x15130f, metalness: 0, roughness: 0.95 });
  mk('bjBlanca', { color: 0xf7f6f1, metalness: 0, roughness: 0.5 });
  mk('bjCafe', { color: 0xb07a45, metalness: 0, roughness: 0.8 });
  mk('bjCer', { color: 0xf0efe9, metalness: 0, roughness: 0.4 });
  mk('bjAcero', { color: 0xb9c0c8, metalness: 0.8, roughness: 0.3 });
  /* tornillo a lo largo de z: punta en z=0, cabeza al final; se arma centrado en su eje para poder girarlo */
  function screwG(len, r, headR, headL, tipL, dir) {
    const parts = [];
    const sh = cyl(r, len - headL - tipL, 20); sh.translate(0, tipL, 0); parts.push(sh);
    parts.push(cyl(r, tipL, 20, 0.35));
    for (let k = 0; k < Math.floor((len - headL - tipL) / 1.1); k++) { const t = g.raw(new T.TorusGeometry(r, 0.22, 6, 20)); t.rotateX(Math.PI / 2); t.translate(0, tipL + 0.6 + k * 1.1, 0); parts.push(t); }
    const hd = cyl(headR, headL, 24); hd.translate(0, len - headL, 0); parts.push(hd);
    const g2 = merge(parts); g2.rotateX(dir > 0 ? Math.PI / 2 : -Math.PI / 2); return g2;
  }
  const slotG = (len, headR, dir) => { const b = box(headR * 2.3, 0.9, 1.4); b.translate(0, 0, 0); b.rotateX(Math.PI / 2); b.translate(0, 0, dir * (len + 0.3)); return b; };
  function screwPart(id, n, len, r, headR, headL, tipL, dir, mat, x, y, z) {
    A(id, n, () => { const m = mesh(merge(screwG(len, r, headR, headL, tipL, dir), slotG(len, headR, dir)), mat); m.position.set(x, C.y + y, C.z + z); m.userData.z0 = m.position.z; return m; });
  }
  /* tornillo de mínima: entra por el lado de la torre y su punta apoya en la rampa de la cortina */
  screwPart('cv_tmin', 'Tornillo de mínima', 15, 1.5, 3.1, 3.4, 1.6, 1, 'cvTornM', 2.2, 18, 13);
  A('cv_rampa', 'Rampa de la cortina', () => mesh(ext([[10, 12], [16.2, 24.4], [10, 24.4]], 0.8, 3.6), 'cvCortina'));
  /* tornillo de mezcla: entra por abajo del lado del filtro; su punta cierra el paso de aire del circuito de baja */
  screwPart('cv_tmez', 'Tornillo de mezcla', 19, 1.4, 3.0, 3.2, 3.2, -1, 'cvTorn', 2.2, -13.5, -40);
  A('cv_canal_baja', 'Paso de aire de baja', () => mesh(merge(ext(rect(-39.2, -36.8, -13.5, -9.6), 0.7, 0.95), ext(rect(-40, 15.2, -14.3, -12.7), 0.7, 0.95)), 'cvCanal'));
  /* caucho entre el carburador y el motor, con su raja */
  A('cv_caucho', 'Caucho de admisión', () => mesh(merge(ext(rect(44, 64, 10, 14.5), -13, 0.7), ext(rect(44, 64, -14.5, -10), -13, 0.7), ext(rect(44, 46.5, -16.5, 16.5), -13, 0.7), ext(rect(61.5, 64, -16.5, 16.5), -13, 0.7)), 'cvGoma2'));
  A('cv_raja', 'Raja', () => mesh(ext([[52, 14.5], [53.6, 14.5], [53.2, 12.2], [53.9, 11.2], [52.9, 10], [52.4, 11.1], [52.9, 12.2]], 0.72, 1.0), 'cvRojo'));
  /* ducto y caja del filtro de aire */
  A('cv_ducto', 'Ducto del filtro', () => mesh(merge(ext(rect(-72, -44, 10, 13.5), -13, 0.7), ext(rect(-72, -44, -13.5, -10), -13, 0.7)), 'cvGoma2'));
  A('cv_caja', 'Caja del filtro', () => mesh(merge(ext(rect(-116, -72, 24, 28), -16, 0.7), ext(rect(-116, -72, -28, -24), -16, 0.7), ext(rect(-116, -112, -24, 24), -16, 0.7), ext(rect(-76, -72, 13.5, 24), -16, 0.7), ext(rect(-76, -72, -24, -13.5), -16, 0.7),
    ext(rect(-116, -72, -28, 28), -18, -16)), 'cvCaja'));
  A('cv_elemento', 'Elemento del filtro', () => { const q = []; const N = 12; for (let i = 0; i < N; i++) { const y0 = -24 + (48 / N) * i, y1 = y0 + 48 / N, z0 = i % 2 ? -100 : -91, z1 = i % 2 ? -91 : -100; q.push(ext([[z0 - 0.7, y0], [z0 + 0.7, y0], [z1 + 0.7, y1], [z1 - 0.7, y1]], -15, 0.6)); } return mesh(merge(q), 'cvPapel'); });
  A('cv_sucio', 'Mugre del filtro', () => { const q = []; for (let i = 0; i < 46; i++) { const u = Math.sin(i * 12.9898) * 43758.5453, r1 = u - Math.floor(u), v = Math.sin(i * 78.233) * 12345.678, r2 = v - Math.floor(v); const y = -23 + 46 * r1, k = ((y + 24) / 4) % 2, zz = (Math.floor((y + 24) / 4) % 2 ? -91 - 9 * (k) : -100 + 9 * (k)); q.push(at(sphere(0.9 + 0.7 * r2, 8, 6), zz - 1.6 - 1.2 * r2, y, 0.6 + 0.3 * r2)); } return mesh(merge(q), 'cvSucio'); });
  /* tres bujías: rica (negra), pobre (blanca) y bien (café claro) */
  function plug(id, n, mat, z) {
    A(id, n, () => {
      const Y = -104;
      return [
        mesh(merge(at(cyl(4.2, 18, 20), z, Y - 20), at(cyl(3, 4, 16), z, Y - 24)), 'bjCer'),
        mesh(merge(at(cyl(7.4, 8, 6), z, Y - 2), at(cyl(5.6, 12, 22), z, Y + 6), at(box(2, 7.5, 2), z + 4.6, Y + 22, 0)), 'bjAcero'),
        mesh(merge(at(box(7, 1.8, 2), z + 2.1, Y + 25.5, 0), at(cyl(0.9, 3, 10), z, Y + 21)), 'bjAcero'),
        mesh(merge(at(cyl(3.8, 5, 18, 2.4), z, Y + 17.5), at(g.raw(new T.TorusGeometry(5.0, 1.5, 8, 22)).rotateX(Math.PI / 2), z, Y + 18), at(cyl(5.9, 1.2, 22), z, Y + 17)), mat)
      ];
    });
  }
  plug('bj_rica', 'Bujía: mezcla rica', 'bjNegra', -42);
  plug('bj_pobre', 'Bujía: mezcla pobre', 'bjBlanca', 0);
  plug('bj_bien', 'Bujía: bien', 'bjCafe', 42);

  /* ---------- inyección electrónica (didáctica): cuerpo de aceleración en corte, mariposa, inyector, bomba en el tanque, sensores, computador. Va debajo del carburador. ---------- */
  const OY = M.EFI_OY = -172;
  mk('efNegro', { color: 0x2b3038, metalness: 0.15, roughness: 0.55 });
  mk('efVerde', { color: 0x2fa35a, metalness: 0.05, roughness: 0.6 });
  mk('efAzul', { color: 0x3d8fd6, metalness: 0.1, roughness: 0.5 });
  mk('efEcu', { color: 0x59636f, metalness: 0.55, roughness: 0.4 });
  mk('efMang', { color: 0xff9a2a, metalness: 0, roughness: 0.4, transparent: true, opacity: 0.42, depthWrite: false });
  mk('efCabS', { color: 0x59c9ea, metalness: 0, roughness: 0.6 });
  mk('efCabI', { color: 0xf2c230, metalness: 0, roughness: 0.6 });
  mk('efTanque', { color: 0x8a1f1a, metalness: 0.3, roughness: 0.45 });
  mk('efLed', { color: 0x36d06a, emissive: 0x1d8a40, metalness: 0, roughness: 0.4 });
  const dn = (pts) => pts.map((q) => [q[0], q[1] + OY]);
  const E2 = (pts, x0, x1) => ext(dn(pts), x0, x1);
  const IA = 35 * Math.PI / 180, IT = [27, 8.5], ID = [-Math.sin(IA), Math.cos(IA)], IN = [Math.cos(IA), Math.sin(IA)];
  /* punto sobre el eje del inyector: s a lo largo (0 = punta), w hacia un lado */
  const ip = (s, w) => [IT[0] + ID[0] * s + IN[0] * w, IT[1] + ID[1] * s + IN[1] * w];
  const iquad = (s0, s1, w0, w1) => [ip(s0, w0), ip(s0, w1), ip(s1, w1), ip(s1, w0)];
  const icyl = (r, s0, s1, r2) => { const c = cyl(r, s1 - s0, 22, r2); c.translate(0, s0, 0); c.rotateX(-IA); return at(c, IT[0], IT[1] + OY, 1.5); };
  const TB = [[[-44, 10], [16.5, 10], [12.2, 16.2], [12.2, 14.5], [-44, 14.5]], [[32.5, 10], [44, 10], [44, 14.5], [29.5, 14.5]], [[-44, -14.5], [44, -14.5], [44, -10], [-44, -10]]];
  const BOSS = [iquad(2, 13, -7.6, -4.6), iquad(3, 13, 4.6, 7.6)];
  A('ef_cuerpo', 'Cuerpo de aceleración', () => [
    mesh(merge(E2(rect(-44, 44, -14.5, 14.5), -17, -13), TB.map((b) => E2(b, -13, 0)), BOSS.map((b) => E2(b, -10, 0))), 'cvCuerpo'),
    mesh(merge(TB.map((b) => E2(b, 0, 0.7)), BOSS.map((b) => E2(b, 0, 0.7))), 'cvCorte')
  ]);
  A('ef_mariposa', 'Mariposa', () => { const q = merge(eX(shp(rect(-0.8, 0.8, -9.7, 9.7)), -12, 0.4), g.raw(new T.CylinderGeometry(1.9, 1.9, 15, 18)).rotateZ(Math.PI / 2).translate(-5.5, 0, 0)); const m = mesh(q, 'cvLaton'); m.position.set(0, C.y + OY, C.z - 14); return m; });
  A('ef_inyector', 'Inyector', () => [
    mesh(merge(icyl(1.7, -1, 5, 2.4), icyl(3.4, 5, 13)), 'cvLaton'),
    mesh(merge(icyl(5.2, 13, 25), icyl(3.2, 25, 33)), 'efNegro'),
    mesh(merge(icyl(4.4, 11.5, 13), icyl(4.2, 30, 31.6)), 'efVerde'),
    mesh(eX(shp(dn(iquad(17, 24, 4, 13)).map((q) => [q[0] + C.z, q[1] + C.y])), -2, 5), 'efAzul')
  ]);
  A('ef_ducto', 'Ducto de aire', () => mesh(merge(E2(rect(-74, -44, 10, 13.5), -13, 0.7), E2(rect(-74, -44, -13.5, -10), -13, 0.7)), 'cvGoma2'));
  A('ef_caucho', 'Caucho de admisión', () => mesh(merge(E2(rect(44, 64, 10, 14.5), -13, 0.7), E2(rect(44, 64, -14.5, -10), -13, 0.7), E2(rect(44, 46.5, -16.5, 16.5), -13, 0.7), E2(rect(61.5, 64, -16.5, 16.5), -13, 0.7)), 'cvGoma2'));
  /* tanque en corte con la bomba adentro */
  A('ef_tanque', 'Tanque', () => mesh(merge(E2(rect(-98, -18, 52, 55), -16, 0.7), E2(rect(-98, -95, 55, 92), -16, 0.7), E2(rect(-21, -18, 55, 92), -16, 0.7), E2(rect(-98, -18, 92, 95), -16, 0.7), E2(rect(-98, -18, 52, 95), -18, -16)), 'efTanque'));
  A('ef_gas', 'Gasolina del tanque', () => mesh(E2(rect(-94.8, -21.2, 55.2, 82), -15.8, -9), 'cvGas'));
  A('ef_bomba', 'Bomba de gasolina', () => [
    mesh(merge(at(cyl(7.6, 21, 26), -46, 57 + OY, 0), at(cyl(5, 3, 22), -46, 78 + OY, 0)), 'cvTornM'),
    mesh(merge(at(cyl(8.2, 3, 26), -46, 61 + OY, 0), at(cyl(8.2, 3, 26), -46, 71 + OY, 0), at(cyl(3.4, 9, 18), -46, 48 + OY, 0)), 'efNegro')
  ]);
  const V3 = (z, y, x) => new T.Vector3(x || 0, C.y + OY + y, C.z + z);
  const itop = ip(33, 0), icon = ip(20.5, 13), CV = M.EFI_CURVES = {
    mang: new T.CatmullRomCurve3([V3(-46, 48, 0.5), V3(-46, 43, 0.5), V3(-40, 39.5, 1), V3(-20, 42, 1.5), V3(-3, 44, 1.5), V3(itop[0] - 1.4, itop[1] + 4, 1.5), V3(itop[0], itop[1] - 1, 1.5)]),
    aire: new T.CatmullRomCurve3([V3(-30, 26, 2), V3(-27, 32, 4), V3(-8, 33, 8), V3(18, 47, 8), V3(38, 58, 4), V3(48, 60, 2)]),
    tps: new T.CatmullRomCurve3([V3(-8, -22, -2), V3(20, -24, -4), V3(60, -26, -8), V3(80, -14, -8), V3(84, 20, -6), V3(80, 40, -5), V3(76, 48, -4)]),
    iny: new T.CatmullRomCurve3([V3(58, 48, 1), V3(56, 38, 3), V3(46, 32, 3), V3(icon[0] + 4, icon[1] + 1, 2), V3(icon[0] - 1, icon[1] - 0.5, 1.5)])
  };
  const tube = (c, r) => g.raw(new T.TubeGeometry(c, 90, r, 10, false));
  A('ef_mang', 'Manguera de presión', () => mesh(tube(CV.mang, 2.5), 'efMang'));
  A('ef_cab_s', 'Cables de los sensores', () => mesh(merge(tube(CV.aire, 0.75), tube(CV.tps, 0.75)), 'efCabS'));
  A('ef_cab_i', 'Cable del inyector', () => mesh(tube(CV.iny, 0.85), 'efCabI'));
  A('ef_sair', 'Sensor de aire y temperatura', () => [mesh(merge(E2(rect(-36, -24, 14.5, 23), -8, 2), E2(rect(-33, -27, 23, 26.5), -5, 1.5)), 'efAzul'), mesh(at(cyl(1.7, 11, 16), -30, 4 + OY, -1.5), 'cvLaton')]);
  A('ef_tps', 'Sensor del acelerador', () => mesh(merge(E2(rect(-21, -7, -25, -14.5), -9, 2), E2(rect(-7, -3.5, -24, -19), -5, 1)), 'efAzul'));
  A('ef_ecu', 'Computador (ECU)', () => { const f = []; for (let k = 0; k < 6; k++) f.push(E2(rect(53 + k * 6.2, 55.6 + k * 6.2, 52, 78), 0, 3)); return [mesh(merge(E2(rrectPts(48, 48, 90, 82, 4, 5), -13, 0), f), 'efEcu'), mesh(merge(E2(rect(52, 64, 44, 48), -9, -1), E2(rect(70, 82, 44, 48), -9, -1)), 'efNegro')]; });
  A('ef_led', 'Luz del computador', () => mesh(at(sphere(1.7, 14, 10), 86.5, 78 + OY, 0.4), 'efLed'));
})();
