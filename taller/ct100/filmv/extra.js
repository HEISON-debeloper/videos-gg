/* extra.js: piezas del sistema de carga que el catálogo no dibuja (batería genérica, imanes del volante y cables). Formas didácticas. */
(function () {
  const M = window.M3D, g = M.G, T = g.T, { merge, mesh, box, cyl, tr, tubePath, aY } = g;
  const mk = (n, o) => { M.mats[n] = new T.MeshStandardMaterial(o); M.mats[n].name = n; };
  mk('batCaja', { color: 0x23272e, metalness: 0.05, roughness: 0.55 });
  mk('batTapa', { color: 0x4a525e, metalness: 0.05, roughness: 0.5 });
  mk('rojo', { color: 0xc8321f, metalness: 0.05, roughness: 0.45 });
  mk('azul', { color: 0x2f6fb8, metalness: 0.05, roughness: 0.45 });
  mk('ca', { color: 0xd9a51c, metalness: 0.05, roughness: 0.5 });
  mk('plomo', { color: 0xb9bdc2, metalness: 0.9, roughness: 0.35 });
  const B = M.BAT = { x: -10, y: 300, z: -285 }; /* centro de la batería */
  const bx = (w, h, d, x, y, z) => tr(box(w, h, d), x, y, z);
  M.add({ id: 'bateria', n: 'Batería 12 V', ref: '', fig: 0, sys: 'elec', bike: true, ex: [0, 160, 0],
    build: () => [
      mesh(bx(74, 84, 112, B.x, B.y - 8, B.z), 'batCaja'),
      mesh(merge(bx(78, 16, 116, B.x, B.y + 42, B.z), bx(50, 4, 60, B.x, B.y + 52, B.z)), 'batTapa'),
      mesh(merge(bx(16, 14, 16, B.x - 22, B.y + 57, B.z - 40), bx(16, 14, 16, B.x - 22, B.y + 57, B.z + 40)), 'plomo'),
      /* signos + y − en la cara izquierda */
      mesh(merge(bx(2, 5, 22, B.x - 38, B.y + 14, B.z - 34), bx(2, 22, 5, B.x - 38, B.y + 14, B.z - 34)), 'rojo'),
      mesh(bx(2, 5, 22, B.x - 38, B.y + 14, B.z + 34), 'plomo')
    ] });
  M.add({ id: 'imanes', n: 'Imanes del volante', ref: '', fig: 0, sys: 'enc', ex: [-420, 0, 0],
    build: () => {
      const im = (par) => { const a = []; for (let i = par; i < 8; i += 2) { const q = (i / 8) * Math.PI * 2, s = box(18, 6, 24); s.applyMatrix4(new T.Matrix4().makeTranslation(-102, 44.5, 0)); s.applyMatrix4(new T.Matrix4().makeRotationX(q)); a.push(s); } return merge(a); };
      return M.piv(0, 0, 'crank', [mesh(im(0), 'rojo'), mesh(im(1), 'azul')]);
    } });
  M.PATH_CA = [[-84, 38, -8], [-92, 120, -110], [-88, 220, -290], [-78, 285, -385], [-62, 298, -392]];
  M.PATH_CC = [[-62, 322, -396], [-66, 372, -385], [-48, 392, -350], [B.x - 22, B.y + 78, B.z - 46], [B.x - 22, B.y + 62, B.z - 40]];
  M.add({ id: 'cable_ca', n: 'Cable del plato al regulador', ref: '', fig: 0, sys: 'elec', bike: true, ex: [-160, 0, 0], build: () => mesh(tubePath(M.PATH_CA, 3.2, 60), 'ca') });
  M.add({ id: 'cable_cc', n: 'Cable del regulador a la batería', ref: '', fig: 0, sys: 'elec', bike: true, ex: [-160, 0, 0], build: () => mesh(tubePath(M.PATH_CC, 3.2, 60), 'rojo') });
})();
