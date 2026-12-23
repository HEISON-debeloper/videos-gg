/* extra2.js: película de aceite en corte (didáctico): dos superficies de metal con la capa de aceite entre ellas.
   Celda A (mineral) a la izquierda, celda B (sintético) a la derecha. Se arma junto al corte del carburador (oculto). */
(function () {
  const M = window.M3D, g = M.G, T = g.T, { merge, mesh, eX, shp } = g;
  const mk = (n, o) => { M.mats[n] = new T.MeshStandardMaterial(o); M.mats[n].name = n; };
  mk('olAcero', { color: 0xaab3bd, metalness: 0.6, roughness: 0.35 });
  mk('olBronce', { color: 0xb98a4e, metalness: 0.55, roughness: 0.4 });
  mk('olCorte', { color: 0x2f5688, metalness: 0.05, roughness: 0.6 });
  mk('olFondo', { color: 0x0f1318, metalness: 0, roughness: 0.95 });
  const C = M.CARB, OLZ = M.OLZ = { A: -64, B: 64, W: 52, G: 11, H: 24 };
  const P = (pts) => shp(pts.map((p) => [p[0] + C.z, p[1] + C.y]));
  const rect = (z0, z1, y0, y1) => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
  const A = (id, n, build) => M.add({ id, n, ref: '', fig: 0, sys: 'adm', bike: true, ex: [0, 0, 0], build });
  const cell = (k, zc) => {
    const z0 = zc - OLZ.W, z1 = zc + OLZ.W, G = OLZ.G, H = OLZ.H;
    /* arriba: el muñón que gira (acero); abajo: el cojinete (bronce); atrás: fondo oscuro para ver el aceite */
    A('ol_ar' + k, 'Metal que gira', () => [mesh(eX(P(rect(z0, z1, G, G + H)), -16, 0), 'olAcero'), mesh(eX(P(rect(z0, z1, G, G + 1.2)), 0, 0.6), 'olCorte')]);
    A('ol_ab' + k, 'Cojinete', () => [mesh(eX(P(rect(z0, z1, -G - H, -G)), -16, 0), 'olBronce'), mesh(eX(P(rect(z0, z1, -G - 1.2, -G)), 0, 0.6), 'olCorte')]);
    A('ol_fo' + k, 'Fondo', () => mesh(eX(P(rect(z0, z1, -G, G)), -16, -14), 'olFondo'));
  };
  cell('A', OLZ.A); cell('B', OLZ.B);
})();
