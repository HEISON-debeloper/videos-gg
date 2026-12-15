/* film.js: película determinista del desarme y el armado.
   film.seek(t) deja la escena y los rótulos exactamente como van en el segundo t, sin depender del reloj. */
(function () {
  'use strict';
  const T = THREE, M = window.M3D, STEPS = M.STEPS, parts = M.parts;
  const Q = new URLSearchParams(location.search);
  const DYN = Q.get('dyn') !== '0';
  const V = Q.get('v') === '1'; /* formato vertical 9:16 para TikTok, Reels y Shorts */
  const W = V ? 1080 : 1920, H = V ? 1920 : 1080, FPS = 30;
  if (V) document.body.classList.add('vert');
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const E = {
    lin: (u) => u,
    io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    out: (u) => 1 - Math.pow(1 - u, 3),
    inn: (u) => u * u * u,
    ioq: (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2)
  };

  /* ---------- escena (misma luz y materiales que la app) ---------- */
  const canvas = $('#gl');
  /* en el render por software el MSAA cuesta casi el triple; por defecto se dibuja sin él y se suaviza con FXAA */
  const MSAA = Q.get('aa') === '1', FX = !MSAA && Q.get('fx') !== '0';
  const renderer = new T.WebGLRenderer({ canvas, antialias: MSAA, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const SH = Q.has('sh') ? +Q.get('sh') : 2048;
  renderer.shadowMap.enabled = SH > 0;
  renderer.shadowMap.type = Q.get('st') === 'pcf' ? T.PCFShadowMap : T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; /* las sombras solo se recalculan cuando se mueve una pieza, no con la cámara */
  let fxTex = null, fxScene = null, fxCam = null;
  if (FX) {
    fxTex = new T.FramebufferTexture(W, H, T.RGBAFormat);
    fxTex.minFilter = T.LinearFilter; fxTex.magFilter = T.LinearFilter;
    fxScene = new T.Scene();
    fxCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const fm = new T.ShaderMaterial({ uniforms: { tDiffuse: { value: fxTex }, resolution: { value: new T.Vector2(1 / W, 1 / H) } }, vertexShader: T.FXAAShader.vertexShader, fragmentShader: T.FXAAShader.fragmentShader, depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false });
    fxScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), fm));
  }
  const fxAt = new T.Vector2(0, 0);
  function draw() {
    renderer.render(scene, camera);
    if (FX) { renderer.copyFramebufferToTexture(fxAt, fxTex); renderer.render(fxScene, fxCam); }
  }

  const scene = new T.Scene();
  function studioEnv() {
    const s = new T.Scene();
    const lit = (v, tint) => { const m = new T.MeshBasicMaterial({ side: T.DoubleSide }); m.color.setRGB(v * (tint ? tint[0] : 1), v * (tint ? tint[1] : 1), v * (tint ? tint[2] : 1)); return m; };
    const room = new T.Mesh(new T.BoxGeometry(40, 24, 40), new T.MeshBasicMaterial({ side: T.BackSide, color: 0x1b1e23 }));
    room.position.y = 8;
    s.add(room);
    const floor = new T.Mesh(new T.PlaneGeometry(40, 40), lit(0.42));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -3.9;
    s.add(floor);
    const panel = (w, h, pos, v, tint) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), lit(v, tint)); m.position.fromArray(pos); m.lookAt(0, 0, 0); s.add(m); };
    panel(16, 12, [-7, 17, -9], 9, [1, 0.97, 0.92]);
    panel(5, 16, [-17, 5, 6], 5.5);
    panel(4, 14, [17, 6, 10], 7, [0.86, 0.92, 1]);
    panel(10, 5, [6, 3, -18], 2.4);
    panel(12, 4, [0, 9, 19], 3.2, [0.9, 0.94, 1]);
    const pm = new T.PMREMGenerator(renderer);
    const tex = pm.fromScene(s, 0.035).texture;
    pm.dispose();
    return tex;
  }
  scene.environment = studioEnv();
  Object.keys(M.mats).forEach((k) => { M.mats[k].envMapIntensity = 0.4; });

  /* el motor se encuadra en los dos tercios derechos del cuadro; la columna izquierda es para el texto */
  const SAFE = V ? { cx: 470, cy: 780, hx: 420, hy: 480 } : { cx: 1300, cy: 540, hx: 572, hy: 498 };
  const camera = new T.PerspectiveCamera(30, W / H, 20, 16000);
  camera.setViewOffset(W, H, -(SAFE.cx - W / 2), -(SAFE.cy - H / 2), W, H);
  const TANV = Math.tan((camera.fov * Math.PI) / 360);
  const THS = (TANV * SAFE.hx) / (H / 2), TVS = (TANV * SAFE.hy) / (H / 2);

  const key = new T.DirectionalLight(0xfff3e2, 0.72);
  key.castShadow = SH > 0;
  if (SH > 0) key.shadow.mapSize.set(SH, SH);
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.8;
  const rim = new T.DirectionalLight(0xb9ccff, 0.34);
  rim.position.set(600, 380, 700);
  scene.add(key, key.target, rim, new T.HemisphereLight(0xdfe8f2, 0x1b1e23, 0.15));
  const ground = new T.Mesh(new T.PlaneGeometry(12000, 12000), new T.ShadowMaterial({ opacity: 0.3 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  const engine = new T.Group();
  engine.rotation.x = -(M.K.TILT || 0) * Math.PI / 180;
  engine.scale.z = -1; /* mismo espejo que la app: izquierda y derecha como en la moto */
  scene.add(engine);
  parts.forEach((p) => engine.add(p.root));
  M.setTheta(0);
  engine.updateMatrixWorld(true);

  /* ---------- selector animado: estrella con muesca de neutro, tambor con ranuras, horquillas y rodillo ---------- */
  const G3 = M.G, KK = M.K, DGR = Math.PI / 180, DRc = KK.DR;
  Object.assign(M.GE.prim, { Z: 22 });
  [13, 19, 23, 26, 28].forEach((z, i) => { M.GE['m' + (i + 1)].Z = z; });
  [40, 34, 30, 28, 26].forEach((z, i) => { M.GE['c' + (i + 1)].Z = z; });
  const bite = (dc, rc, da) => { const q = rc * rc - dc * dc * Math.sin(da) * Math.sin(da); return Math.cos(da) > 0 && q > 0 ? dc * Math.cos(da) - Math.sqrt(q) : 99; };
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const starR = (a) => { let r = 20; for (let k = 0; k < 6; k++) r = Math.min(r, bite(20.5, 6.5, wrapA(a - (150 + 60 * k) * DGR))); return Math.min(r, bite(24.2, 6.0, wrapA(a - Math.PI))); };
  const starP = []; for (let i = 0; i < 360; i++) { const a = i * DGR; starP.push([starR(a) * Math.cos(a), starR(a) * Math.sin(a)]); }
  function swap(id, ms) { const r = M.byId[id].root; while (r.children.length) r.remove(r.children[0]); ms.forEach((m) => { m.userData.pid = id; m.userData.base = m.material; r.add(m); }); }
  (function () { const sh = G3.shp(starP); G3.hole(sh, 0, 0, 3.2); swap('estrella', [G3.mesh(G3.tr(G3.eX(sh, 48, 53, 0.4), 0, DRc.y, DRc.z), 'steel', 20)]); })();
  /* desplazamiento de cada horquilla según la posición g del tambor: 0 = 1.ª, 0,5 = neutro, 1 = 2.ª, 2 = 3.ª, 3 = 4.ª, 4 = 5.ª */
  const plat = (d) => { d = Math.abs(d); return d < 0.1 ? 1 : d > 0.4 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * (d - 0.1) / 0.3); };
  const SH4 = 3.6;
  const dR = (g) => SH4 * (plat(g) - plat(g - 2)), dL = (g) => -SH4 * plat(g - 1), dB = (g) => SH4 * (plat(g - 3) - plat(g - 4));
  /* rodillo: ángulo de la leva para que siempre toque la estrella */
  const Pv = [-36, 36], R0 = [-1.8, 19.42]; /* palanca más larga que la del modelo base para que el rodillo asiente en los valles */
  (function () { const z = DRc.z, y = DRc.y, sh = G3.shp(G3.hullCircles([[z + Pv[0], y + Pv[1], 6.5], [z + R0[0], y + R0[1], 4]], 24)); G3.hole(sh, z + Pv[0], y + Pv[1], 3.2);
    swap('leva_cambios', [G3.mesh(G3.merge(G3.eX(sh, 49, 52), G3.cX(5.5, 48, 54, y + R0[1], z + R0[0], 40)), 'steel')]); })();
  const rol = (b) => { const z = R0[0] - Pv[0], y = R0[1] - Pv[1], c = Math.cos(b), sn = Math.sin(b); return [Pv[0] + y * sn + z * c, Pv[1] + y * c - z * sn]; };
  const IN = Math.hypot(...rol(0.1)) < Math.hypot(...rol(-0.1)) ? 1 : -1;
  function leverAt(phi) {
    const c = Math.cos(phi), sn = Math.sin(phi), pts = starP.map((p) => [p[1] * sn + p[0] * c, p[1] * c - p[0] * sn]);
    let lo = -0.35, hi = 0.45; /* lo: afuera, hi: adentro */
    const clear = (b) => { const r = rol(b * IN); let m = 1e9; for (const p of pts) m = Math.min(m, Math.hypot(p[0] - r[0], p[1] - r[1])); return Math.hypot(r[0], r[1]) > 15 && m >= 5.5; };
    for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (clear(mid)) lo = mid; else hi = mid; }
    return lo * IN;
  }
  let aSeat = 0; (function () { let b = 0; for (let i = 0; i < 400; i++) { const r = rol(b); if (Math.hypot(r[0], r[1]) <= 19.5) break; b += 0.001 * IN; } const r = rol(b); aSeat = Math.atan2(r[1], r[0]); })();
  /* números pintados en la estrella: quedan derechos cuando ese cambio está bajo el rodillo */
  (function () {
    const sm = new T.MeshStandardMaterial({ color: 0xd08a2c, metalness: 0.55, roughness: 0.42, envMapIntensity: 0.5 });
    const rm = new T.MeshStandardMaterial({ color: 0xe9edf2, metalness: 0.35, roughness: 0.4, envMapIntensity: 0.5 });
    const st = M.byId.estrella.root, lv = M.byId.leva_cambios.root;
    st.traverse((o) => { if (o.isMesh) { o.material = sm; o.userData.base = sm; } });
    lv.traverse((o) => { if (o.isMesh) { o.material = rm; o.userData.base = rm; } });
    [['1', 150, 10.4, 6.2], ['N', 180, 13.6, 5.4], ['2', 210, 10.4, 6.2], ['3', 270, 10.4, 6.2], ['4', 330, 10.4, 6.2], ['5', 30, 10.4, 6.2]].forEach(([tx, deg, rad, sz]) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
      c.fillStyle = tx === 'N' ? '#0a7a3a' : '#14100a'; c.font = '700 118px "Barlow Condensed"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, 64, 70);
      const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
      const a = deg * DGR, up = a - aSeat + Math.PI / 2, h = sz / 2;
      const cz = rad * Math.cos(a), cy = rad * Math.sin(a), uz = Math.cos(up) * h, uy = Math.sin(up) * h, rz = Math.sin(up) * h, ry = -Math.cos(up) * h;
      const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [53.35, DRc.y + cy + i * ry + j * uy, DRc.z + cz + i * rz + j * uz]);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([].concat(...P), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setAttribute('normal', new T.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.25, side: T.DoubleSide, toneMapped: false }));
      m.userData.pid = 'estrella'; m.userData.base = m.material; m.renderOrder = 2; st.add(m);
    });
  })();
  /* en el neutro el rodillo queda más afuera, en otro ángulo: se corrige el giro para que caiga justo en la muesca */
  let aOut = 0; (function () { const at = (b) => { const r = rol(b); return Math.hypot(r[0], r[1]); }; let b = 0.3 * -IN; for (let i = 0; i < 900 && at(b) > 23.75; i++) b += 0.001 * IN; const r = rol(b); aOut = Math.atan2(r[1], r[0]); })();
  const PHI0 = 150 * DGR - aSeat, phiOf = (g) => PHI0 + g * 60 * DGR + (Math.abs(g - 0.5) < 0.5 ? (aSeat - aOut) * (0.5 + 0.5 * Math.cos(2 * Math.PI * (g - 0.5))) : 0);
  (function () {
    const body = G3.mesh(G3.tr(G3.aX(G3.lathe([[0, -46], [8, -46], [8, -30], [18, -30], [18, 30], [10, 30], [10, 48], [0, 48]], 48)), 0, DRc.y, DRc.z), 'steel');
    const groove = (x0, fn, S) => {
      const af = Math.atan2(S.y - DRc.y, S.z - DRc.z), pts = [];
      for (let i = 0; i < 144; i++) { const a = (i / 144) * 2 * Math.PI; let g = wrapA(a - af - PHI0) / (60 * DGR); if (g < -0.75) g += 6; pts.push(new T.Vector3(x0 + fn(g), DRc.y + 17.1 * Math.sin(a), DRc.z + 17.1 * Math.cos(a))); }
      return G3.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 288, 2.1, 8, true), 'dark', 60);
    };
    swap('eje_selector', [body, groove(19.5, dR, KK.FC), groove(-19.5, dL, KK.FC), groove(6.5, dB, KK.FM)]);
  })();
  engine.updateMatrixWorld(true);

  /* ---------- piezas ---------- */
  const stepOf = {};
  STEPS.forEach((s, i) => s.ids.forEach((id) => { stepOf[id] = i; }));
  const XR = new Set(M.XRAY);
  /* por dónde sale cada pieza en el banco (espacio del modelo, mm): lo de adentro sale por la derecha, las tapas por su lado */
  const X = (s) => [170 * s, 0, 0], UP = [0, 170, 0];
  const RM_STEP = { 2: X(1.15), 3: X(1), 4: X(1.1), 5: X(1.1), 7: X(1), 12: X(1), 13: X(1), 14: X(1), 15: X(1), 16: X(1), 24: X(1), 25: X(1), 26: X(-1), 27: X(-1), 29: X(1), 30: X(-1), 34: X(0.9), 36: UP, 37: UP, 38: UP, 39: UP, 42: X(-0.8), 43: [0, 0, -170], 46: UP, 47: [0, 70, -155], 48: [-93, 38, 111], 50: X(-1) };
  const RM_ID = { eje_selector: X(1), buje_carc: X(-1), resorte_carc: X(-1), sensor_cambios: X(-1), reten_sensor: X(-1), torn_625_carc: X(-1), pin_guia_carc: [0, 0, 0] };
  const box0 = new T.Box3();
  parts.forEach((p, i) => {
    p.i = i;
    p.meshes = [];
    p.root.traverse((o) => { if (o.isMesh) p.meshes.push(o); });
    p.hb = new T.Box3().setFromObject(p.root);
    const r = RM_ID[p.id] || RM_STEP[stepOf[p.id]] || p.rm;
    p.frm = new T.Vector3(r[0], r[1], r[2]);
    p.gm = new Map(); p.fm = new Map();
    p.off = new Track(0); p.alpha = new Track(1); p.glow = new Track(0);
  });
  /* la cadenilla es una malla instanciada: su caja real va del cigüeñal al eje de levas */
  M.byId.cadenilla.hb.set(new T.Vector3(-57, -18, -26), new T.Vector3(-45, 216, 26));
  parts.forEach((p) => box0.union(p.hb));
  const box1 = new T.Box3();
  (function () {
    parts.forEach((p) => { p.root.position.copy(p.exV); p.subs.forEach((s) => s.o.position.copy(s.rest).add(s.ex)); });
    engine.updateMatrixWorld(true);
    parts.forEach((p) => box1.expandByObject(p.root));
    parts.forEach((p) => { p.root.position.set(0, 0, 0); p.subs.forEach((s) => s.o.position.copy(s.rest)); });
    engine.updateMatrixWorld(true);
  })();

  const ORANGE = 0xff7b00, GLOW = 0.55;
  function glowMat(p, b) { let m = p.gm.get(b); if (!m) { m = b.clone(); if (m.emissive) m.emissive = new T.Color(ORANGE); p.gm.set(b, m); } return m; }
  function fadeMat(p, b) { let m = p.fm.get(b); if (!m) { m = b.clone(); if (m.emissive) m.emissive = new T.Color(ORANGE); m.transparent = true; m.depthWrite = true; p.fm.set(b, m); } return m; }
  const xrC = new Map();
  function xrMat(b) { let m = xrC.get(b); if (!m) { m = b.clone(); m.transparent = true; m.bumpMap = null; m.metalness = 0.3; m.roughness = 0.45; xrC.set(b, m); } return m; }

  function applyPart(p, off, alpha, glow, xr) {
    const root = p.root;
    if (alpha <= 0.002) { root.visible = false; return; }
    root.visible = true;
    root.position.set(p.frm.x * off, p.frm.y * off, p.frm.z * off);
    const mode = alpha < 0.998 ? 'fade' : glow > 0.002 ? 'glow' : xr > 0.002 && XR.has(p.id) ? 'xr' : 'base';
    for (const o of p.meshes) {
      const b = o.userData.base;
      let m = b;
      if (mode === 'fade') { m = fadeMat(p, b); m.opacity = alpha * (b.transparent ? b.opacity : 1); m.emissiveIntensity = GLOW * glow; }
      else if (mode === 'glow') { m = glowMat(p, b); m.emissiveIntensity = GLOW * glow; }
      else if (mode === 'xr') { m = xrMat(b); m.opacity = 1 - 0.88 * xr; m.depthWrite = xr < 0.5; }
      if (o.material !== m) o.material = m;
      o.castShadow = mode !== 'xr' && alpha > 0.5;
      o.renderOrder = mode === 'xr' ? 3 : 0;
    }
  }

  /* ---------- pistas de animación ---------- */
  function Track(v0) { this.v0 = v0; this.s = []; }
  Track.prototype.add = function (t0, t1, to, ease) { this.s.push({ t0, t1: Math.max(t1, t0), to, ease: ease || E.io }); return this; };
  Track.prototype.done = function () {
    this.s.sort((a, b) => a.t0 - b.t0);
    let v = this.v0;
    for (let i = 0; i < this.s.length; i++) { const g = this.s[i]; g.from = this.at(g.t0, i); v = g.to; }
  };
  Track.prototype.at = function (t, n) {
    let v = this.v0;
    const N = n === undefined ? this.s.length : n;
    for (let i = 0; i < N; i++) {
      const g = this.s[i];
      if (t < g.t0) break;
      /* manda el último tramo que ya empezó, aunque el anterior no haya terminado */
      v = t >= g.t1 ? g.to : g.from + (g.to - g.from) * g.ease((t - g.t0) / (g.t1 - g.t0));
    }
    return v;
  };

  /* cámara: destino, azimut, elevación y distancia */
  const VIEWS = {
    iso: [-0.7, 0.36, -0.62], izq: [-1, 0.12, -0.1], der: [1, 0.12, -0.1], izqFrente: [-0.8, 0.3, -0.52], derFrente: [0.8, 0.3, -0.52], derAtras: [0.8, 0.3, 0.52],
    derArriba: [0.8, 0.54, -0.26], frenteIzq: [-0.66, 0.38, -0.74], atrasIzq: [-0.72, 0.3, 0.68], arribaIzq: [-0.5, 0.85, -0.42], atrasDer: [0.62, 0.42, 0.72],
    izqArriba: [-0.76, 0.6, 0.16], izqAbajo: [-0.74, -0.2, -0.64], izqAtrasArriba: [-0.6, 0.62, 0.5]
  };
  const UPV = new T.Vector3(0, 1, 0);
  function fitPose(box, view, pad) {
    const c = box.getCenter(new T.Vector3());
    const dir = new T.Vector3().fromArray(typeof view === 'string' ? VIEWS[view] : view).normalize();
    const cd = dir.clone().negate();
    const cr = new T.Vector3().crossVectors(cd, UPV).normalize();
    const cu = new T.Vector3().crossVectors(cr, cd).normalize();
    const v = new T.Vector3();
    let D = 0;
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
      const a = Math.abs(v.dot(cr)), b = Math.abs(v.dot(cu)), dep = v.dot(cd);
      D = Math.max(D, a / THS - dep, b / TVS - dep);
    }
    return { tx: c.x, ty: c.y, tz: c.z, az: Math.atan2(dir.x, dir.z), el: Math.asin(dir.y), dist: D * (pad || 1.06) };
  }
  /* encuadre ajustado a un conjunto de cajas (más ceñido que su caja total): centra la silueta y calcula la distancia */
  function fitBoxes(list, view, pad) {
    const b = new T.Box3();
    list.forEach((h) => b.union(h));
    const c = b.getCenter(new T.Vector3());
    const dir = new T.Vector3().fromArray(typeof view === 'string' ? VIEWS[view] : view).normalize();
    const cd = dir.clone().negate();
    const cr = new T.Vector3().crossVectors(cd, UPV).normalize();
    const cu = new T.Vector3().crossVectors(cr, cd).normalize();
    const v = new T.Vector3();
    let D = 0;
    const each = (fn) => list.forEach((h) => { for (let i = 0; i < 8; i++) { v.set(i & 1 ? h.max.x : h.min.x, i & 2 ? h.max.y : h.min.y, i & 4 ? h.max.z : h.min.z).sub(c); fn(v.dot(cr), v.dot(cu), v.dot(cd)); } });
    for (let k = 0; k < 3; k++) {
      /* cada pasada recentra con la distancia de la anterior, porque la perspectiva corre el centro aparente */
      let lo = Infinity, hi = -Infinity, le = Infinity, ri = -Infinity;
      const D0 = D || 1e9;
      each((a, u, dep) => { const w = D0 / (D0 + dep); le = Math.min(le, a * w); ri = Math.max(ri, a * w); lo = Math.min(lo, u * w); hi = Math.max(hi, u * w); });
      c.addScaledVector(cr, (le + ri) / 2).addScaledVector(cu, (lo + hi) / 2);
      D = 0;
      each((a, u, dep) => { D = Math.max(D, Math.abs(a) / THS - dep, Math.abs(u) / TVS - dep); });
    }
    return { tx: c.x, ty: c.y, tz: c.z, az: Math.atan2(dir.x, dir.z), el: Math.asin(dir.y), dist: D * (pad || 1.04) };
  }
  const fitIds = (ids, view, pad) => fitBoxes(ids.map((id) => M.byId[id].hb), view, pad);
  const dirOf = (azDeg, el) => { const a = (azDeg * Math.PI) / 180; return [Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)]; };
  const ALL = parts.map((p) => p.id);
  const camSeg = [];
  const EV = [];
  let camStart = null;
  function poseAt(t, n) {
    let P = camStart;
    const N = n === undefined ? camSeg.length : n;
    for (let i = 0; i < N; i++) {
      const g = camSeg[i];
      if (t < g.t0) break;
      if (t >= g.t1) P = g.to; else {
        const u = g.ease((t - g.t0) / (g.t1 - g.t0)), a = g.from, b = g.to;
        P = { tx: a.tx + (b.tx - a.tx) * u, ty: a.ty + (b.ty - a.ty) * u, tz: a.tz + (b.tz - a.tz) * u, az: a.az + (b.az - a.az) * u, el: a.el + (b.el - a.el) * u, dist: a.dist + (b.dist - a.dist) * u };
      }
    }
    return P;
  }
  /* mueve la cámara; si abs es falso toma el camino corto en azimut */
  function camTo(t, pose, dur, o) {
    o = o || {};
    if (!camStart) { camStart = pose; return t; }
    const from = poseAt(t);
    const to = Object.assign({}, pose);
    if (!o.abs) { let d = to.az - from.az; d = ((((d + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI; to.az = from.az + d; }
    const ang = Math.hypot((to.az - from.az) * Math.cos((to.el + from.el) / 2), to.el - from.el);
    const mv = Math.hypot(to.tx - from.tx, to.ty - from.ty, to.tz - from.tz) / Math.max(from.dist, 1) + Math.abs(Math.log(to.dist / from.dist));
    if (ang < 0.004 && mv < 0.004) return t;
    const d = dur || clamp(0.6 + 0.6 * (ang / Math.PI) * 2 + 0.25 * mv, 0.6, 1.45);
    camSeg.push({ t0: t, t1: t + d, from, to, ease: o.ease || E.io });
    EV.push({ k: 'cam', t, d, m: Math.min(1, ang / 1.2 + mv * 0.6) });
    return t + d;
  }
  function applyCam(P) {
    const ce = Math.cos(P.el);
    camera.position.set(P.tx + Math.sin(P.az) * ce * P.dist, P.ty + Math.sin(P.el) * P.dist, P.tz + Math.cos(P.az) * ce * P.dist);
    camera.lookAt(P.tx, P.ty, P.tz);
  }
  function lightFit(b) {
    const c = b.getCenter(new T.Vector3()), hs = Math.max(b.max.x - b.min.x, b.max.z - b.min.z, (b.max.y - b.min.y) * 0.8) * 0.62 + 60;
    key.target.position.copy(c);
    key.position.set(c.x - hs * 0.9, b.max.y + hs * 1.6, c.z - hs * 1.1);
    const s = key.shadow.camera;
    s.left = -hs; s.right = hs; s.top = hs; s.bottom = -hs; s.near = 10; s.far = hs * 5 + (b.max.y - b.min.y);
    s.updateProjectionMatrix();
    ground.position.y = b.min.y - 28;
  }

  /* ---------- línea de tiempo ---------- */
  const TIMING = window.FILM_TIMING || {};
  const scenes = window.FILM_SCRIPT.scenes;
  const th = new Track(0), xr = new Track(0), fade = new Track(1), scrim = new Track(0), ban = new Track(0), ttl = new Track(0), endc = new Track(0), hud = new Track(0);
  const lock = [], boom = [], cards = [], bans = [];
  const boomEx = new Track(1);
  const installed = new Set(parts.map((p) => p.id));
  const tmpB = new T.Box3();
  function boxOfIds(ids, travel) {
    const b = new T.Box3();
    ids.forEach((id) => {
      const p = M.byId[id];
      b.union(p.hb);
      if (travel) { tmpB.copy(p.hb); tmpB.min.x += p.frm.x * travel; tmpB.max.x += p.frm.x * travel; tmpB.min.y += p.frm.y * travel; tmpB.max.y += p.frm.y * travel; tmpB.min.z -= p.frm.z * travel; tmpB.max.z -= p.frm.z * travel; b.union(tmpB); }
    });
    return b;
  }
  /* encuadre: todo lo que está puesto, cerrando hacia las piezas del paso cuando son pequeñas */
  function framePose(focus, ctx, view, o) {
    o = o || {};
    const bF = boxOfIds(focus, o.travel || 0);
    const bA = ctx && ctx.size ? boxOfIds(ctx) : bF.clone();
    bA.union(bF);
    const sF = bF.getSize(new T.Vector3()), sA = bA.getSize(new T.Vector3());
    const z = clamp((o.k || 1.7) * sF.length() / sA.length(), o.zmin || 0.7, 1);
    const cA = bA.getCenter(new T.Vector3()), cF = bF.getCenter(new T.Vector3());
    const c = cA.clone().lerp(cF, 1 - z);
    const pad = Math.max(22, 0.12 * sF.length());
    const h = new T.Vector3(Math.max(sA.x / 2 * z, sF.x / 2 + pad + Math.abs(c.x - cF.x)), Math.max(sA.y / 2 * z, sF.y / 2 + pad + Math.abs(c.y - cF.y)), Math.max(sA.z / 2 * z, sF.z / 2 + pad + Math.abs(c.z - cF.z)));
    /* se ajusta a las piezas que caen dentro de esa caja, no a sus ocho esquinas */
    const FB = new T.Box3(c.clone().sub(h), c.clone().add(h));
    const list = [bF];
    if (ctx) ctx.forEach((id) => { const q = M.byId[id].hb.clone().intersect(FB); if (!q.isEmpty()) list.push(q); });
    return fitBoxes(list, view, o.pad || 1.05);
  }
  const stepIds = (ks) => ks.reduce((a, k) => a.concat(STEPS[k].ids), []);

  let lastEnd = 0;
  const mark = (t) => { if (t > lastEnd) lastEnd = t; return t; };
  /* quitar pasos: brillo, sale por su lado y se desvanece */
  function rm(t, ks, o) {
    o = o || {};
    const ids = stepIds(ks).filter((id) => installed.has(id));
    if (o.view !== false) camTo(t - 0.05, framePose(ids, installed, o.view || STEPS[ks[0]].v, { travel: 0.3, zmin: o.zmin, k: o.k }));
    let end = t;
    ks.forEach((k, i) => {
      const ts = t + i * (o.gap === undefined ? 0.42 : o.gap);
      const list = STEPS[k].ids.filter((id) => installed.has(id)).reverse();
      const sg = Math.min(0.07, 0.28 / Math.max(1, list.length));
      list.forEach((id, j) => {
        const p = M.byId[id], a = ts + j * sg;
        p.glow.add(a, a + 0.22, 1, E.out).add(a + 0.92, a + 0.92, 0);
        p.off.add(a + 0.24, a + 0.9, 1, E.ioq);
        p.alpha.add(a + 0.58, a + 0.9, 0, E.lin);
        installed.delete(id);
        EV.push({ k: 'out', t: a + 0.24 });
        end = Math.max(end, a + 0.92);
      });
    });
    return mark(end);
  }
  /* poner pasos: aparece fuera, entra a su sitio y queda resaltado un momento */
  function add(t, ks, o) {
    o = o || {};
    let end = t;
    ks.forEach((k, i) => {
      const ts = t + i * (o.gap === undefined ? 1.15 : o.gap);
      const list = (o.ids || STEPS[k].ids).filter((id) => !installed.has(id));
      list.forEach((id) => installed.add(id));
      if (o.view !== false) camTo(ts - 0.1, framePose(list, installed, o.view || STEPS[k].v, { travel: 0.6, zmin: o.zmin, k: o.k }));
      const sg = Math.min(0.11, 0.42 / Math.max(1, list.length));
      list.forEach((id, j) => {
        const p = M.byId[id], a = ts + j * sg;
        p.off.add(a - 0.001, a - 0.001, 1).add(a, a + 0.78, 0, E.out);
        p.alpha.add(a, a + 0.2, 1, E.lin);
        EV.push({ k: 'in', t: a + 0.62 });
        p.glow.add(a - 0.001, a - 0.001, 1).add(ts + (o.hold || 1.7), ts + (o.hold || 1.7) + 0.24, 0, E.ioq);
        end = Math.max(end, a + 0.8);
      });
      if (o.card !== false) stepCard(ts, k, o.cardOpt);
    });
    return mark(end);
  }
  function flash(t, ids, hold) { EV.push({ k: 'hit', t }); ids.forEach((id) => { M.byId[id].glow.add(t, t + 0.25, 1, E.out).add(t + hold, t + hold + 0.25, 0, E.ioq); }); return mark(t + hold + 0.25); }
  function xray(t, on, d) { EV.push({ k: 'xray', t, on: !!on }); xr.add(t, t + (d || 0.5), on ? 1 : 0, E.ioq); return mark(t + (d || 0.5)); }
  function spin(t0, t1, deg, ease) { th.add(t0, t1, deg, ease || E.io); return mark(t1); }

  /* rótulos */
  const STAGE_N = STEPS.reduce((a, s) => { a[s.e] = (a[s.e] || 0) + 1; return a; }, {});
  function progAsm(k) { const f = []; for (let e = 0; e < 7; e++) { const idx = STEPS.map((s, i) => (s.e === e ? i : -1)).filter((i) => i >= 0); f.push(idx.filter((i) => i <= k).length / idx.length); } return f; }
  function card(t, c) { cards.push(Object.assign({ t0: t }, c)); }
  function stepCard(t, k, o) {
    const s = STEPS[k];
    card(t, Object.assign({ kick: 'Armado · ' + M.STAGES[s.e], title: s.t, body: s.d, bodyAuto: true, tq: s.tq, pa: 'Paso ' + (k + 1) + ' de ' + STEPS.length, pb: 'Etapa ' + (s.e + 1) + ' de 7', pf: progAsm(k) }, o || {}));
  }
  const DNAMES = ['Parte superior', 'Culata', 'Cilindro y pistón', 'Lado izquierdo', 'Lado derecho', 'Cárter', 'Interior'];
  function dCard(t, n, c) {
    const f = []; for (let i = 0; i < 7; i++) f.push(i < n - 1 ? 1 : i === n - 1 ? (c.f === undefined ? 0.5 : c.f) : 0);
    card(t, Object.assign({ kick: 'Desarme · ' + DNAMES[n - 1], pa: 'Desarme', pb: 'Etapa ' + n + ' de 7', pf: f }, c));
  }

  /* ---------- plan de cada escena ---------- */
  const PLAN = {};
  const cardT = (t, kick, title, body) => card(t, { kick, title, body });
  const EC = ['eje_clutch', 'pin2_ec', 'pin3_ec', 'pin4_ec', 'pin5_ec'], ES = ['eje_salida', 'pin1_es', 'pin2_es', 'pin3_es', 'pin4_es', 'pin5_es'];
  const CLU = ['corona', 'corona_int', 'discos_clutch', 'discos_sep', 'porta_resortes', 'resortes_clutch', 'torn_resortes'];
  const SEL = ['eje_selector', 'horq_a', 'horq_b', 'estrella', 'eje_cambios'];
  /* empuja un poco una pieza en su dirección de salida y la devuelve */
  function nudge(ids, t0, t1, amt) { EV.push({ k: 'slide', t: t0 }, { k: 'slide', t: t1 }); ids.forEach((id) => { const p = M.byId[id]; if (!p) return; p.off.add(t0, t0 + 0.5, amt, E.ioq).add(t1, t1 + 0.5, 0, E.ioq); }); mark(t1 + 0.5); }
  const HIDE = parts.filter((p) => ['clu', 'cubd'].includes(p.sys) || p.id === 'carc_der' || p.id === 'pin_primario').map((p) => p);
  function hideRight(t0, v) { EV.push({ k: 'out', t: t0 + 0.1 }); HIDE.forEach((p) => { p.alpha.add(t0, t0 + 0.6, v, E.ioq); }); }
  let TH = 0; const turn = (t0, t1, deg) => { TH += deg; spin(t0, t1, TH, E.io); };
  const gr = new Track(0.5), arm = new Track(0), lad = new Track(0), hyp = [], press = [];
  const FOC = parts.filter((p) => (p.sys === 'caja' || p.sys === 'sel') && p.id !== 'reten_es'), REST = parts.filter((p) => !FOC.includes(p));
  const hideRest = (t0, v, d) => { EV.push({ k: 'out', t: t0 + 0.1 }); REST.forEach((p) => { p.alpha.add(t0, t0 + (d || 0.6), v, E.ioq); }); };
  const CAJA = parts.filter((p) => p.sys === 'caja' && p.id !== 'reten_es').concat(['horq_a', 'horq_b', 'eje_horq_a', 'eje_horq_b', 'torn_ajuste'].map((id) => M.byId[id]));
  const caja = (t, v) => CAJA.forEach((p) => p.alpha.add(t, t + 0.5, v, E.ioq));
  let gNow = 0.5;
  /* un toque del pedal: el brazo empuja y el tambor gira; mudo = el pedal va y vuelve sin cambiar nada */
  function shift(t, to, o) {
    o = o || {};
    const dir = to === gNow ? -1 : Math.sign(to - gNow), amp = Math.abs(to - gNow) === 0.5 ? 6 : 12;
    arm.add(t - 0.1, t + 0.16, dir * amp, E.ioq).add(t + 0.22, t + 0.5, 0, E.ioq);
    if (to !== gNow) gr.add(t - 0.06, t + 0.2, to, E.ioq);
    EV.push({ k: 'in', t: t + 0.1 }); press.push(t);
    gNow = to; return mark(t + 0.5);
  }
  const STAR = ['estrella', 'leva_cambios', 'eje_cambios', 'torn_ajuste'];
  const starV = (pad, az) => { const p = fitIds(['estrella', 'leva_cambios'], dirOf(az || 108, 0.12), pad); return p; };
  const boxV = (az, el, pad) => fitIds(['eje_selector', 'horq_a', 'pin1_es', 'eje_clutch', 'eje_salida', 'eje_cambios'], dirOf(az, el), pad);
  PLAN.s00 = function (S) {
    const x = S.mk('x');
    const p0 = fitIds(ALL, dirOf(118, 0.2), 1.0); p0.az = (118 * Math.PI) / 180;
    camTo(S.t0, p0);
    fade.add(S.t0 + 0.02, S.t0 + 0.2, 0, E.ioq);
    hideRest(S.t0 + 0.35, 0, 0.7);
    camTo(S.t0 + 0.35, starV(1.7, 112), 1.5, { ease: E.ioq });
    shift(S.t0 + 1.15, 0); shift(S.t0 + 1.95, 0.5); shift(S.t0 + 2.6, 1); shift(S.t0 + 3.25, 0.5);
    lad.add(x - 0.1, x + 0.25, 1, E.out);
    hud.add(x - 0.1, x + 0.2, 1, E.out);
    flash(x + 0.1, ['estrella'], 0.9);
    cardT(x - 0.05, 'Patrón 1-N-2-3-4-5', 'Por seguridad', '');
  };
  PLAN.s01 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d');
    camTo(S.t0, fitIds(['estrella', 'leva_cambios', 'eje_cambios', 'eje_selector'], dirOf(128, 0.16), 1.25), 0.9);
    flash(a + 0.2, ['eje_cambios'], 0.9); flash(a + 1.2, ['estrella'], 0.8);
    cardT(a, 'El pedal', 'Gira la estrella', '');
    shift(a + 0.75, 1);
    camTo(b - 0.15, starV(1.45, 100), 0.8, { ease: E.ioq }); caja(b - 0.25, 0);
    cardT(b, 'Cada valle', 'Es un cambio', '');
    shift(b + 0.35, 2); shift(b + 0.95, 1); shift(b + 1.5, 0);
    camTo(c + 0.1, starV(1.12, 94), 1.0, { ease: E.ioq });
    M.byId.eje_cambios.alpha.add(c - 0.1, c + 0.35, 0, E.ioq).add(d - 0.4, d + 0.1, 1, E.ioq);
    cardT(c, 'El neutro', 'Muesca chiquita', 'A medio toque');
    shift(c + 1.0, 0.5); flash(c + 1.15, ['leva_cambios'], 1.5);
    shift(c + 2.45, 0); shift(c + 2.95, 0.5);
    caja(d - 0.45, 1);
    camTo(d - 0.35, boxV(42, 0.02, 1.02), 1.1, { ease: E.ioq });
    cardT(d, 'En neutro', 'Nada enganchado', '');
    flash(d + 0.5, ['horq_a', 'horq_b'], 1.4);
  };
  PLAN.s02 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c');
    hyp.push([a - 0.05, b - 0.1]);
    cardT(a, '¿Y si estuviera abajo?', 'Bajas cambios…', '');
    camTo(a, boxV(62, 0.1, 1.05), 1.6, { ease: E.ioq });
    gr.add(a - 0.1, a + 0.15, 2, E.ioq); gNow = 2;
    shift(a + 2.0, 1); shift(a + 2.7, 0); shift(a + 3.6, 0.5);
    cardT(a + 3.6, 'Caes en neutro', 'Sin freno de motor', '');
    flash(a + 3.9, ['eje_salida', 'pin4_es', 'pin5_es'], 1.6);
    camTo(b - 0.15, starV(1.35, 104), 0.9, { ease: E.ioq }); caja(b - 0.25, 0); caja(c - 0.1, 1);
    cardT(b, 'Como es de verdad', 'Abajo está la 1.ª', '');
    gr.add(b - 0.1, b + 0.1, 1, E.ioq); gNow = 1;
    shift(b + 0.75, 0); shift(b + 1.35, 0); shift(b + 1.9, 0);
    flash(b + 1.0, ['estrella'], 1.2);
    camTo(c - 0.15, fitIds(ALL, dirOf(122, 0.2), 1.02), 1.3, { ease: E.ioq });
    hideRest(c + 0.1, 1, 0.8);
    cardT(c, '¿Te cuesta el neutro?', 'Cuéntame abajo', '');
    shift(c + 0.8, 0.5);
    mark(c + 2.4);
  };
  function banner(t0, t1, small, big, sub, scrimMax) {
    const m = scrimMax === undefined ? 0.78 : scrimMax;
    scrim.add(t0, t0 + 0.4, m, E.ioq).add(t1 - 0.05, t1 + 0.4, 0, E.ioq);
    ban.add(t0 + 0.25, t0 + 0.6, 1, E.out).add(t1 - 0.35, t1 - 0.05, 0, E.ioq);
    hud.add(t0, t0 + 0.3, 0, E.ioq).add(t1 - 0.05, t1 + 0.35, 1, E.out);
    bans.push({ t0, small, big, sub });
    EV.push({ k: 'ban', t: t0 + 0.25 });
  }

  /* arma la línea de tiempo: cada escena dura lo que su locución más lo que pida su animación */
  const LEAD = { s00: 0.3, s01: 0.15, s02: 0.15 }, TAIL = { s00: 0.25, s01: 0.3, s02: 0.8 };
  let tc = 0, prevS = null;
  scenes.forEach((s) => {
    const tm = TIMING[s.id] || { dur: s.len / 15, marks: {} };
    const S = { id: s.id, t0: tc, a0: tc + (LEAD[s.id] === undefined ? 0.55 : LEAD[s.id]), dur: tm.dur, prev: prevS };
    S.mk = (k) => S.a0 + (tm.marks[k] !== undefined ? tm.marks[k] : (s.marks[k] / s.len) * tm.dur);
    lastEnd = 0;
    PLAN[s.id](S);
    const end = Math.max(S.a0 + S.dur + (TAIL[s.id] === undefined ? 0.65 : TAIL[s.id]), lastEnd + 0.5);
    S.t1 = tc + Math.ceil((end - tc) * FPS - 1e-6) / FPS;
    s.S = S;
    tc = S.t1;
    prevS = S;
  });
  const TOTAL = tc;
  fade.add(TOTAL - 0.7, TOTAL - 0.05, 1, E.ioq);

  parts.forEach((p) => { p.off.done(); p.alpha.done(); p.glow.done(); });
  th.add(0, 40, 300 * 40, E.lin); gr.done(); arm.done(); lad.done();
  [th, xr, fade, scrim, ban, ttl, endc, hud, boomEx].forEach((k) => k.done());
  camSeg.sort((a, b) => a.t0 - b.t0);
  EV.push({ k: 'spin', t: 0.2, d: TOTAL - 0.6, deg: 1200 });
  /* giro del eje de salida: solo lo arrastra el cambio que está enganchado */
  const kMain = -22 / 69, OUT = [0], OF = 60;
  (function () { let w = 0; for (let i = 1; i <= Math.ceil((TOTAL + 1) * OF); i++) { const g = gr.at(i / OF);
    const e = Math.abs(g) < 0.3 ? 13 / 40 : Math.abs(g - 1) < 0.3 ? 19 / 34 : Math.abs(g - 2) < 0.3 ? 23 / 30 : Math.abs(g - 3) < 0.3 ? 26 / 28 : Math.abs(g - 4) < 0.3 ? 28 / 26 : 0;
    const tg = -e * kMain * 300; w += (tg - w) * (e ? 0.35 : 0.12); OUT.push(OUT[i - 1] + w / OF); } })();
  const outAt = (t) => { const u = clamp(t * OF, 0, OUT.length - 1.001), i = Math.floor(u); return (OUT[i] + (OUT[i + 1] - OUT[i]) * (u - i)) * DGR; };
  endc.s.forEach((g) => { if (g.to > g.from) EV.push({ k: 'ban', t: g.t0 }); });
  cards.sort((a, b) => a.t0 - b.t0);
  cards.forEach((c, i) => {
    const nx = cards[i + 1];
    c.t1 = nx ? nx.t0 : TOTAL;
    c.same = i > 0 && cards[i - 1].title === c.title && cards[i - 1].kick === c.kick && (cards[i - 1].tq || '') === (c.tq || '');
  });
  /* el texto largo de un paso solo se muestra si alcanza el tiempo para leerlo */
  cards.forEach((c, i) => {
    if (!c.bodyAuto) return;
    let k = i; while (cards[k + 1] && cards[k + 1].same) k++;
    if (cards[k].t1 - c.t0 < 5.2) c.body = '';
  });
  cards.forEach((c, i) => { if (c.same) { c.body = cards[i - 1].body; } });
  cards.forEach((c) => { if (!c.same) EV.push({ k: 'card', t: c.t0 }); });
  EV.sort((a, b) => a.t - b.t);
  /* dinamismo: golpes de zoom en cada resaltado y sacudida corta cuando una pieza llega a su sitio */
  const PUNCH = EV.filter((e) => e.k === 'hit' || e.k === 'ban').map((e) => e.t), SHAKE = EV.filter((e) => e.k === 'in').map((e) => e.t);

  /* ---------- rótulos ---------- */
  const el = { hud: $('#hud'), card: $('#card'), kick: $('#kick'), ttl: $('#ttl'), tq: $('#tq'), tqT: $('#tqT'), body: $('#body'), prog: $('#prog'), progA: $('#progA'), progB: $('#progB'), segs: $('#segs'), scrim: $('#scrim'), ban: $('#banner'), banS: $('#banS'), banT: $('#banT'), banD: $('#banD'), title: $('#title'), endc: $('#endc'), fade: $('#fade') };
  for (let i = 0; i < 7; i++) { const s = document.createElement('i'); s.appendChild(document.createElement('u')); el.segs.appendChild(s); }
  let curCard = -2, curBan = -1;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const LD = document.createElement('div'); LD.id = 'lad'; LD.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>'; $('#stage').insertBefore(LD, $('#scrim'));
  const REAL = ['5', '4', '3', '2', 'N', '1'], FAKE = ['5', '4', '3', '2', '1', 'N'];
  const ladName = (g) => (g < 0.25 ? '1' : g < 0.75 ? 'N' : String(Math.round(g) + 1));
  let ladSig = '';
  function ladApply(t) {
    const a = r3(lad.at(t)), h = hyp.some((x) => t >= x[0] && t < x[1]), n = ladName(gr.at(t));
    let pz = 0; for (const p of press) { const u = t - p; if (u >= 0 && u < 0.3) pz = r3(1 - u / 0.3); }
    const sg = a + '|' + h + '|' + n + '|' + pz;
    if (sg === ladSig) return sg; ladSig = sg;
    LD.style.opacity = a; LD.className = h ? 'hyp' : '';
    (h ? FAKE : REAL).forEach((c, i) => { const e = LD.children[i], on = c === n; e.textContent = c; e.className = (on ? 'on ' : '') + (c === 'N' ? 'n' : ''); e.style.transform = on ? 'scale(' + (1.08 + 0.16 * pz) + ')' : ''; });
    return sg;
  }
  function hudApply(t) {
    const LS = ladApply(t);
    let k = -1;
    for (let i = 0; i < cards.length; i++) { if (cards[i].t0 <= t) k = i; else break; }
    if (k !== curCard) {
      curCard = k;
      const c = cards[k];
      if (c) {
        el.kick.textContent = c.kick || '';
        el.ttl.textContent = c.title || '';
        el.tq.hidden = !c.tq; el.tqT.textContent = c.tq || '';
        el.body.hidden = !c.body; el.body.textContent = c.body || '';
        el.prog.style.visibility = c.pf ? 'visible' : 'hidden';
        if (c.pf) { el.progA.textContent = c.pa || ''; el.progB.textContent = c.pb || ''; c.pf.forEach((f, i) => { el.segs.children[i].firstChild.style.width = Math.round(f * 100) + '%'; }); }
      }
    }
    let a = 0, dy = 0;
    const c = cards[k];
    if (c) {
      const nx = cards[k + 1];
      const inn = c.same ? 1 : E.out(clamp((t - c.t0) / 0.32, 0, 1));
      const out = nx && !nx.same ? E.ioq(clamp((nx.t0 - t) / 0.2, 0, 1)) : 1;
      a = Math.min(inn, out);
      dy = c.same ? 0 : (1 - inn) * 16;
    }
    a = r3(a); dy = r3(dy);
    el.card.style.opacity = a;
    el.card.style.transform = 'translateY(' + dy + 'px)';
    el.prog.style.opacity = c && c.pf ? 1 : 0;
    const hv = r3(hud.at(t)), sv = r3(scrim.at(t)), bv = r3(ban.at(t)), tv = r3(ttl.at(t)), ev = r3(endc.at(t)), fv = r3(fade.at(t));
    el.hud.style.opacity = hv;
    el.scrim.style.opacity = sv;
    let bi = -1;
    for (let i = 0; i < bans.length; i++) if (bans[i].t0 <= t) bi = i;
    if (bi !== curBan && bi >= 0) { curBan = bi; el.banS.textContent = bans[bi].small; el.banT.textContent = bans[bi].big; el.banD.textContent = bans[bi].sub; }
    el.ban.style.opacity = bv;
    el.ban.style.transform = 'scale(' + r3(0.96 + 0.04 * bv) + ')';
    el.title.style.opacity = tv;
    el.title.style.transform = 'translateY(' + r3((1 - tv) * 18) + 'px)';
    el.endc.style.opacity = ev;
    el.endc.style.transform = 'translateY(' + r3((1 - ev) * 18) + 'px)';
    el.fade.style.opacity = fv;
    return [k, a, dy, hv, sv, bv, bi, tv, ev, fv, LS].join('|');
  }

  /* ---------- estado en el instante t ---------- */
  let sig3 = '', sigC = '', sigH = '', lastBoom = null;
  const D = Math.PI / 180;
  function state(t) {
    const P0 = poseAt(t);
    const P = Object.assign({}, P0);
    if (DYN) {
      P.az += 0.035 * Math.sin(t * 2 * Math.PI / 13) ; P.el += 0.014 * Math.sin(t * 2 * Math.PI / 9.5);
      let k = 0;
      for (const tp of PUNCH) { const u = t - tp; if (u < 0) break; if (u < 2.2) k = Math.max(k, u < 0.3 ? E.out(u / 0.3) : 1 - E.io((u - 0.3) / 1.9)); }
      P.dist *= 1 - 0.075 * k;
      let sh = 0;
      for (const ts of SHAKE) { const u = t - ts; if (u < 0) break; if (u < 0.28) sh += Math.exp(-u / 0.07); }
      if (sh) { sh = Math.min(sh, 1.6) * 0.0045; P.az += sh * Math.sin(t * 97); P.el += sh * 0.7 * Math.sin(t * 131 + 1); }
    }
    applyCam(P);
    const inBoom = boom.some((b) => t >= b[0] && t < b[1]);
    const thv = th.at(t);
    const locked = t >= lock[0] && t < lock[1];
    M.setTheta(thv * D, locked ? 0 : undefined);
    const xv = inBoom ? 0 : xr.at(t);
    if (inBoom !== lastBoom) {
      lastBoom = inBoom;
      lightFit(inBoom ? box1 : box0);
      ground.material.opacity = inBoom ? 0.1 : 0.3;
      if (!inBoom) parts.forEach((p) => p.subs.forEach((s) => s.o.position.copy(s.rest)));
    }
    const bx = inBoom ? boomEx.at(t) : 0;
    if (inBoom) parts.forEach((p) => p.subs.forEach((s) => s.o.position.copy(s.rest).addScaledVector(s.ex, bx)));
    const sgCam = [P.tx, P.ty, P.tz, P.az, P.el, P.dist].map((v) => v.toFixed(4)).join(',');
    const sg = thv.toFixed(3) + (locked ? 'L' : '') + '|' + xv.toFixed(3) + '|' + (inBoom ? 'B' + bx.toFixed(4) : '');
    let ps = '';
    for (const p of parts) {
      if (inBoom) {
        applyPart(p, 0, 1, 0, 0);
        p.root.position.copy(p.exV).multiplyScalar(bx);
        continue;
      }
      const al = p.alpha.at(t);
      if (al <= 0.002) { p.root.visible = false; ps += 'h'; continue; }
      const of = p.off.at(t), gl = p.glow.at(t);
      applyPart(p, of, al, gl, xv);
      ps += of === 0 && al === 1 && gl === 0 ? 'i' : p.i + ':' + of.toFixed(4) + ',' + al.toFixed(3) + ',' + gl.toFixed(3) + ';';
    }
    /* selector */
    const gv = gr.at(t), av = arm.at(t) * DGR, phi = phiOf(gv), lb = leverAt(phi), oa = outAt(t);
    const rotAbout = (id, y0, z0, a) => { const p = M.byId[id]; if (!p.root.visible) return; const c = Math.cos(a), q = Math.sin(a); p.root.rotation.x = a; p.root.position.y += y0 - (c * y0 - q * z0); p.root.position.z += z0 - (q * y0 + c * z0); };
    ['estrella', 'eje_selector', 'pin_selector', 'torn_620_estrella'].forEach((id) => rotAbout(id, DRc.y, DRc.z, phi));
    rotAbout('leva_cambios', DRc.y + 36, DRc.z - 36, lb);
    rotAbout('eje_cambios', KK.SS.y, KK.SS.z, av);
    ['eje_salida', 'pin_salida', 'platina_ps', 'torn_610_ps'].forEach((id) => rotAbout(id, KK.CS.y, KK.CS.z, oa));
    M.byId.horq_a.root.children[0].position.x = dR(gv); M.byId.horq_a.root.children[1].position.x = dL(gv);
    M.byId.horq_b.root.position.x += dB(gv); M.byId.pin3_ec.root.position.x += dB(gv);
    M.byId.pin4_es.root.position.x += dR(gv); M.byId.pin5_es.root.position.x += dL(gv);
    [4, 5].forEach((i) => { const m = M.GE['m' + i], c = M.GE['c' + i], be = Math.atan2(c.z - m.z, c.y - m.y); M.byId['pin' + i + '_es'].root.children[0].rotation.x = oa; M.byId['pin' + i + '_ec'].root.children[0].rotation.x = be - (oa - be - Math.PI + Math.PI / c.Z) * (c.Z / m.Z); });
    return [sgCam, sg + '|g' + gv.toFixed(3) + '|a' + av.toFixed(3) + '|o' + oa.toFixed(3) + '#' + ps];
  }
  function seek(t, force, dry) {
    const st = state(t);
    let r = 0;
    if (st[1] !== sigC || force) { sigC = st[1]; renderer.shadowMap.needsUpdate = true; r |= 1; }
    if (st[0] !== sig3 || force) { sig3 = st[0]; r |= 1; }
    if (r && !dry) draw();
    const sh = hudApply(t);
    if (sh !== sigH || force) { sigH = sh; r |= 2; }
    return r;
  }

  const ready = (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => Promise.all(['700 74px "Barlow Condensed"', '600 29px "Barlow Condensed"', '400 31px "Barlow"', '600 31px "Barlow"', '500 24px "Barlow"'].map((f) => document.fonts.load(f)))).then(() => { seek(0, true); return true; });
  window.film = {
    seek, ready, FPS, total: TOTAL,
    scenes: scenes.map((s) => ({ id: s.id, t0: s.S.t0, t1: s.S.t1, a0: s.S.a0, dur: s.S.dur })),
    cards: cards.map((c) => ({ t0: r3(c.t0), t1: r3(c.t1), title: c.title, body: c.body ? 1 : 0, same: c.same })),
    events: EV.map((e) => Object.assign({}, e, { t: r3(e.t) })), camSeg, renderer, scene, camera, parts, key
  };
})();
