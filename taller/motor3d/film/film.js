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
  const PLAN = {
    s00(S) {
      const AZ = [118, 168, 232];
      const ps = AZ.map((a, i) => { const p = fitIds(ALL, dirOf(a, 0.24 + 0.03 * i), 1.06); p.az = (a * Math.PI) / 180; return p; });
      const dm = Math.max(ps[0].dist, ps[1].dist, ps[2].dist);
      ps.forEach((p) => { p.dist = dm; });
      camTo(S.t0, ps[0]);
      fade.add(S.t0 + 0.1, S.t0 + 0.9, 0, E.ioq);
      const x = S.mk('x'), y = S.mk('y');
      camTo(S.t0 + 0.05, ps[1], 6.6, { abs: true, ease: E.ioq });
      camTo(x - 0.45, ps[2], y + 4.2 - (x - 0.45), { abs: true, ease: E.ioq });
      ttl.add(S.t0 + 0.7, S.t0 + 1.3, 1, E.out).add(x - 0.75, x - 0.3, 0, E.ioq);
      xray(x - 0.25, true, 0.6);
      spin(x - 0.1, y + 4.1, 1680, E.ioq);
      card(x - 0.1, { kick: 'Por dentro', title: 'Así trabaja', body: 'Cigüeñal, balanceador, clutch, caja de cinco cambios y distribución por cadenilla.' });
      xray(y + 3.3, false, 0.7);
      card(y + 0.05, { kick: 'En este video', title: 'Desarme y armado completo', body: 'Paso a paso, con el orden de taller y sus aprietes.' });
      hud.add(x - 0.3, x + 0.1, 1, E.out);
      mark(y + 4.3);
    },
    s01(S) {
      banner(S.t0 + 0.1, S.a0 - 0.15, 'Primera parte', 'Desarme', 'Siete etapas, de arriba hacia abajo');
      const a = S.mk('a'), b = S.mk('b'), c = S.mk('c');
      camTo(S.a0 - 0.6, framePose(['tapon_drenaje', 'aran_drenaje'], installed, 'izqAbajo', { zmin: 0.72 }));
      flash(S.a0 + 1.6, ['tapon_drenaje', 'aran_drenaje'], 2.2);
      card(S.a0 - 0.2, { kick: 'Desarme · Preparación', title: 'Antes de empezar', body: 'Drena el aceite y lava el motor por fuera.', pa: 'Desarme', pb: 'Preparación', pf: [0, 0, 0, 0, 0, 0, 0] });
      rm(a, [49], { view: 'izqFrente', zmin: 0.7 });
      card(a, { kick: 'Desarme · Preparación', title: 'Tapones de la cubierta de la volante', body: 'El central da acceso al cigüeñal. El pequeño deja ver la marca de tiempo.', pa: 'Desarme', pb: 'Preparación', pf: [0, 0, 0, 0, 0, 0, 0] });
      camTo(b - 0.2, fitIds(ALL, 'izq', 1.03));
      xray(b - 0.1, true);
      spin(b + 0.3, b + 5.0, 2160, E.out);
      card(b, { kick: 'Desarme · Preparación', title: 'Punto muerto superior de compresión', body: 'Gira el cigüeñal hasta la «T» de la volante: las dos válvulas quedan cerradas.', pa: 'Desarme', pb: 'Preparación', pf: [0, 0, 0, 0, 0, 0, 0] });
      xray(c - 0.4, false);
      camTo(c - 0.3, fitIds(ALL, 'frenteIzq', 1.03));
      card(c, { kick: 'Desarme · Preparación', title: 'Bandejas marcadas', body: 'Cada tornillo vuelve al sitio de donde salió.', pa: 'Desarme', pb: 'Preparación', pf: [0, 0, 0, 0, 0, 0, 0] });
    },
    s02(S) {
      const v = 'izqArriba';
      dCard(S.t0 + 0.15, 1, { title: 'Empezamos por arriba', f: 0.15 });
      camTo(S.t0 + 0.1, framePose(stepIds([48, 47, 46, 45]), installed, v, { zmin: 0.74 }));
      rm(S.mk('a'), [48], { view: v, zmin: 0.74 }); dCard(S.mk('a'), 1, { title: 'Bujía', f: 0.3 });
      rm(S.mk('b'), [47], { view: v, zmin: 0.74 }); dCard(S.mk('b'), 1, { title: 'Múltiple de admisión', f: 0.45 });
      rm(S.mk('c'), [46, 45], { view: v, zmin: 0.74 }); dCard(S.mk('c'), 1, { title: 'Tapa de culata', f: 0.6 });
      rm(S.mk('d'), [43], { view: 'atrasIzq', zmin: 0.7 }); dCard(S.mk('d'), 1, { title: 'Tensor de la cadenilla', f: 0.8 });
      const e = S.mk('e');
      xray(e - 0.35, true, 0.4);
      lock.push(e + 0.3);
      rm(e + 0.1, [42], { view: 'izqFrente', zmin: 0.66 });
      dCard(e, 1, { title: 'Piñón del eje de levas', body: 'Amarra la cadenilla con un alambre para que no caiga dentro del motor.', f: 1 });
      xray(e + 4.6, false, 0.6);
    },
    s03(S) {
      dCard(S.t0 + 0.15, 2, { title: 'Ahora la culata', f: 0.1 });
      rm(S.mk('a'), [41], { view: 'frenteIzq', zmin: 0.72 }); dCard(S.mk('a'), 2, { title: 'Tornillos largos 6x105', body: 'Los dos del lado de la cadenilla salen primero.', f: 0.25 });
      rm(S.mk('b'), [40], { view: 'arribaIzq', zmin: 0.7 }); dCard(S.mk('b'), 2, { title: 'Tuercas de culata', body: 'Se aflojan en cruz y de a poco, para no torcer la culata.', f: 0.45 });
      rm(S.mk('c'), [39], { view: 'arribaIzq', zmin: 0.7 }); dCard(S.mk('c'), 2, { title: 'Soporte de balancines', f: 0.6 });
      rm(S.mk('d'), [38], { view: 'arribaIzq', zmin: 0.7 }); dCard(S.mk('d'), 2, { title: 'Eje de levas', f: 0.8 });
      rm(S.mk('e'), [37], { view: 'frenteIzq', zmin: 0.72 }); dCard(S.mk('e'), 2, { title: 'Culata con sus válvulas', f: 1 });
    },
    s04(S) {
      const a = S.a0 + 0.25;
      rm(a, [36, 35], { view: 'frenteIzq', zmin: 0.72, gap: 0.5 });
      dCard(a - 0.1, 3, { title: 'Cilindro', body: 'Sube derecho, sin girarlo. Tapa enseguida la boca del cárter con un trapo limpio.', f: 0.4 });
      rm(S.mk('b'), [34], { view: 'frenteIzq', zmin: 0.6 }); dCard(S.mk('b'), 3, { title: 'Seguro y pasador', f: 0.7 });
      rm(S.mk('c'), [33], { view: 'frenteIzq', zmin: 0.6 }); dCard(S.mk('c'), 3, { title: 'Pistón', f: 1 });
    },
    s05(S) {
      dCard(S.t0 + 0.15, 4, { title: 'Lado izquierdo', f: 0.08 });
      camTo(S.t0 + 0.1, framePose(stepIds([50, 32]), installed, 'atrasIzq', { zmin: 0.74 }));
      rm(S.mk('a'), [50, 32], { view: 'atrasIzq', zmin: 0.74 }); dCard(S.mk('a'), 4, { title: 'Cubierta de la cadena y piñón de salida', f: 0.2 });
      rm(S.mk('b'), [31, 30], { view: 'izqFrente', zmin: 0.8 }); dCard(S.mk('b'), 4, { title: 'Cubierta de la volante', body: 'Trae por dentro el plato de bobinas.', f: 0.4 });
      rm(S.mk('c'), [29], { view: 'frenteIzq', zmin: 0.74 }); dCard(S.mk('c'), 4, { title: 'Motor de arranque', f: 0.55 });
      rm(S.mk('d'), [28], { view: 'izqFrente', zmin: 0.7 }); dCard(S.mk('d'), 4, { title: 'Volante', body: 'Va montada en un cono: se saca con su extractor, nunca a golpes.', f: 0.7 });
      rm(S.mk('e'), [27], { view: 'izqFrente', zmin: 0.7 }); dCard(S.mk('e'), 4, { title: 'Piñones de arranque', f: 0.85 });
      rm(S.mk('f'), [26], { view: 'izqFrente', zmin: 0.8 }); dCard(S.mk('f'), 4, { title: 'Cadenilla y guía', f: 1 });
    },
    s06(S) {
      dCard(S.t0 + 0.15, 5, { title: 'Lado derecho', f: 0.06 });
      camTo(S.t0 + 0.1, framePose(stepIds([25, 24]), installed, 'derFrente', { zmin: 0.85 }));
      rm(S.mk('a'), [25, 24], { view: 'derFrente', zmin: 0.85 }); dCard(S.mk('a'), 5, { title: 'Cubierta del clutch', f: 0.15 });
      rm(S.mk('b'), [23, 22], { view: 'derAtras', zmin: 0.66 }); dCard(S.mk('b'), 5, { title: 'Resortes del clutch', body: 'Los cuatro tornillos se aflojan en cruz.', f: 0.3 });
      rm(S.mk('c'), [21, 20, 19], { view: 'derAtras', zmin: 0.66, gap: 0.6 }); dCard(S.mk('c'), 5, { title: 'Discos y coronas', body: 'Con la tuerca central afuera.', f: 0.45 });
      rm(S.mk('d'), [18, 17], { view: 'derFrente', zmin: 0.62, gap: 0.7 }); dCard(S.mk('d'), 5, { title: 'Filtro centrífugo y piñón primario', body: 'La tuerca ranurada se suelta con la copa torre.', f: 0.6 });
      rm(S.mk('e'), [16], { view: 'derFrente', zmin: 0.62 }); dCard(S.mk('e'), 5, { title: 'Piñones del balanceador', f: 0.75 });
      rm(S.mk('f'), [15], { view: 'derFrente', zmin: 0.62 }); dCard(S.mk('f'), 5, { title: 'Bomba de aceite', f: 0.85 });
      rm(S.mk('g'), [14, 13, 12], { view: 'derAtras', zmin: 0.62, gap: 0.5 }); dCard(S.mk('g'), 5, { title: 'Mecanismo de cambios', body: 'Eje de cambios, leva de tope y estrella.', f: 1 });
    },
    s07(S) {
      dCard(S.t0 + 0.15, 6, { title: 'Abrir el cárter', f: 0.1 });
      rm(S.mk('a'), [11], { view: 'izqAbajo', zmin: 0.8 }); dCard(S.mk('a'), 6, { title: 'Sensor de cambios y accesorios', f: 0.3 });
      rm(S.mk('b'), [10], { view: 'izqFrente', zmin: 0.9 }); dCard(S.mk('b'), 6, { title: 'Tornillos de las carcasas', body: 'Si queda uno solo, la carcasa no abre.', f: 0.6 });
      rm(S.mk('c'), [9, 8], { view: 'derArriba', zmin: 0.9, gap: 0 }); dCard(S.mk('c'), 6, { title: 'Carcasa derecha', body: 'Golpes suaves con mazo de goma. Nada de destornilladores entre las caras.', f: 1 });
    },
    s08(S) {
      const v = 'derArriba';
      dCard(S.t0 + 0.15, 7, { title: 'Motor abierto', f: 0.1 });
      camTo(S.t0 + 0.1, framePose(stepIds([7, 6, 5, 4, 3, 2]), installed, v, { zmin: 0.9, travel: 0.4 }));
      rm(S.mk('a'), [7], { view: false }); dCard(S.mk('a'), 7, { title: 'Horquillas y sus ejes', f: 0.25 });
      rm(S.mk('b'), [6], { view: false }); dCard(S.mk('b'), 7, { title: 'Tambor selector', f: 0.4 });
      rm(S.mk('c'), [5, 4], { view: false, gap: 0 }); dCard(S.mk('c'), 7, { title: 'Ejes de la caja', body: 'Salen los dos juntos.', f: 0.6 });
      rm(S.mk('d'), [3], { view: false }); dCard(S.mk('d'), 7, { title: 'Eje balanceador', f: 0.8 });
      rm(S.mk('e'), [2], { view: false }); dCard(S.mk('e'), 7, { title: 'Cigüeñal', f: 1 });
      /* todo sobre el banco: vista separada de las piezas */
      const f = S.mk('f');
      fade.add(f - 0.4, f - 0.05, 1, E.ioq).add(f, f + 0.45, 0, E.ioq);
      S.boom0 = f - 0.03;
      card(f, { kick: 'Todo en el banco', title: 'Antes de armar', body: 'Limpia cada pieza, mide lo que tiene desgaste y cambia por nuevos los empaques, los retenes y los seguros.', pa: 'Desarme completo', pb: '', pf: [1, 1, 1, 1, 1, 1, 1] });
      mark(f + 0.5);
    },
    s09(S) {
      const prev = S.prev;
      /* separador: se oscurece la vista separada, entra el rótulo y vuelve el banco vacío */
      banner(S.t0 - 0.45, S.a0 - 0.2, 'Segunda parte', 'Armado', STEPS.length + ' pasos en 7 etapas', 1);
      boom.push([prev.boom0, S.t0 + 0.2]);
      parts.forEach((p) => { if (installed.has(p.id)) p.alpha.add(prev.boom0, prev.boom0, 0); });
      installed.clear();
      /* vista separada casi de frente: el despiece llena el cuadro como una cruz */
      camTo(prev.boom0, fitBoxes(parts.map((p) => p.hb.clone().translate(new T.Vector3(p.exV.x, p.exV.y, -p.exV.z))), [-0.34, 0.22, -0.91], 1.03), 0.001);
      boomEx.add(prev.boom0 - 0.001, prev.boom0 - 0.001, 0.8).add(prev.boom0, prev.boom0 + 2.2, 1, E.out);
      camTo(S.t0 + 0.2, framePose(STEPS[0].ids.concat(STEPS[1].ids, STEPS[2].ids), null, 'derArriba', { travel: 0.6 }), 0.001);
      add(S.a0 + 0.15, [0], { view: 'derArriba', zmin: 1 });
      add(S.mk('b'), [1], { view: 'derArriba' });
      add(S.mk('c'), [2], { view: 'derArriba' });
      add(S.mk('d'), [3], { view: 'derArriba' });
      add(S.mk('e'), [4, 5], { view: 'derArriba', gap: 2.1 });
      add(S.mk('f'), [6], { view: 'derArriba' });
      add(S.mk('g'), [7], { view: 'derArriba' });
    },
    s10(S) {
      card(S.a0 - 0.1, { kick: 'Armado · ' + M.STAGES[1], title: 'Antes de cerrar', body: 'Caras de unión limpias y los 2 pines guía en su sitio.', pa: 'Paso 9 de ' + STEPS.length, pb: 'Etapa 2 de 7', pf: progAsm(7) });
      add(S.a0 + 2.3, [9], { ids: ['pin_guia_carc'], view: 'derArriba', card: false, hold: 2.2 });
      const a = S.mk('a');
      add(a, [8], { view: 'derArriba', zmin: 0.9, card: false });
      stepCard(a, 9, { title: 'Cerrar las carcasas', body: 'La carcasa derecha lleva sus tres rodamientos asentados a fondo. Baja derecha, sin forzar: si no asienta, algo quedó mal adentro.', bodyAuto: false });
      add(a + 1.3, [9], { view: 'derArriba', zmin: 0.9, card: false });
      add(S.mk('b'), [10], { view: 'izqFrente', zmin: 0.9 });
      add(S.mk('c') + 2.6, [11], { view: 'izqAbajo', zmin: 0.85 });
    },
    s11(S) {
      const sc = { title: 'Mecanismo de cambios', body: 'Estrella, leva de tope con su resorte y eje de cambios. Prueba otra vez las 5 marchas.', bodyAuto: false, tq: 'Tornillos M6: 10 N·m' };
      camTo(S.t0 + 0.2, framePose(stepIds([12, 13, 14]), installed, 'derAtras', { travel: 0.6, zmin: 0.66 }));
      card(S.a0, Object.assign({ kick: 'Armado · ' + M.STAGES[2], pa: 'Paso 13 de ' + STEPS.length, pb: 'Etapa 3 de 7', pf: progAsm(11) }, sc));
      add(S.mk('a'), [12], { view: 'derAtras', zmin: 0.66, cardOpt: sc });
      add(S.mk('b') + 0.25, [13], { view: 'derAtras', zmin: 0.66, cardOpt: sc });
      add(S.mk('c'), [14], { view: 'derAtras', zmin: 0.66, cardOpt: sc });
      add(S.mk('d'), [15], { view: 'derFrente', zmin: 0.62 });
      add(S.mk('e'), [16], { view: 'derFrente', zmin: 0.6, cardOpt: { tq: 'Tuerca del balanceador: sin dato confirmado' } });
      add(S.mk('f'), [17], { view: 'derFrente', zmin: 0.6 });
      add(S.mk('g'), [18], { view: 'derFrente', zmin: 0.6 });
    },
    s12(S) {
      camTo(S.t0 + 0.2, framePose(stepIds([19, 20]), installed, 'derAtras', { travel: 0.7, zmin: 0.66 }));
      add(S.mk('a'), [19], { view: 'derAtras', zmin: 0.66 });
      add(S.mk('b'), [20], { view: 'derAtras', zmin: 0.66 });
      add(S.mk('c'), [21], { view: 'derAtras', zmin: 0.66 });
      add(S.mk('d'), [22], { view: 'derAtras', zmin: 0.66 });
      add(S.mk('e'), [23], { view: 'derAtras', zmin: 0.66 });
      add(S.mk('f'), [24, 25], { view: 'derFrente', zmin: 0.9, gap: 1.5 });
    },
    s13(S) {
      camTo(S.t0 + 0.2, framePose(stepIds([26, 27]), installed, 'izqFrente', { travel: 0.7, zmin: 0.8 }));
      add(S.mk('a'), [26], { view: 'izqFrente', zmin: 0.8 });
      add(S.mk('b') + 0.2, [27], { view: 'izqFrente', zmin: 0.7 });
      add(S.mk('c') + 0.4, [28], { view: 'izqFrente', zmin: 0.7 });
      add(S.mk('d'), [29], { view: 'frenteIzq', zmin: 0.74 });
      stepCard(S.mk('e'), 31, { title: 'Cubierta de la volante con el plato de bobinas', body: '', bodyAuto: false, tq: 'Tornillos de la cubierta: 10 N·m, en cruz' });
      add(S.mk('e'), [30, 31], { view: 'izqFrente', zmin: 0.85, gap: 1.25, card: false });
      add(S.mk('f') + 0.6, [32], { view: 'atrasIzq', zmin: 0.72 });
    },
    s14(S) {
      add(S.a0 + 0.2, [33], { view: 'frenteIzq', zmin: 0.6, cardOpt: { body: 'Anillos con la marca hacia arriba y las puntas desfasadas unos 120°. Respeta la marca de la cabeza del pistón.' } });
      add(S.mk('b'), [34], { view: 'frenteIzq', zmin: 0.6 });
      add(S.mk('c'), [35], { view: 'frenteIzq', zmin: 0.66 });
      add(S.mk('d'), [36], { view: 'frenteIzq', zmin: 0.72 });
    },
    s15(S) {
      add(S.a0 + 0.2, [37], { view: 'frenteIzq', zmin: 0.72 });
      add(S.mk('b'), [38], { view: 'arribaIzq', zmin: 0.7 });
      add(S.mk('c') + 0.2, [39], { view: 'arribaIzq', zmin: 0.7 });
      add(S.mk('d') + 0.3, [40], { view: 'arribaIzq', zmin: 0.7 });
      add(S.mk('e'), [41], { view: 'frenteIzq', zmin: 0.72 });
    },
    s16(S) {
      const s42 = STEPS[42];
      const b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e');
      const kp = { kick: 'Armado · ' + M.STAGES[6], pa: 'Paso 43 de ' + STEPS.length, pb: 'Etapa 7 de 7', pf: progAsm(41) };
      camTo(S.a0 - 0.3, fitIds([...installed], 'izq', 1.03));
      xray(S.a0 + 0.1, true, 0.6);
      card(S.a0, Object.assign({ title: 'Poner el motor en tiempo', body: 'Es el paso más delicado del armado.' }, kp));
      /* gira acelerando y se detiene suave en la «T»; el eje de levas sigue quieto porque aún no tiene piñón */
      const d1 = b + 0.3 - (S.a0 + 0.9), d2 = 4.1;
      spin(S.a0 + 0.9, b + 0.3, 2160 + (720 * d1) / (d1 + d2), E.inn);
      spin(b + 0.3, b + 0.3 + d2, 2160 + 720, E.out);
      card(b, Object.assign({ title: 'Hasta la «T» de la volante', body: 'Gira el cigüeñal en sentido antihorario y detente cuando la «T» quede en su marca.' }, kp));
      add(c + 0.5, [42], { view: 'izqFrente', zmin: 0.62, cardOpt: { title: 'Piñón del eje de levas', body: 'Se monta en la cadenilla con sus dos rayas laterales alineadas, a ras del borde de la culata.', bodyAuto: false }, hold: 3.2 });
      S.unlock = c + 0.5 + 0.9;
      add(d, [43], { view: 'izqAtrasArriba', zmin: 0.66, cardOpt: { body: 'Entra recogido, con empaque nuevo, y se libera al final.', bodyAuto: false } });
      camTo(e + 0.5, fitIds([...installed], 'izq', 1.03));
      spin(e + 1.3, e + 5.5, 2160 + 720 + 1440, E.io);
      card(e + 0.6, Object.assign({ title: 'Dos vueltas completas a mano', body: 'Después revisa otra vez la «T» de la volante y las rayas del piñón.' }, kp, { pa: 'Paso 44 de ' + STEPS.length, pf: progAsm(43) }));
      xray(e + 5.8, false, 0.6);
      mark(e + 6.5);
    },
    s17(S) {
      camTo(S.a0 - 0.3, framePose(['balancines', 'soporte_bal'], installed, 'arribaIzq', { zmin: 0.66 }));
      flash(S.a0 + 0.3, ['balancines'], 8.5);
      stepCard(S.a0, 44, { body: 'En frío y en PMS de compresión. Admisión: 0,05 a 0,08 mm. Escape: 0,08 a 0,12 mm. Vuelve a medir después de apretar.', bodyAuto: false });
      stepCard(S.mk('b'), 46, { title: 'Tapa de culata y su conducto', body: '', bodyAuto: false, tq: 'Tornillos: 10 N·m' });
      add(S.mk('b'), [45, 46], { view: 'izqArriba', zmin: 0.74, gap: 1.1, card: false });
      add(S.mk('c') + 0.5, [47], { view: 'izqArriba', zmin: 0.74 });
      add(S.mk('d') + 0.6, [48], { view: 'izqArriba', zmin: 0.74 });
      add(S.mk('e'), [49], { view: 'izqFrente', zmin: 0.88 });
      add(S.mk('f'), [50], { view: 'atrasIzq', zmin: 0.88 });
    },
    s18(S) {
      const b = S.mk('b'), c = S.mk('c');
      const p0 = fitIds(ALL, dirOf(232, 0.3), 1.05), p1 = fitIds(ALL, dirOf(128, 0.26), 1.05);
      p0.az = (232 * Math.PI) / 180; p1.az = (128 * Math.PI) / 180;
      p0.dist = p1.dist = Math.max(p0.dist, p1.dist);
      camTo(S.a0 - 0.4, p0, 1.3, { abs: false });
      stepCard(S.a0, 51, { body: 'Aceite 20W-50 JASO MA: 1,2 L por venir de desarme (1,1 L en un cambio normal).', bodyAuto: false });
      xray(b - 0.2, true, 0.6);
      spin(b, c + 3.6, 2160 + 720 + 1440 + 2880, E.ioq);
      camTo(b - 0.1, p1, c + 3.8 - b, { abs: true, ease: E.ioq });
      stepCard(b, 51, { title: 'Primer arranque', body: 'Revisa fugas, ralentí (1.400 ± 100 rpm) y nivel de aceite.', bodyAuto: false });
      xray(c + 2.8, false, 0.8);
      hud.add(c - 0.35, c, 0, E.ioq);
      endc.add(c + 0.05, c + 0.6, 1, E.out);
      mark(c + 3.9);
    }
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
  const LEAD = { s00: 1.1, s01: 2.3, s09: 2.5 }, TAIL = { s18: 2.2 };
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
  const unlockT = scenes.find((s) => s.id === 's16').S.unlock;
  lock.push(unlockT);

  parts.forEach((p) => { p.off.done(); p.alpha.done(); p.glow.done(); });
  [th, xr, fade, scrim, ban, ttl, endc, hud, boomEx].forEach((k) => k.done());
  camSeg.sort((a, b) => a.t0 - b.t0);
  th.s.forEach((g) => { if (Math.abs(g.to - g.from) > 1) EV.push({ k: 'spin', t: g.t0, d: g.t1 - g.t0, deg: Math.abs(g.to - g.from) }); });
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
  for (let i = 0; i < 7; i++) { const s = document.createElement('i'); s.appendChild(document.createElement('u')); el.segs.appendChild(s); }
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
