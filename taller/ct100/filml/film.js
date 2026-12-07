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
  const SAFE = V ? { cx: 540, cy: 790, hx: 480, hy: 500 } : { cx: 1300, cy: 540, hx: 572, hy: 498 };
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

  /* ---------- piezas ---------- */
  const stepOf = {};
  STEPS.forEach((s, i) => s.ids.forEach((id) => { stepOf[id] = i; }));
  const XR = new Set(M.XRAY);
  /* por dónde sale cada pieza en el banco (espacio del modelo, mm): lo de adentro sale por la derecha, las tapas por su lado */
  const X = (s) => [170 * s, 0, 0], UP = [0, 170, 0];
  const RM_STEP = {}, RM_ID = {};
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
    frente: [-0.12, 0.22, -1], atras: [-0.12, 0.26, 1], arriba: [-0.06, 1, -0.14],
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
      if (o.view !== false && list.length) camTo(ts - 0.1, framePose(list, installed, o.view || STEPS[k].v, { travel: 0.6, zmin: o.zmin, k: o.k }));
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
  function progAsm(k) { const f = []; for (let e = 0; e < M.STAGES.length; e++) { const idx = STEPS.map((s, i) => (s.e === e ? i : -1)).filter((i) => i >= 0); f.push(idx.filter((i) => i <= k).length / idx.length); } return f; }
  function card(t, c) { cards.push(Object.assign({ t0: t }, c)); }
  function stepCard(t, k, o) {
    const s = STEPS[k];
    card(t, Object.assign({ kick: 'Armado · ' + M.STAGES[s.e], title: s.t, body: s.d, bodyAuto: true, tq: s.tq, pa: 'Paso ' + (k + 1) + ' de ' + STEPS.length, pb: 'Etapa ' + (s.e + 1) + ' de ' + M.STAGES.length, pf: progAsm(k) }, o || {}));
  }
  const DNAMES = ['Parte superior', 'Culata', 'Cilindro y pistón', 'Lado izquierdo', 'Lado derecho', 'Cárter', 'Interior'];
  function dCard(t, n, c) {
    const f = []; for (let i = 0; i < 7; i++) f.push(i < n - 1 ? 1 : i === n - 1 ? (c.f === undefined ? 0.5 : c.f) : 0);
    card(t, Object.assign({ kick: 'Desarme · ' + DNAMES[n - 1], pa: 'Desarme', pb: 'Etapa ' + n + ' de 7', pf: f }, c));
  }

  /* ---------- mecanismo interno del freno trasero (didáctico: bandas, leva, resortes e indicador) ---------- */
  const BRK = (function () {
    const RA = M.K.RA, X0 = 50, XS = { x: X0 };
    const g = new T.Group(); engine.add(g);
    const SWAP = new T.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1); /* forma (x,y) -> modelo (z,y); extrusión -> x */
    const mats = [];
    const mat = (col, rough, metal, extra) => { const m = new T.MeshStandardMaterial(Object.assign({ color: col, roughness: rough, metalness: metal, transparent: true, side: T.DoubleSide, envMapIntensity: 0.5 }, extra || {})); mats.push(m); return m; };
    const sector = (r0, r1, a0, a1, depth) => {
      const s = new T.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath();
      const geo = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 });
      geo.applyMatrix4(SWAP); return geo;
    };
    const D2 = Math.PI / 180;
    const mDrum = mat(0x8d9399, 0.5, 0.9), mShoe = mat(0x6c7178, 0.45, 0.85), mLin = mat(0x3b2f27, 0.9, 0.05, { emissive: new T.Color(0xff6a00), emissiveIntensity: 0 });
    const mCam = mat(0xc9ccd0, 0.3, 0.95, { emissive: new T.Color(0xff7b00), emissiveIntensity: 0 }), mSpr = mat(0xd0d4d8, 0.35, 0.9, { emissive: new T.Color(0xff7b00), emissiveIntensity: 0 });
    const mPtr = mat(0xff9a1f, 0.4, 0.2, { emissive: new T.Color(0xff7b00), emissiveIntensity: 0.4 }), mOk = mat(0x39c46a, 0.6, 0.1, { emissive: new T.Color(0x1f8a44), emissiveIntensity: 0.5 }), mBad = mat(0xe0453a, 0.6, 0.1, { emissive: new T.Color(0x9c2018), emissiveIntensity: 0.5 });
    /* superficie de frenado de la campana (gira con la rueda, pero es lisa) */
    const drum = new T.Mesh(sector(56, 61, 0, Math.PI * 2, 14), mDrum); drum.position.set(X0 - 4, RA.y, RA.z); g.add(drum);
    /* bandas: pivote abajo (y = -40), leva arriba (y = +40) */
    const PV = -40;
    const shoe = (side) => {
      const pg = new T.Group(); pg.position.set(X0, RA.y + PV, RA.z); g.add(pg);
      const a0 = side > 0 ? -78 * D2 : 102 * D2, a1 = side > 0 ? 78 * D2 : 258 * D2;
      const parts3 = [[sector(46, 51, a0, a1, 10), mLin], [sector(42, 46, a0, a1, 10), mShoe], [sector(33, 42, a0 + 4 * D2, a1 - 4 * D2, 3), mShoe]];
      parts3.forEach(([geo, m], i) => { geo.translate(i === 2 ? 3.5 : 0, -PV, 0); const me = new T.Mesh(geo, m); pg.add(me); });
      return pg;
    };
    const sA = shoe(1), sB = shoe(-1);
    const pin = new T.Mesh(new T.CylinderGeometry(5, 5, 16, 20).rotateZ(Math.PI / 2), mCam); pin.position.set(X0 + 5, RA.y + PV, RA.z); g.add(pin);
    /* leva y eje (el indicador va en el mismo eje, por fuera del plato) */
    const camG = new T.Group(); camG.position.set(X0, RA.y + 41, RA.z); g.add(camG);
    const camM = new T.Mesh(new T.BoxGeometry(12, 7, 17), mCam); camM.position.x = 5; camG.add(camM);
    const shaft = new T.Mesh(new T.CylinderGeometry(4, 4, 26, 16).rotateZ(Math.PI / 2), mCam); shaft.position.x = 13; camG.add(shaft);
    const ptr = new T.Mesh(new T.BoxGeometry(3, 3, 24), mPtr); ptr.position.set(26, 0, 12); camG.add(ptr);
    /* marca de desgaste en el plato: verde = bandas buenas, rojo = cambiar */
    const markOk = new T.Mesh(sector(22, 28, -6 * D2, 66 * D2, 1.2), mOk), markBad = new T.Mesh(sector(22, 28, 66 * D2, 110 * D2, 1.2), mBad);
    [markOk, markBad].forEach((m) => { m.position.set(71.5, RA.y + 41, RA.z); g.add(m); });
    /* resortes: arriba (bajo la leva) y abajo (junto al pivote) */
    const spr = (y) => { const geo = M.G.spring(2.6, 0.8, 9, 26); geo.translate(0, -13, 0); geo.rotateX(Math.PI / 2); const m = new T.Mesh(geo, mSpr); m.position.set(X0 + 6, RA.y + y, RA.z); g.add(m); return m; };
    const spT = spr(26), spB = spr(-24);
    const inside = [drum, sA, sB, pin, camM, shaft, spT, spB];
    const outside = [ptr, markOk, markBad];
    engine.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(g);
    const boxIn = new T.Box3(); [drum].forEach((o) => boxIn.expandByObject(o));
    const boxOut = new T.Box3(); [markOk, markBad, ptr].forEach((o) => boxOut.expandByObject(o));
    const vis = new Track(0), visOut = new Track(0), brk = new Track(0), wear = new Track(0), hiS = new Track(0), hiC = new Track(0), hiL = new Track(0);
    function apply(t) {
      const v = vis.at(t), vo = visOut.at(t), b = brk.at(t), w = wear.at(t);
      inside.forEach((o) => { o.visible = v > 0.01; });
      outside.forEach((o) => { o.visible = vo > 0.01; });
      mats.forEach((m) => { m.opacity = 1; m.depthWrite = true; });
      [mDrum, mShoe, mLin, mCam, mSpr].forEach((m) => { m.opacity = v; });
      [mPtr, mOk, mBad].forEach((m) => { m.opacity = vo; });
      const open = Math.min(b, 1) * (1 - w * 0.0); /* bandas gastadas: la leva gira más para el mismo contacto */
      const dl = 0.052 * open;
      sA.rotation.x = dl; sB.rotation.x = -dl;
      camG.rotation.x = -(open * 38 + w * b * 52) * D2;
      spT.scale.z = 1 + open * 0.34; spB.scale.z = 1 + open * 0.06;
      mLin.emissiveIntensity = 0.9 * Math.max(0, (b - 0.75) / 0.25) * (1 - w) + 0.7 * hiS.at(t);
      mShoe.emissive = mShoe.emissive || new T.Color(0); 
      mCam.emissiveIntensity = 0.7 * hiC.at(t); mSpr.emissiveIntensity = 0.8 * hiL.at(t);
      return [v, vo, b, w, hiS.at(t), hiC.at(t), hiL.at(t)].map((x) => x.toFixed(3)).join(',');
    }
    return { g, box, boxIn, boxOut, vis, visOut, brk, wear, hiS, hiC, hiL, apply, tracks: [vis, visOut, brk, wear, hiS, hiC, hiL] };
  })();
  const fitB = (b, view, pad) => fitBoxes(b ? [b] : [BRK.box], view, pad || 1.1);
  const alphaTo = (id, t, v, d) => { if (M.byId[id]) M.byId[id].alpha.add(t, t + (d || 0.5), v, E.ioq); };

  /* ---------- plan de cada escena ---------- */
  const PLAN = {};
  const cardT = (t, kick, title, body) => card(t, { kick, title, body });
  const RUEDA = ['campana_tras', 'porta_bandas_tras', 'rin_tras', 'llanta_tras', 'eje_rueda_tras'];
  const FRENO_T = ['pedal_freno', 'varilla_freno', 'porta_bandas_tras'];
  const STORB = ['silenciador', 'cubierta_escape', 'multiple', 'reposapie_pasajero', 'amortiguadores', 'resortes_amort', 'tuercas_amort'];
  const hideObs = (t0, v) => STORB.forEach((id) => alphaTo(id, t0, v, 0.6));
  const SIDE = (az, el) => dirOf(az, el);
  const SPIN = {};
  /* abrir la campana: plato y campana se vuelven fantasma, aparece el mecanismo */
  const GHOST = [['sprocket', 0], ['cadena', 0], ['porta_sprocket', 0], ['brazo_oscilante', 0.18], ['tensores_cadena', 0.3], ['guardacadena', 0]];
  const openUp = (t) => { alphaTo('porta_bandas_tras', t, 0, 0.5); alphaTo('campana_tras', t, 0.22, 0.5); alphaTo('rin_tras', t, 0.35, 0.5); alphaTo('radios', t, 0.25, 0.5); GHOST.forEach(([id, v]) => alphaTo(id, t, v, 0.5)); BRK.vis.add(t + 0.15, t + 0.65, 1, E.ioq); EV.push({ k: 'xray', t, on: true }); };
  const closeUp = (t) => { alphaTo('porta_bandas_tras', t, 1, 0.5); alphaTo('campana_tras', t, 1, 0.5); alphaTo('rin_tras', t, 1, 0.5); alphaTo('radios', t, 1, 0.5); GHOST.forEach(([id]) => alphaTo(id, t, 1, 0.5)); BRK.vis.add(t, t + 0.4, 0, E.ioq); EV.push({ k: 'xray', t, on: false }); };
  const press = (t, d, to) => { BRK.brk.add(t, t + (d || 0.7), to === undefined ? 1 : to, E.ioq); EV.push({ k: 'in', t: t + (d || 0.7) - 0.05 }); };
  const hi = (tr, t, hold) => { tr.add(t, t + 0.25, 1, E.out).add(t + hold, t + hold + 0.3, 0, E.ioq); EV.push({ k: 'hit', t }); mark(t + hold + 0.3); };

  PLAN.s00 = function (S) {
    const x = S.mk('x'), y = S.mk('y');
    hideObs(S.t0, 0); STORB.forEach((id) => { if (M.byId[id]) M.byId[id].alpha.add(S.t0, S.t0 + 0.001, 0); });
    camTo(S.t0, fitIds(ALL, SIDE(70, 0.2), 1.06));
    fade.add(S.t0 + 0.05, S.t0 + 0.6, 0, E.ioq);
    ttl.add(S.t0 + 0.4, S.t0 + 0.9, 1, E.out).add(x - 0.6, x - 0.2, 0, E.ioq);
    hud.add(x - 0.2, x + 0.2, 1, E.out);
    camTo(S.a0 + 1.2, fitIds(RUEDA.concat(['pedal_freno']), SIDE(80, 0.18), 1.1), 2.6);
    flash(S.a0 + 2.6, ['pedal_freno', 'varilla_freno'], 1.6);
    camTo(x - 0.1, fitIds(['porta_bandas_tras', 'campana_tras'], SIDE(84, 0.12), 1.5), 1.1);
    flash(x + 0.1, ['porta_bandas_tras'], 1.6);
    cardT(x, 'Freno de tambor', '¿Frena cada vez menos?', 'Casi siempre es un freno que pide ajuste.');
    openUp(y - 0.3);
    camTo(y - 0.2, fitB(BRK.boxIn, SIDE(86, 0.1), 1.25), 1.2);
    press(y + 0.9, 0.6); press(y + 2.0, 0.5, 0);
    cardT(y, 'Freno de tambor', 'La respuesta está adentro', 'Adentro de la campana de la rueda.');
    SPIN.s00 = 1100;
  };
  PLAN.s01 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c');
    closeUp(S.t0 + 0.1);
    camTo(a, fitIds(ALL, SIDE(55, 0.22), 1.06), 1.3);
    flash(a + 0.5, ['campana_del', 'porta_bandas_del', 'campana_tras', 'porta_bandas_tras'], 2.2);
    cardT(a, 'Boxer CT100', 'Tambor adelante y atrás', 'De 110 mm, según la ficha técnica de Bajaj.');
    camTo(b - 0.1, fitIds(['campana_tras', 'rin_tras'], SIDE(100, 0.2), 1.15), 1.1);
    flash(b, ['campana_tras'], 1.8); cardT(b, 'Por fuera', 'La campana', 'Va en la rueda y gira con ella.');
    camTo(c - 0.1, fitIds(['porta_bandas_tras', 'campana_tras'], SIDE(82, 0.18), 1.4), 1.0);
    flash(c, ['porta_bandas_tras'], 1.8); cardT(c, 'Por fuera', 'El plato porta bandas', 'No gira: sostiene las bandas y la leva.');
    SPIN.s01 = 900;
  };
  PLAN.s02 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c');
    openUp(S.t0 + 0.05);
    camTo(a - 0.2, fitB(BRK.boxIn, SIDE(88, 0.06), 1.18), 1.1);
    hi(BRK.hiS, a + 0.2, 2.0); cardT(a, 'Adentro', 'Dos bandas', 'En forma de media luna, con su material de fricción.');
    camTo(b - 0.1, fitB(BRK.boxIn, SIDE(80, 0.3), 1.05), 1.0);
    hi(BRK.hiC, b, 1.8); cardT(b, 'Adentro', 'La leva', 'Entre las puntas de las dos bandas.');
    camTo(c - 0.1, fitB(BRK.boxIn, SIDE(95, -0.05), 1.15), 1.0);
    hi(BRK.hiL, c, 2.0); cardT(c, 'Adentro', 'Dos resortes', 'Mantienen las bandas recogidas.');
    SPIN.s02 = 500;
  };
  PLAN.s03 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c');
    camTo(a - 0.2, fitIds(RUEDA.concat(['pedal_freno', 'varilla_freno']), SIDE(78, 0.15), 1.08), 1.1);
    flash(a + 0.2, ['pedal_freno'], 1.4); flash(a + 1.6, ['varilla_freno'], 1.6);
    cardT(a, 'Al frenar', 'Pisas el pedal', 'La varilla hala la palanca y gira la leva.');
    camTo(b - 0.3, fitB(BRK.boxIn, SIDE(87, 0.08), 1.12), 1.0);
    press(b, 1.0); hi(BRK.hiC, b, 1.0);
    cardT(b, 'Al frenar', 'La leva abre las bandas', 'Las empuja hacia afuera.');
    camTo(c - 0.2, fitB(BRK.boxIn, SIDE(84, 0.14), 1.02), 1.3);
    cardT(c, 'Al frenar', 'Fricción contra la campana', 'Eso es lo que frena la rueda.');
    SPIN.s03 = 160;
  };
  PLAN.s04 = function (S) {
    const a = S.mk('a'), b = S.mk('b');
    camTo(a - 0.1, fitB(BRK.boxIn, SIDE(92, 0.1), 1.14), 1.0);
    press(a + 0.3, 0.8, 0); hi(BRK.hiL, a + 0.4, 2.2);
    cardT(a, 'Al soltar', 'Los resortes las recogen', 'Las bandas se despegan de la campana.');
    closeUp(b - 0.2);
    camTo(b - 0.2, fitIds(['campana_tras', 'rin_tras', 'llanta_tras'], SIDE(70, 0.2), 1.08), 1.2);
    cardT(b, 'Al soltar', 'Rueda libre', 'Vuelve a girar sin frenar.');
    SPIN.s04 = 1100;
  };
  PLAN.s05 = function (S) {
    const a = S.mk('a'), b = S.mk('b');
    camTo(a - 0.1, fitIds(['varilla_torque', 'porta_bandas_tras'], SIDE(70, 0.05), 1.25), 1.1);
    flash(a + 0.2, ['varilla_torque'], 2.6);
    cardT(a, 'Varilla de torque', 'Sujeta el plato', 'Va del plato porta bandas al brazo oscilante.');
    flash(b, ['porta_bandas_tras'], 2.2);
    cardT(b, 'Varilla de torque', 'Sin ella, el plato gira', 'Giraría con la rueda en vez de frenarla.');
    SPIN.s05 = 800;
  };
  PLAN.s06 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c');
    camTo(a - 0.1, fitIds(['pedal_freno', 'varilla_freno', 'reposapie'], SIDE(60, 0.25), 1.3), 1.0);
    flash(a + 0.3, ['pedal_freno'], 2.6);
    cardT(a, 'Con el uso', 'El pedal baja cada vez más', 'Las bandas se gastan y hay más recorrido.');
    camTo(b - 0.1, fitIds(['varilla_freno', 'porta_bandas_tras'], SIDE(78, 0.3), 1.3), 1.0);
    flash(b, ['varilla_freno'], 2.6);
    cardT(b, 'Ajuste atrás', 'Tuerca de ajuste', 'En la punta de la varilla, junto a la palanca.');
    camTo(c - 0.2, fitIds(['campana_del', 'porta_bandas_del', 'rin_del'], SIDE(70, 0.2), 1.2), 1.2);
    flash(c + 0.1, ['porta_bandas_del', 'campana_del'], 2.0);
    cardT(c, 'Ajuste adelante', 'Ajustador del cable', 'El freno delantero se acciona por cable.');
    SPIN.s06 = 700;
  };
  PLAN.s07 = function (S) {
    const a = S.mk('a'), b = S.mk('b');
    camTo(a - 0.2, fitIds(['pedal_freno', 'varilla_freno', 'porta_bandas_tras'], SIDE(72, 0.2), 1.15), 1.2);
    flash(a + 0.3, ['pedal_freno'], 2.4);
    cardT(a, 'Ajuste', 'Un poco de juego', 'El pedal baja un poco antes de empezar a frenar.');
    camTo(b - 0.2, fitIds(['campana_tras', 'rin_tras', 'llanta_tras'], SIDE(88, 0.12), 1.05), 1.2);
    flash(b + 0.2, ['llanta_tras', 'rin_tras'], 2.0);
    cardT(b, 'Prueba', 'La rueda gira libre', 'Sin rozar. Si roza, quedó muy apretado.');
    SPIN.s07 = 1300;
  };
  PLAN.s08 = function (S) {
    const a = S.mk('a'), b = S.mk('b');
    BRK.visOut.add(a - 0.4, a + 0.1, 1, E.ioq);
    camTo(a - 0.3, fitB(BRK.boxOut, SIDE(86, 0.22), 3.2), 1.1);
    hi(BRK.hiC, a + 0.1, 0.2);
    press(a + 0.9, 0.7); press(a + 2.1, 0.5, 0);
    cardT(a, 'Indicador de desgaste', 'Junto a la leva', 'Al frenar, la flecha debe quedar en su marca.');
    BRK.wear.add(b - 0.05, b, 1);
    press(b + 0.2, 0.9); press(b + 3.2, 0.6, 0);
    cardT(b, 'Indicador de desgaste', 'Fuera de la marca: cambio', 'Las bandas ya están gastadas.');
    EV.push({ k: 'ban', t: b + 1.0 });
    SPIN.s08 = 400;
  };
  PLAN.s09 = function (S) {
    const a = S.mk('a'), b = S.mk('b');
    BRK.visOut.add(S.t0, S.t0 + 0.4, 0, E.ioq); BRK.wear.add(S.t0 + 0.4, S.t0 + 0.41, 0);
    const p1 = fitIds(ALL, dirOf(60, 0.22), 1.08), p2 = fitIds(ALL, dirOf(130, 0.3), 1.08);
    camTo(a - 0.3, p1, 0.8);
    camTo(a + 0.6, p2, b + 3.5 - a, { abs: true, ease: E.ioq });
    cardT(a, 'Freno de tambor', 'Así frena tu Boxer', 'Pedal, varilla, leva, bandas y campana.');
    cardT(b, 'Ármala tú', 'Boxer CT100 en 3D', 'heison-debeloper.github.io/boxer-ct100');
    hideObs(b + 3.6, 1);
    hud.add(b + 3.6, b + 4.0, 0, E.ioq);
    endc.add(b + 4.1, b + 4.7, 1, E.out);
    mark(b + 8.5);
    SPIN.s09 = 900;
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
  const LEAD = { s00: 0.6 }, TAIL = { s09: 2.2, s03: 0.9, s08: 1.2 };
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

  /* giro continuo de la rueda: velocidad constante por escena, sin pausas entre escenas */
  (function () { let acc = 0; scenes.forEach((s) => { const r = SPIN[s.id] || 900, d = s.S.t1 - s.S.t0; acc += r * d; th.s.push({ t0: s.S.t0, t1: s.S.t1, to: acc, ease: E.lin, quiet: s.id !== 's00' && s.id !== 's04' && s.id !== 's07' }); }); })();
  parts.forEach((p) => { p.off.done(); p.alpha.done(); p.glow.done(); });
  [th, xr, fade, scrim, ban, ttl, endc, hud, boomEx].concat(BRK.tracks).forEach((k) => k.done());
  camSeg.sort((a, b) => a.t0 - b.t0);
  th.s.forEach((g) => { if (!g.quiet && Math.abs(g.to - g.from) > 1) EV.push({ k: 'spin', t: g.t0, d: g.t1 - g.t0, deg: Math.abs(g.to - g.from) }); });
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
  const PUNCH = EV.filter((e) => e.k === 'hit' || e.k === 'ban').map((e) => e.t), SHAKE = EV.filter((e) => e.k === 'in').map((e) => e.t);

  /* ---------- rótulos ---------- */
  const el = { hud: $('#hud'), card: $('#card'), kick: $('#kick'), ttl: $('#ttl'), tq: $('#tq'), tqT: $('#tqT'), body: $('#body'), prog: $('#prog'), progA: $('#progA'), progB: $('#progB'), segs: $('#segs'), scrim: $('#scrim'), ban: $('#banner'), banS: $('#banS'), banT: $('#banT'), banD: $('#banD'), title: $('#title'), endc: $('#endc'), fade: $('#fade') };
  for (let i = 0; i < M.STAGES.length; i++) { const s = document.createElement('i'); s.appendChild(document.createElement('u')); el.segs.appendChild(s); }
  let curCard = -2, curBan = -1;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  function hudApply(t) {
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
    return [k, a, dy, hv, sv, bv, bi, tv, ev, fv].join('|');
  }

  /* ---------- estado en el instante t ---------- */
  let sig3 = '', sigC = '', sigH = '', lastBoom = null;
  const D = Math.PI / 180;
  function state(t) {
    const P0 = poseAt(t);
    const P = Object.assign({}, P0);
    if (DYN) {
      P.az += 0.035 * Math.sin(t * 2 * Math.PI / 13); P.el += 0.014 * Math.sin(t * 2 * Math.PI / 9.5);
      let k = 0;
      for (const tp of PUNCH) { const u = t - tp; if (u < 0) break; if (u < 2.2) k = Math.max(k, u < 0.3 ? E.out(u / 0.3) : 1 - E.io((u - 0.3) / 1.9)); }
      P.dist *= 1 - 0.075 * k;
      let sh = 0;
      for (const ts of SHAKE) { const u = t - ts; if (u < 0) break; if (u < 0.28) sh += Math.exp(-u / 0.07); }
      if (sh) { sh = Math.min(sh, 1.6) * 0.0045; P.az += sh * Math.sin(t * 97); P.el += sh * 0.7 * Math.sin(t * 131 + 1); }
    }
    applyCam(P);
    const bsig = BRK.apply(t);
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
    const sg = thv.toFixed(3) + (locked ? 'L' : '') + '|' + xv.toFixed(3) + '|' + (inBoom ? 'B' + bx.toFixed(4) : '') + '|' + bsig;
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
    return [sgCam, sg + '#' + ps];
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
