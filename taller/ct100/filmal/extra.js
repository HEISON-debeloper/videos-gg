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

  /* llave de gasolina (didáctica, formas aproximadas): tanque en corte, cuerpo de la llave con tubo alto (ON) y tubo bajito (RES), rotor y manguera al carburador */
  mk('tkGas', { color: 0xff8a00, emissive: 0x5a2600, metalness: 0, roughness: 0.4, transparent: true, opacity: 0.5, depthWrite: false });
  mk('tkTanque', { color: 0x8d969f, metalness: 0.45, roughness: 0.5 });
  mk('tkPunto', { color: 0xffa02e, emissive: 0x7a3c00, metalness: 0.2, roughness: 0.5 });
  const TK = M.TANK = { z0: -190, z1: -70, y0: 50, y1: 130, w: 3.5, on: 84, res: 60, zOn: -131, zRes: -119, rz: -125, ry: 41 };
  A('cv_tk_tanque', 'Tanque', () => [
    mesh(merge(ext(rect(TK.z0, TK.z1, TK.y0, TK.y1), -30, -26), [rect(TK.z0, TK.z1, TK.y0, TK.y0 + TK.w), rect(TK.z0, TK.z0 + TK.w, TK.y0, TK.y1), rect(TK.z1 - TK.w, TK.z1, TK.y0, TK.y1), rect(TK.z0, TK.z1, TK.y1 - TK.w, TK.y1)].map((b) => ext(b, -26, 0))), 'tkTanque'),
    mesh(merge([rect(TK.z0, TK.z1, TK.y0, TK.y0 + TK.w), rect(TK.z0, TK.z0 + TK.w, TK.y0, TK.y1), rect(TK.z1 - TK.w, TK.z1, TK.y0, TK.y1), rect(TK.z0, TK.z1, TK.y1 - TK.w, TK.y1)].map((b) => ext(b, 0, 0.7))), 'cvCorte'),
    mesh(merge(ext(rect(-150, -126, TK.y1, TK.y1 + 7), -20, -4)), 'castDark')
  ]);
  A('cv_tk_gas', 'Gasolina del tanque', () => mesh(ext(rect(TK.z0 + TK.w + 0.1, TK.z1 - TK.w - 0.1, TK.y0 + TK.w, TK.y1 - TK.w), -25.5, -0.4), 'tkGas'));
  const pipe = (z, y1) => [ext(rect(z - 2.6, z - 1.5, TK.y0 - 2, y1), -3, 0.8), ext(rect(z + 1.5, z + 2.6, TK.y0 - 2, y1), -3, 0.8)];
  A('cv_tk_on', 'Tubo alto (ON)', () => [mesh(merge(pipe(TK.zOn, TK.on)), 'cvLaton'), mesh(ext(rect(TK.zOn - 1.5, TK.zOn + 1.5, TK.y0 - 2, TK.on), -3, 0.75), 'cvCanal')]);
  A('cv_tk_res', 'Tubo bajito (RES)', () => [mesh(merge(pipe(TK.zRes, TK.res)), 'cvLaton'), mesh(ext(rect(TK.zRes - 1.5, TK.zRes + 1.5, TK.y0 - 2, TK.res), -3, 0.75), 'cvCanal')]);
  A('cv_tk_cuerpo', 'Cuerpo de la llave', () => [
    mesh(merge(ext(rect(-140, -110, 30, TK.y0), -12, 0)), 'cvCuerpo'),
    mesh(ext(rect(-140, -110, 30, TK.y0), 0, 0.7), 'cvCorte'),
    mesh(merge(ext(rect(TK.zOn - 1.5, TK.zOn + 1.5, 44, TK.y0), 0.7, 0.9), ext(rect(TK.zRes - 1.5, TK.zRes + 1.5, 44, TK.y0), 0.7, 0.9), ext(rect(TK.rz - 1.5, TK.rz + 1.5, 30, 36), 0.7, 0.9)), 'cvCanal')
  ]);
  A('cv_tk_rotor', 'Rotor de la llave', () => [
    mesh(at(g.raw(new T.CylinderGeometry(7.5, 7.5, 1.2, 32).rotateZ(Math.PI / 2)), TK.rz, TK.ry, 1.3), 'cvCortina'),
    mesh(merge(ext(rect(TK.rz - 1.6, TK.rz + 1.6, TK.ry - 7.4, TK.ry + 7.4), 1.9, 2.1)), 'cvCanal'),
    mesh(at(sphere(1.6, 12, 10), TK.rz, TK.ry + 5.6, 2.2), 'tkPunto')
  ]);
  A('cv_tk_manguera', 'Manguera', () => [
    mesh(merge(ext(rect(-129, -126.5, -15.5, 30), -3.4, 0.8), ext(rect(-123.5, -121, -10, 30), -3.4, 0.8), ext(rect(-121, -62, -10, -7.5), -3.4, 0.8), ext(rect(-129, -62, -15.5, -13), -3.4, 0.8)), 'cvGoma'),
    mesh(merge(ext(rect(-126.5, -123.5, -13, 30), -3, 0.75), ext(rect(-126.5, -62, -13, -10), -3, 0.75)), 'cvCanal')
  ]);
})();
