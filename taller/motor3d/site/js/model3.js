/* model3.js: clutch, lubricación, cubierta derecha, volante, encendido y arranque */
(function () {
  'use strict';
  const M = window.M3D, g = M.G, T = g.T, K = M.K;
  const { merge, mesh, cX, cY, cZ, cD, rX, rY, bx, shp, pth, hole, circle, arcPts, offsetClosed, hullCircles,
    eX, eY, xz, gearPts, gearShape, gearX, bolts, bearingX, lathe, torus, spring, tubePath, tr, aX, aDir, cyl, rotX } = g;
  const D = Math.PI / 180;
  const add = M.add, piv = M.piv, sx = M.sx;
  const { MS, CS, DR, PU, ST, ID } = K;
  const at4 = (r, a0) => [0, 1, 2, 3].map((k) => { const a = a0 + k * Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; });
  const at3 = (r, a0) => [0, 1, 2].map((k) => { const a = a0 + k * 2 * Math.PI / 3; return [r * Math.cos(a), r * Math.sin(a)]; });

  /* ================= CLUTCH (figura 5) ================= */
  const CL = (x) => [x, 0, 0];
  add({
    id: 'buje_corona', n: 'Buje de la corona del clutch', ref: 'FJA22373A0Z04', fig: 5, sys: 'clu', ex: CL(215),
    note: 'Sobre él gira libre la corona cuando se acciona el clutch.',
    build: () => piv(MS.y, MS.z, 'main', mesh(rX(11.5, 8.2, 50.2, 76, 0, 0), 'bronze'))
  });
  add({
    id: 'corona', n: 'Corona del clutch', ref: 'FJA22110A4A00', fig: 5, sys: 'clu', ex: CL(255),
    note: 'Su dentado (69 dientes) engrana con el piñón primario del cigüeñal (22). En sus ranuras entran los discos de fricción.',
    build() {
      const parts = [gearX(69, 1.73, 62, 72, 11.6), rX(54, 11.6, 72, 76, 0, 0, 40)];
      for (let i = 0; i < 12; i++) {
        const a0 = i * 30 * D;
        parts.push(eX(shp(arcPts(0, 0, 54, a0 + 4 * D, a0 + 22 * D, 6).concat(arcPts(0, 0, 50.5, a0 + 22 * D, a0 + 4 * D, 6))), 76, 104));
      }
      return piv(MS.y, MS.z, 'basket', mesh(merge(parts), 'gear'));
    }
  });
  add({
    id: 'aran_corona', n: 'Arandela de la corona', ref: 'FJA22374A0A00', fig: 5, sys: 'clu', ex: CL(290),
    build: () => piv(MS.y, MS.z, 'main', mesh(rX(15, 8.6, 76, 77.4, 0, 0), 'bolt'))
  });
  add({
    id: 'corona_int', n: 'Corona interna del clutch', ref: 'FJA22324A0A00', fig: 5, sys: 'clu', ex: CL(320),
    note: 'Va estriada al eje clutch. En su dentado entran los discos separadores.',
    build() {
      const s = gearShape(32, 2.25, 9.2, 1.2);
      const parts = [eX(s, 82, 100), rX(45, 9.2, 78, 82, 0, 0, 40)];
      at4(26, 45 * D).forEach((p) => parts.push(cX(5.5, 100, 104, p[1], p[0], 14)));
      return piv(MS.y, MS.z, 'main', mesh(merge(parts), 'cast'));
    }
  });
  function fricShape() {
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const c = (i * 30 + 28) * D;
      pts.push(...arcPts(0, 0, 49, c - 25 * D, c - 5 * D, 4), ...arcPts(0, 0, 53.4, c - 5 * D, c + 5 * D, 2));
    }
    const s = shp(pts);
    hole(s, 0, 0, 38.6);
    return s;
  }
  add({
    id: 'discos_clutch', n: 'Disco de clutch (fricción)', ref: 'GIA22330A6A00', q: 5, fig: 5, sys: 'clu', ex: CL(350),
    note: 'Empiezan y terminan el paquete. Se montan mojados en aceite de motor. Revisar espesor.',
    build: () => piv(MS.y, MS.z, 'basket', [0, 1, 2, 3, 4].map((i) => sx(mesh(eX(fricShape(), 82 + i * 4.6, 85 + i * 4.6), 'fric'), [i * 26, 0, 0])))
  });
  add({
    id: 'discos_sep', n: 'Disco separador de clutch', ref: 'FJA22341A0A00', q: 4, fig: 5, sys: 'clu', ex: CL(363),
    note: 'Metálicos, intercalados entre los de fricción. Revisar que no estén azulados ni alabeados.',
    build() {
      const mk = () => { const s = circle(0, 0, 48); s.holes.push(pth(gearPts(32, 2.25, 1.6).map((p) => [p[0] * 1.012, p[1] * 1.012]))); return s; };
      return piv(MS.y, MS.z, 'main', [0, 1, 2, 3].map((i) => sx(mesh(eX(mk(), 85 + i * 4.6, 86.6 + i * 4.6), 'steel'), [i * 26, 0, 0])));
    }
  });
  add({
    id: 'aran_clutch', n: 'Arandela (clutch)', ref: 'MIY31312A0N04', fig: 5, sys: 'clu', ex: CL(500),
    build: () => piv(MS.y, MS.z, 'main', mesh(rX(13, 6.2, 100, 101.5, 0, 0), 'bolt'))
  });
  add({
    id: 'tuerca_clutch', n: 'Tuerca del clutch', ref: 'MIY31311A0Z01', fig: 5, sys: 'clu', ex: CL(525), tq: '50 N·m',
    note: 'Fija la corona interna al eje clutch. Se aprieta trabando el clutch con su sujetador.',
    build: () => piv(MS.y, MS.z, 'main', mesh(tr(aX(g.nutG(12, 5.5)), 101.5, 0, 0), 'bolt'))
  });
  add({
    id: 'porta_resortes', n: 'Porta resortes del clutch (plato de presión)', ref: 'FJA22351A0A00', fig: 5, sys: 'clu', ex: CL(555),
    note: 'Aprieta el paquete de discos con la fuerza de los resortes.',
    build() {
      const parts = [rX(47, 17.5, 103.4, 107, 0, 0, 40), rX(22, 17.5, 107, 118, 0, 0, 28)];
      at4(26, 45 * D).forEach((p) => parts.push(rX(9, 6.2, 107, 109, p[1], p[0], 16)));
      return piv(MS.y, MS.z, 'main', mesh(merge(parts), 'cast'));
    }
  });
  add({
    id: 'resortes_clutch', n: 'Resorte del clutch', ref: 'incluido en FJA22351A0A00', q: 4, fig: 5, sys: 'clu', ex: CL(590),
    note: 'El catálogo no los lista aparte: vienen con el porta resortes. Revisar su longitud libre.',
    build: () => piv(MS.y, MS.z, 'main', mesh(merge(at4(26, 45 * D).map((p) => tr(aX(spring(5.6, 1.2, 5, 9)), 107, p[1], p[0]))), 'steel'))
  });
  add({
    id: 'torn_resortes', n: 'Tornillo de resorte del clutch', ref: 'incluido en FJA22351A0A00', q: 4, fig: 5, sys: 'clu', ex: CL(625), tq: '10 N·m, en cruz',
    note: 'Se aprietan de a poco y en cruz para no torcer el plato.',
    build: () => piv(MS.y, MS.z, 'main', mesh(bolts(at4(26, 45 * D).map((p) => [116.2, p[1], p[0]]), [1, 0, 0], 6, 24), 'bolt'))
  });
  add({
    id: 'rod_6003', n: 'Rodamiento de bolas 6003 (empuje del clutch)', ref: 'Q9656003F', fig: 5, sys: 'clu', ex: CL(600),
    build: () => mesh(bearingX(35, 17, 108, 118, MS.y, MS.z), 'mach')
  });
  add({
    id: 'empujador', n: 'Empujador del clutch', ref: 'FJA22861A0A00', fig: 5, sys: 'clu', ex: CL(640),
    note: 'Lo empuja el eje interno de la cubierta cuando se aprieta la leva del clutch.',
    build: () => mesh(merge(cX(8.4, 110, 119, MS.y, MS.z), cX(12, 119, 122.5, MS.y, MS.z)), 'mach')
  });

  /* ================= BOMBA DE ACEITE Y FILTRO CENTRÍFUGO (figura 7) ================= */
  const PB = [[PU.y + 20, PU.z + 15], [PU.y - 18, PU.z - 17]];
  add({
    id: 'bomba_aceite', n: 'Bomba de aceite', ref: 'FJA15100A0A00', fig: 7, sys: 'lub', ex: [150, -70, 20],
    note: 'Bomba trocoidal. Antes de cerrar se ceba con aceite y se gira a mano.',
    build: () => mesh(merge(cX(20, 46.2, 52, PU.y, PU.z, 28), eX(shp(hullCircles([[PB[0][1], PB[0][0], 7.5], [PB[1][1], PB[1][0], 7.5], [PU.z, PU.y, 12]])), 46.2, 52), cX(4, 52, 59, PU.y, PU.z, 12)), 'cast')
  });
  add({
    id: 'pin_guia_bomba', n: 'Pin guía (bomba de aceite)', ref: 'PGA12218A0A00', q: 2, fig: 7, sys: 'lub', ex: [125, -70, 20],
    build: () => mesh(merge(PB.map((p) => rX(4.6, 3.3, 43, 48.5, p[0], p[1], 14))), 'bolt')
  });
  add({
    id: 'pin_bomba', n: 'Piñón de la bomba de aceite', ref: 'FJA15121A0A00', fig: 7, sys: 'lub', ex: [185, -70, 20],
    build: () => piv(PU.y, PU.z, 'pump', mesh(gearX(17, 2, 52.4, 58, 4), 'plastic'))
  });
  add({
    id: 'torn_635_bomba', n: 'Tornillo 6x35 (bomba de aceite)', ref: 'Q150D0635F35', q: 2, fig: 7, sys: 'lub', ex: [220, -70, 20], tq: '10 N·m',
    build: () => mesh(bolts(PB.map((p) => [52, p[0], p[1]]), [1, 0, 0], 6, 35), 'bolt')
  });
  add({
    id: 'filtro_aceite', n: 'Filtro de aceite (cedazo)', ref: 'PGA15450A0A00', fig: 7, sys: 'lub', ex: [200, -130, -40],
    note: 'Malla del cárter. Se limpia cada vez que se baja la cubierta derecha.',
    build() {
      const z = -24, y = K.yLow(z) + 10;
      return [mesh(merge(bx(34, 3.2, 3, 36, y, z - 17), bx(34, 3.2, 3, 36, y, z + 17), bx(3, 3.2, 37, 52, y, z), bx(3, 3.2, 37, 20.5, y, z)), 'black'), mesh(bx(30, 1, 32, 36, y, z), 'steel')];
    }
  });
  add({
    id: 'filtro_cent', n: 'Filtro centrífugo de aceite', ref: 'FJA15410A0A00', fig: 7, sys: 'lub', ex: [245, 0, 0],
    note: 'Gira con el cigüeñal y atrapa el lodo contra su pared. Se limpia con trapo, sin rayar.',
    build: () => piv(0, 0, 'crank', mesh(aX(lathe([[10, 78], [23.5, 78], [23.5, 100], [21.5, 100], [21.5, 80.5], [13, 80.5], [13, 84], [10, 84], [10, 78]], 36)), 'cast'))
  });
  add({
    id: 'aran_fc', n: 'Arandela (filtro centrífugo)', ref: 'PGA22633A0A00', fig: 7, sys: 'lub', ex: [285, 0, 0],
    build: () => piv(0, 0, 'crank', mesh(rX(12.2, 7.2, 84, 85.4, 0, 0), 'bolt'))
  });
  add({
    id: 'tuerca_fc', n: 'Tuerca del filtro centrífugo', ref: 'PGZ22151A0Z02', fig: 7, sys: 'lub', ex: [315, 0, 0], tq: '50 N·m (rosca M14x1)',
    note: 'Tuerca ranurada: sólo sale y entra con copa torre. Aprieta también el piñón primario.',
    build() {
      const parts = [rX(11.5, 7, 85.4, 89, 0, 0, 24)];
      for (let k = 0; k < 4; k++) { const a = k * 90 * D; parts.push(eX(shp(arcPts(0, 0, 11.5, a + 18 * D, a + 72 * D, 6).concat(arcPts(0, 0, 8.4, a + 72 * D, a + 18 * D, 6))), 89, 92.4)); }
      return piv(0, 0, 'crank', mesh(merge(parts), 'steel'));
    }
  });
  add({
    id: 'emp_fc', n: 'Empaque del filtro centrífugo', ref: 'GIA15415A2A00', fig: 7, sys: 'lub', ex: [350, 0, 0],
    build: () => piv(0, 0, 'crank', mesh(rX(23.5, 20.5, 100, 100.5, 0, 0, 36), 'gasket'))
  });
  add({
    id: 'tapa_fc', n: 'Tapa del filtro centrífugo', ref: 'parte de FJA15410A0A00', fig: 7, sys: 'lub', ex: [375, 0, 0],
    note: 'El catálogo la incluye con el filtro. Detrás de ella está la tuerca ranurada.',
    build: () => piv(0, 0, 'crank', mesh(merge(cX(23.5, 100.5, 103, 0, 0, 36), cX(8, 103, 104.2, 0, 0, 20)), 'cast'))
  });
  add({
    id: 'torn_fc', n: 'Tornillo M5 (tapa del filtro centrífugo)', ref: 'Q2560512F32', q: 3, fig: 7, sys: 'lub', ex: [410, 0, 0], tq: 'M5: apriete suave (≈5 N·m)',
    note: 'El catálogo los describe como 5x25, aunque la referencia corresponde a M5x12.',
    build: () => piv(0, 0, 'crank', mesh(bolts(at3(18, 90 * D).map((p) => [103, p[1], p[0]]), [1, 0, 0], 5, 12, 'pan'), 'bolt'))
  });

  /* ================= CUBIERTA DEL CLUTCH (figura 4) ================= */
  const RX = 46.8, CCX = 128.5, LUG = K.TR.rcFeat.lug, VIS = K.TR.rcFeat.visor, TAP = K.TR.rcFeat.tapon;
  add({
    id: 'emp_cub_clutch', n: 'Empaque de la cubierta del clutch', ref: 'FJA11319A2A00', fig: 4, sys: 'cubd', ex: [430, 0, 0],
    build() { const s = shp(K.outRC); s.holes.push(pth(offsetClosed(K.outRC, 6))); return mesh(eX(s, 46, RX), 'gasket'); }
  });
  add({
    id: 'pin_guia_cc', n: 'Pin guía (cubierta del clutch)', ref: 'PGA12218A0A00', q: 2, fig: 4, sys: 'cubd', ex: [405, 0, 0],
    build: () => mesh(merge([K.rcB[2], K.rcB[8]].map((p) => rX(5, 3.3, 42, 51, p[1], p[0], 14))), 'bolt')
  });
  add({
    id: 'cub_clutch', n: 'Cubierta del clutch', ref: 'FJA11310-0085', fig: 4, sys: 'cubd', ex: [480, 0, 0], tq: '3 tornillos 6x30 y 9 tornillos 6x40: 10 N·m',
    note: 'Cubierta derecha. Empaque nuevo y los 2 pines guía; se aprieta en cruz.',
    build() {
      /* forma de la figura 4: domo redondo sobre el clutch, banda horizontal, nervios sobre el cigüeñal,
         visor abajo adelante, resalte ciego atrás y tapón de llenado arriba adelante */
      const F = K.TR.rcFeat, R = K.TR.rcR;
      const s = shp(K.outRC);
      s.holes.push(pth(offsetClosed(K.outRC, 4.5)));
      const face = shp(K.outRC);
      const bar = (a, b, w, x0, x1) => {
        const dz = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dz, dy), nz = (-dy / L) * w / 2, ny = (dz / L) * w / 2;
        return eX(shp([[a[0] + nz, a[1] + ny], [b[0] + nz, b[1] + ny], [b[0] - nz, b[1] - ny], [a[0] - nz, a[1] - ny]]), x0, x1);
      };
      const parts = [eX(s, RX, 116), eX(face, 116, 122, 8),
        lathe([[0, 121], [R.discoExt + 3, 121], [R.discoExt, 131], [R.discoInt, 135], [0, 136]].map((q) => [q[0], q[1]]), 48),
        bar(F.r1a, F.r1b, 4, 121, 125.5), bar(F.r2a, F.r2b, 4, 121, 125.5), bar(F.r3a, F.r3b, 4, 121, 125.5),
        bar(F.l1a, F.l1b, 4, 121, 124.5), bar(F.l2a, F.l2b, 4, 121, 124.5), bar(F.bandaA, F.bandaB, 9, 121, 127),
        rX(R.visor + 3.5, R.visor, 121, 128, F.visor[1], F.visor[0], 24), rX(R.bossTras, 6, 121, 127, F.bossTras[1], F.bossTras[0], 24),
        rX(13.5, 10.6, 121, 129, F.tapon[1], F.tapon[0], 24), cY(9.5, F.lug[1] - 30, F.lug[1] + 8, CCX, F.lug[0], 20)];
      parts[2] = tr(aX(parts[2]), 0, MS.y, MS.z);
      K.rcB.forEach((p, i) => parts.push(cX(7.5, RX, RX + K.rcLen[i] - 12, p[1], p[0], 14)));
      return mesh(merge(parts), 'castDark');
    }
  });
  const rcBolt = (id, n, ref, len) => add({
    id, n, ref, q: K.rcLen.filter((l) => l === len).length, fig: 4, sys: 'cubd', ex: [560, 0, 0], tq: '10 N·m',
    build: () => mesh(bolts(K.rcB.filter((p, i) => K.rcLen[i] === len).map((p) => [RX + len - 12, p[1], p[0]]), [1, 0, 0], 6, len), 'bolt')
  });
  rcBolt('torn_630_cc', 'Tornillo 6x30 (cubierta del clutch)', 'Q1840630F35', 30);
  rcBolt('torn_640_cc', 'Tornillo 6x40 (cubierta del clutch)', 'Q1860640F35', 40);
  add({
    id: 'reten_eje_int', n: 'Retén del eje interno', ref: 'VIA22840A1A00', fig: 4, sys: 'cubd', ex: [480, 60, 0],
    build: () => mesh(rY(9.5, 6, LUG[1] + 8, LUG[1] + 11, CCX, LUG[0], 18), 'rubber')
  });
  add({
    id: 'eje_int', n: 'Eje interno de la cubierta del clutch', ref: 'FJA22810A0N01', fig: 4, sys: 'cubd', ex: [480, 130, 0],
    note: 'Lo gira el cable del clutch; su leva empuja el empujador.',
    build: () => mesh(merge(cY(6, MS.y + 8, LUG[1] + 22, CCX, LUG[0], 16), eY(shp(xz(hullCircles([[CCX, LUG[0], 9], [CCX + 4, LUG[0] + 36, 5]]))), LUG[1] + 16, LUG[1] + 20)), 'steel')
  });
  add({
    id: 'res_eje_int', n: 'Resorte del eje interno', ref: 'FJA22821A0Z50', fig: 4, sys: 'cubd', ex: [480, 95, 0],
    build: () => mesh(tr(spring(8, 1.1, 3, 5), CCX, LUG[1] + 11, LUG[0]), 'steel')
  });
  add({
    id: 'pin_pasador_cc', n: 'Pin pasador (eje interno)', ref: 'BIA22825A0A00', fig: 4, sys: 'cubd', ex: [480, 30, -50],
    note: 'Retiene el eje interno dentro de la cubierta.',
    build: () => mesh(cZ(1.8, LUG[0] - 16, LUG[0] + 2, CCX, LUG[1] - 4, 8), 'mach')
  });
  add({
    id: 'guia_cable_clutch', n: 'Guía del cable del clutch', ref: 'FJA22824A0N01', fig: 4, sys: 'cubd', ex: [480, 90, 70],
    build: () => mesh(merge(bx(4, 26, 10, 116, LUG[1] + 12, LUG[0] + 40), bx(16, 4, 10, 122, LUG[1] + 25, LUG[0] + 40), cZ(4, LUG[0] + 34, LUG[0] + 46, 128, LUG[1] + 25, 10)), 'steel')
  });
  add({
    id: 'visor_aceite', n: 'Visor del nivel de aceite', ref: 'GIA15620A0A00', fig: 4, sys: 'cubd', ex: [560, -40, 0],
    note: 'Nivel entre las marcas, con la moto vertical.',
    build: () => mesh(cX(VIS ? K.TR.rcR.visor - 1 : 9, 125, 128.5, VIS[1], VIS[0], 24), 'glass')
  });
  add({
    id: 'anillo_tapon', n: 'Anillo retenedor (tapón de aceite)', ref: 'BIA15612A2A00', fig: 4, sys: 'cubd', ex: [545, 0, -40],
    build: () => mesh(tr(aX(torus(10.6, 1.3, 6, 20)), 129.2, TAP[1], TAP[0]), 'rubber')
  });
  add({
    id: 'tapon_aceite', n: 'Tapón del nivel de aceite', ref: 'FJA15611A1B01', fig: 4, sys: 'cubd', ex: [585, 0, -40],
    note: 'Por aquí se llena: 1,2 L de 20W-50 JASO MA si el motor viene de desarme; 1,1 L en un cambio normal.',
    build: () => mesh(merge(cX(12, 129.5, 137, TAP[1], TAP[0], 12), bx(4, 5, 26, 139, TAP[1], TAP[0]), cX(9.5, 118, 129.5, TAP[1], TAP[0], 16), cX(1.6, 96, 118, TAP[1], TAP[0], 8)), 'black')
  });

  /* ================= ARRANQUE, VOLANTE Y ENCENDIDO (figuras 6 y 13) ================= */
  const LX = -62.8;
  add({
    id: 'rod_agujas', n: 'Rodamiento de agujas (piñón de arranque)', ref: 'FJA28190A0A00', fig: 13, sys: 'arr', ex: [-215, 0, 0],
    build: () => mesh(rX(12.5, 11, -67.5, -58.5, 0, 0, 24), 'bronze')
  });
  add({
    id: 'pin_arr_cig', n: 'Piñón de arranque (en el cigüeñal)', ref: 'FJA28150A0A00', fig: 13, sys: 'arr', ex: [-250, 0, 0],
    note: 'Gira libre sobre agujas; el embrague de una vía de la volante lo engancha sólo al dar arranque.',
    build: () => mesh(merge(gearX(50, 2, -64, -58, 22), rX(22, 12.5, -68, -58, 0, 0, 30)), 'gear')
  });
  add({
    id: 'eje_pin_arr', n: 'Eje del piñón de arranque', ref: 'FJA28321A0A00', fig: 13, sys: 'arr', ex: [-185, -40, 30],
    build: () => mesh(cX(5, -70, -40, ID.y, ID.z, 14), 'mach')
  });
  add({
    id: 'buje_arr', n: 'Buje (piñón de arranque)', ref: 'FJA28322A0A00', fig: 13, sys: 'arr', ex: [-215, -40, 30],
    build: () => mesh(rX(6.5, 5, -66, -49.5, ID.y, ID.z, 16), 'bronze')
  });
  add({
    id: 'pin_arr_red', n: 'Piñón de arranque (reductor doble)', ref: 'FJA28311A0A00', fig: 13, sys: 'arr', ex: [-250, -40, 30],
    note: 'Reduce el giro del motor de arranque antes de pasarlo al cigüeñal.',
    build: () => mesh(tr(merge(gearX(40, 1.5, -56, -49.5, 6.5), gearX(10, 2, -66, -56, 6.5)), 0, ID.y, ID.z), 'gear')
  });
  add({
    id: 'anillo_arr', n: 'Anillo retenedor (motor de arranque)', ref: 'FJA34763A2A00', fig: 13, sys: 'arr', ex: [60, -90, 90],
    build: () => mesh(tr(aX(torus(14.5, 1.5, 6, 22)), -37, ST.y, ST.z), 'rubber')
  });
  const EAR = [[ST.y + 30.5, ST.z - 5.4], [ST.y - 30.5, ST.z + 5.4]];
  add({
    id: 'motor_arr', n: 'Motor de arranque', ref: 'FJA34700A2B03', fig: 13, sys: 'arr', ex: [110, -90, 90],
    note: 'Entra de derecha a izquierda; su piñón engrana con el reductor.',
    build: () => [
      mesh(cX(25, -36, 40, ST.y, ST.z, 32), 'dark'),
      mesh(merge(cX(25.6, 40, 47, ST.y, ST.z, 32), eX(shp(hullCircles([[EAR[0][1], EAR[0][0], 7.5], [EAR[1][1], EAR[1][0], 7.5]])), 41, 46), cX(14, -46, -36, ST.y, ST.z, 22), cD(3, 10, [20, ST.y + 24, ST.z + 6], [0, 1, 0.2], 10)), 'bolt'),
      mesh(tr(gearX(8, 1.5, -58, -47, 0), 0, ST.y, ST.z), 'gear')]
  });
  add({
    id: 'torn_622_arr', n: 'Tornillo 6x22 (motor de arranque)', ref: 'Q1840622F35', q: 2, fig: 13, sys: 'arr', ex: [180, -90, 90], tq: '10 N·m',
    build: () => mesh(bolts(EAR.map((p) => [46, p[0], p[1]]), [1, 0, 0], 6, 22), 'bolt')
  });
  add({
    id: 'cable_arr', n: 'Cable del motor de arranque', ref: 'FJA34890A2A00', fig: 13, sys: 'arr', ex: [110, -40, 150],
    build: () => mesh(merge(tubePath([[20, ST.y + 34, ST.z + 8], [26, ST.y + 46, ST.z - 20], [24, ST.y + 40, ST.z - 60], [18, ST.y + 20, ST.z - 100]], 3.2, 24), cD(5, 3, [20, ST.y + 31, ST.z + 7.4], [0, 1, 0.2], 10)), 'black')
  });
  add({
    id: 'volante', n: 'Volante (magneto)', ref: 'FJA31102A3A00', fig: 6, sys: 'enc', ex: [-300, 0, 0], tq: 'Tuerca M14x1,25: 50 N·m',
    note: 'Cono limpio y seco, cuña en su ranura. La «T» de su borde marca el PMS.',
    build() {
      const body = merge(rX(56, 16, -74, -68, 0, 0, 44), rX(56, 50, -108, -74, 0, 0, 44), rX(17, 9.6, -92, -68, 0, 0, 24), rX(36, 23, -68, -64.6, 0, 0, 32));
      const mags = [];
      for (let k = 0; k < 4; k++) { const a = k * 90 * D + 10 * D; mags.push(eX(shp(arcPts(0, 0, 50, a, a + 70 * D, 10).concat(arcPts(0, 0, 45.5, a + 70 * D, a, 10))), -104, -78)); }
      return piv(0, 0, 'crank', [mesh(body, 'steel'), mesh(merge(mags), 'dark'), mesh(merge(bx(1, 7, 1.6, -108.4, 52, 0), bx(1, 1.6, 6, -108.4, 55, 0)), 'mark')]);
    }
  });
  add({
    id: 'aran_vol', n: 'Arandela (volante)', ref: 'MIY31312A0N04', fig: 6, sys: 'enc', ex: [-340, 0, 0],
    build: () => piv(0, 0, 'crank', mesh(rX(13, 6.2, -93.5, -92, 0, 0), 'bolt'))
  });
  add({
    id: 'tuerca_vol', n: 'Tuerca de la volante', ref: 'FJA31311A0N01', fig: 6, sys: 'enc', ex: [-365, 0, 0], tq: '50 N·m',
    note: 'Se aprieta trabando la volante con su sujetador.',
    build: () => piv(0, 0, 'crank', mesh(tr(aDir(g.nutG(12, 6.5), [-1, 0, 0]), -93.5, 0, 0), 'bolt'))
  });
  const SB = at3(21.75, 90 * D);
  add({
    id: 'torn_525_plato', n: 'Tornillo 5x25 (plato de bobinas)', ref: 'Q1840525F35', q: 3, fig: 6, sys: 'enc', ex: [-385, 0, 0], tq: 'M5: apriete suave; el manual no trae el valor',
    note: 'Fijan el plato de bobinas por dentro de la cubierta.',
    build: () => mesh(bolts(SB.map((p) => [-81, p[1], p[0]]), [1, 0, 0], 5, 25, 'pan'), 'bolt')
  });
  add({
    id: 'plato_bobinas', n: 'Plato de bobinas', ref: 'FJA31210A0A00', fig: 6, sys: 'enc', ex: [-425, 0, 0],
    note: 'Genera la corriente de carga y la señal de encendido. Va atornillado a la cubierta.',
    build() {
      const core = [rX(24, 19.5, -103, -81, 0, 0, 30)], cu = [];
      for (let i = 0; i < 12; i++) {
        const a = i * 30 * D;
        core.push(rotX(bx(22, 17, 9, -92, 32.5, 0), a));
        cu.push(rotX(bx(24.5, 11, 13, -92, 32, 0), a));
      }
      const pk = rotX(merge(bx(14, 9, 18, -92, 62, 0), bx(4, 16, 10, -103, 70, 0)), 140 * D);
      return [mesh(merge(core), 'dark'), mesh(merge(cu), 'copper'), mesh(pk, 'black')];
    }
  });
  add({
    id: 'guia_cable_plato', n: 'Guía del cable del plato de bobinas', ref: 'FJA31213A0A00', fig: 6, sys: 'enc', ex: [-425, -70, -50],
    build: () => mesh(merge(bx(3, 14, 10, -104, -60, -44), bx(8, 3, 10, -107, -66, -44)), 'steel')
  });
  add({
    id: 'emp_cub_vol', n: 'Empaque de la cubierta de la volante', ref: 'FJA11419A2A00', fig: 6, sys: 'enc', ex: [-455, 0, 0],
    build() { const s = shp(K.outLC); s.holes.push(pth(offsetClosed(K.outLC, 6))); return mesh(eX(s, LX, -62), 'gasket'); }
  });
  add({
    id: 'pin_guia_cv', n: 'Pin guía (cubierta de la volante)', ref: 'PGA12218A0A00', q: 2, fig: 6, sys: 'enc', ex: [-440, 0, 0],
    build: () => mesh(merge([K.lcB[1], K.lcB[7]].map((p) => rX(5, 3.3, -67, -58, p[1], p[0], 14))), 'bolt')
  });
  add({
    id: 'cub_volante', n: 'Cubierta de la volante', ref: 'FJA11411A3B03', fig: 6, sys: 'enc', ex: [-500, 0, 0], tq: '7 tornillos 6x35 y 2 de 6x45: 10 N·m',
    note: 'Cubierta izquierda. Lleva por dentro el plato de bobinas. Empaque nuevo y 2 pines guía.',
    build() {
      const s = shp(K.outLC);
      s.holes.push(pth(offsetClosed(K.outLC, 4.5)));
      const parts = [eX(s, -112, LX), eX(shp(K.outLC), -126, -112, 9), rX(19.5, 14.5, -128.5, -125, 0, 0, 28), rX(11, 7.4, -128.5, -125, 53, 0, 20)];
      SB.forEach((p) => parts.push(cX(5.5, -113, -106, p[1], p[0], 12)));
      K.lcB.forEach((p, i) => parts.push(cX(7.5, LX - (K.lcLen[i] - 12), LX, p[1], p[0], 14)));
      return mesh(merge(parts), 'castDark');
    }
  });
  const lcBolt = (id, n, ref, len) => add({
    id, n, ref, q: K.lcLen.filter((l) => l === len).length, fig: 6, sys: 'enc', ex: [-580, 0, 0], tq: '10 N·m',
    build: () => mesh(bolts(K.lcB.filter((p, i) => K.lcLen[i] === len).map((p) => [LX - (len - 12), p[1], p[0]]), [-1, 0, 0], 6, len), 'bolt')
  });
  lcBolt('torn_635_cv', 'Tornillo 6x35 (cubierta de la volante)', 'Q1840635F35', 35);
  lcBolt('torn_645_cv', 'Tornillo 6x45 (cubierta de la volante)', 'Q1840645F35', 45);
  add({
    id: 'anillo_tapon_cv_a', n: 'Anillo retenedor (tapón central)', ref: 'BIA11414A1A00', fig: 6, sys: 'enc', ex: [-545, 0, 0],
    build: () => mesh(tr(aX(torus(13.6, 1.2, 6, 22)), -126.4, 0, 0), 'rubber')
  });
  add({
    id: 'tapon_cv_a', n: 'Tapón central de la cubierta de la volante', ref: 'GIA11413A0B03', fig: 6, sys: 'enc', ex: [-575, 0, 0],
    note: 'Da acceso a la tuerca de la volante para girar el cigüeñal con llave.',
    build: () => mesh(merge(cX(14.4, -131, -126.6, 0, 0, 28), bx(1.2, 3, 20, -131.4, 0, 0)), 'mach')
  });
  add({
    id: 'anillo_tapon_cv_b', n: 'Anillo retenedor (tapón de la marca de tiempo)', ref: 'BIA11415A1A00', fig: 6, sys: 'enc', ex: [-545, 30, 0],
    build: () => mesh(tr(aX(torus(6.6, 1, 6, 18)), -126.4, 53, 0), 'rubber')
  });
  add({
    id: 'tapon_cv_b', n: 'Tapón de la marca de tiempo', ref: 'PGB11412A0B03', fig: 6, sys: 'enc', ex: [-575, 30, 0],
    note: 'Por este agujero se ve la «T» de la volante frente a la muesca.',
    build: () => mesh(merge(cX(7.3, -130.5, -126.6, 53, 0, 20), bx(1.2, 2.4, 10, -130.9, 53, 0)), 'mach')
  });
  /* cubierta del piñón de salida: misma forma, ahora alrededor del eje de salida medido en la figura 8 */
  const dZ = CS.z + 116.6, dY = CS.y + 2;
  const SC = g.splinePts([[-76, 34], [-104, 44], [-142, 38], [-163, 10], [-163, -26], [-142, -46], [-102, -48], [-80, -34], [-73, 0]].map((q) => [q[0] + dZ, q[1] + dY]), 90, true);
  /* los dos tornillos 6x30 de la figura 6 sujetan esta cubierta */
  const SCB = [[36, -104], [-40, -102]].map((q) => [q[0] + dY, q[1] + dZ]);
  add({
    id: 'cub_cadena', n: 'Cubierta de la cadena (piñón de salida)', ref: 'FJA11451-0019', fig: 6, sys: 'enc', ex: [-330, 0, -120],
    build() {
      const s = shp(SC);
      s.holes.push(pth(offsetClosed(SC, 3.5)));
      return mesh(merge(eX(s, -98, -62), eX(shp(SC), -102, -98, 3)), 'black');
    }
  });
  add({
    id: 'torn_630_cv', n: 'Tornillo 6x30 (cubierta de la cadena)', ref: 'Q1840630F35', q: 2, fig: 6, sys: 'enc', ex: [-400, 0, -120], tq: '10 N·m',
    note: 'En la figura 6 del manual, estos dos tornillos sujetan la cubierta del piñón de salida.',
    build: () => mesh(bolts(SCB.map((p) => [-102, p[0], p[1]]), [-1, 0, 0], 6, 30), 'bolt')
  });
  add({
    id: 'torn_616_cc', n: 'Tornillo 6x16 (guía y abrazaderas del cable)', ref: 'Q2180616F30', q: 3, fig: 6, sys: 'enc', ex: [-430, -70, -50], tq: '10 N·m',
    note: 'Sujetan la guía del cable del plato de bobinas y sus abrazaderas.',
    build: () => mesh(bolts([[-104, -60, -44], [-104, -48, -56], [-104, -72, -32]], [-1, 0, 0], 6, 16), 'bolt')
  });
})();
