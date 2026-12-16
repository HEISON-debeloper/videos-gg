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
  const kick = new Track(0), th = new Track(0), xr = new Track(0), fade = new Track(1), scrim = new Track(0), ban = new Track(0), ttl = new Track(0), endc = new Track(0), hud = new Track(0);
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

  /* ---------- plan de cada escena ---------- */
  const PLAN = {};
  const ENG = parts.filter((p) => !p.bike).map((p) => p.id);
  const CYL = ['cilindro', 'culata', 'piston', 'biela', 'valvulas', 'balancines', 'eje_levas'];
  const fitE = (v, pad) => fitIds(ENG, v, pad || 1.12);
  const cardT = (t, kick, title, body) => card(t, { kick, title, body });
  /* suspensión delantera: la camisa (con la rueda) sube por el eje del telescópico y encoge el resorte */
  const sw = new Track(0), fk = new Track(0);
  const FORK = ['tubos_telescopicos', 'camisas_telescopico', 'resortes_susp', 'retenes_telesc', 'tapones_telesc'];
  const FRONT = FORK.concat(['llanta_del', 'rin_del', 'campana_del', 'porta_bandas_del', 'eje_rueda_del', 'guardabarro_del']);
  ['tubos_telescopicos', 'camisas_telescopico', 'guardabarro_del'].forEach((id) => XR.add(id));
  /* un hueco: la rueda sube rápido (el resorte se traga el golpe) y baja despacio (el aceite frena el regreso) */
  function hueco(t, mm, back) {
    fk.add(t, t + 0.2, mm || 70, E.out).add(t + 0.2, t + 0.2 + (back || 0.9), 0, E.ioq);
    EV.push({ k: 'in', t: t + 0.12 });
    return mark(t + 0.3 + (back || 0.9));
  }
  const BIKE = parts.filter((p) => p.bike);
  const has = (ids) => ids.filter((id) => M.byId[id]);
  const showP = (ids, t0, v) => { ids.forEach((id) => { const p = M.byId[id]; if (p) p.alpha.add(t0, t0 + 0.7, v, E.ioq); }); };
  const hideBike = (t0) => { BIKE.forEach((p) => p.alpha.add(t0, t0 + 0.9, 0, E.ioq)); };
  const showBike = (t0) => { BIKE.forEach((p) => p.alpha.add(t0, t0 + 0.9, 1, E.ioq)); };
  const KIT = has(['pin_salida', 'cadena', 'sprocket', 'porta_sprocket']);
  const REAR = has(['brazo_oscilante', 'amortiguadores', 'resortes_amort', 'llanta_tras', 'rin_tras', 'campana_tras']);
  /* el pedal crank: patadas */
  function patada(t) { kick.add(t, t + 0.25, 38, E.out).add(t + 0.25, t + 0.65, 0, E.ioq); EV.push({ k: 'in', t: t + 0.2 }); return mark(t + 0.7); }
  /* ---------- batería y sistema de carga ---------- */
  const vm = new Track(11.4), mmA = new Track(0), flA = new Track(0), flC = new Track(0), mmModes = [];
  const meter = (t0, t1) => { mmA.add(t0, t0 + 0.35, 1, E.out).add(t1, t1 + 0.3, 0, E.ioq); };
  const mode = (t0, tag, o) => mmModes.push(Object.assign({ t0, tag }, o || {}));
  const volt = (t, v, d) => vm.add(t, t + (d || 0.7), v, E.ioq);
  let TH = 0; const run = (t0, t1, dps) => { TH += dps * (t1 - t0); th.add(t0, t1, TH, E.lin); };
  const CARGA = ['bateria', 'regulador', 'cable_ca', 'cable_cc'];
  const STAT = ['volante', 'imanes', 'plato_bobinas'];
  /* solo el sistema de carga y el motor; el chasis queda como silueta */
  const ghost = (t0) => { BIKE.forEach((p) => { if (!CARGA.includes(p.id)) p.alpha.add(t0, t0 + 0.8, p.id === 'chasis' ? 0.22 : 0, E.ioq); }); };
  const VB = (pad, az, el) => fitIds(['bateria', 'regulador'], dirOf(az === undefined ? -105 : az, el || 0.32), pad || 2.1);
  const VALL = (pad, az) => fitIds(CARGA.concat(STAT), dirOf(az || -95, 0.2), pad || 1.12);
  const VS = (pad, az) => fitIds(STAT, dirOf(az || -105, 0.15), pad || 1.9);
  mode(0, 'Batería baja');
  PLAN.s00 = function (S) {
    const x = S.mk('x'), y = S.mk('y'), z = S.mk('z'), r = S.mk('r'), p = S.mk('p');
    const p0 = fitIds(ALL, dirOf(-62, 0.14), 1.04); p0.az = (-62 * Math.PI) / 180;
    camTo(S.t0, p0);
    fade.add(S.t0 + 0.05, S.t0 + 0.4, 0, E.ioq);
    ttl.add(S.t0 + 0.1, S.t0 + 0.45, 1, E.out).add(y - 0.4, y - 0.1, 0, E.ioq);
    camTo(S.t0 + 0.3, fitIds(ALL, dirOf(-100, 0.18), 1.02), 2.0, { ease: E.ioq });
    flash(x - 0.1, ['bateria', 'tapas_laterales'], 1.2);
    hud.add(y - 0.1, y + 0.2, 1, E.out);
    ghost(y - 0.5); xray(y - 0.3, true, 0.7);
    camTo(y - 0.3, VALL(1.12, -100), 1.3);
    meter(y + 0.3, S.a0 + S.dur + 0.2);
    cardT(y, 'Diagnóstico', '3 medidas', '');
    flash(z + 0.75, ['bateria'], 0.8); cardT(z + 0.6, 'Sospechoso 1', 'La batería', '');
    flash(r, ['regulador'], 0.7); cardT(r, 'Sospechoso 2', 'El regulador', '');
    flash(p, ['plato_bobinas', 'imanes'], 1.2); cardT(p, 'Sospechoso 3', 'Plato de bobinas', '');
  };
  PLAN.s01 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e');
    cardT(a, 'Así se carga', 'Del volante a la batería', '');
    run(S.t0 + 0.4, S.a0 + S.dur + 0.5, 720);
    camTo(S.t0 + 0.1, VS(1.5, -118), 1.1);
    flash(b + 0.1, ['imanes'], 1.4); cardT(b, 'Volante', 'Gira con sus imanes', '');
    camTo(c - 0.1, VS(1.9, -80), 1.4, { ease: E.ioq });
    flash(c + 0.2, ['plato_bobinas'], 1.8); cardT(c, 'Plato de bobinas', 'Corriente alterna', 'Va y viene.');
    flA.add(c + 0.9, c + 1.3, 1, E.out);
    camTo(d - 0.5, VALL(1.08, -92), 1.2);
    flash(d + 0.1, ['regulador'], 2.2); cardT(d, 'Regulador', 'La vuelve continua', 'Y le pone un límite.');
    flC.add(d + 1.2, d + 1.6, 1, E.out);
    camTo(e - 0.4, VB(1.9, -100), 1.1);
    flash(e + 0.3, ['bateria'], 1.4); cardT(e, 'Batería', 'Recibe la carga', '');
  };
  PLAN.s02 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d');
    flA.add(S.t0, S.t0 + 0.3, 0); flC.add(S.t0, S.t0 + 0.3, 0);
    camTo(S.t0 + 0.1, VB(2.3, -125, 0.4), 1.2);
    cardT(a, 'Medida 1', 'Moto apagada', '');
    vm.add(S.t0, S.t0, 0);
    mode(S.t0, 'Moto apagada');
    meter(b, S.a0 + S.dur + 0.35);
    flash(b + 0.2, ['bateria'], 1.2); cardT(b, 'Multímetro', 'Voltios de continua', 'Rojo al más, negro al menos.');
    camTo(b + 1.6, VB(1.7, -95, 0.5), 1.6, { ease: E.ioq });
    volt(b + 2.6, 12.2, 0.5);
    volt(c, 12.6, 0.6); mode(c + 0.2, 'Cargada'); flash(c + 0.6, ['bateria'], 1.8); cardT(c, 'Cerca de 12,6 V', 'Cargada', 'Batería de 12 V en reposo.');
    camTo(d - 0.1, VB(2.0, -70, 0.35), 1.1);
    volt(d - 0.1, 11.8, 0.6); mode(d, 'Muy baja'); cardT(d, '12 V o menos', 'Muy baja', ''); flash(d + 0.5, ['bateria'], 1.2);
  };
  PLAN.s03 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e');
    showP(['pedal_crank'], S.t0, 1);
    camTo(S.t0 + 0.1, fitIds(has(['pedal_crank', 'cub_clutch', 'bateria']), dirOf(118, 0.3), 1.25), 1.1);
    cardT(a, 'Medida 2', 'Moto prendida', '');
    patada(a + 1.25); flash(a + 1.2, ['pedal_crank'], 0.8);
    run(a + 1.5, b - 0.4, 1500); run(b - 0.4, S.a0 + S.dur + 0.4, 4200);
    showP(['pedal_crank'], b - 0.2, 0);
    camTo(b - 0.5, VALL(1.1, -95), 1.3);
    vm.add(b - 0.3, b - 0.3, 12.6); mode(b - 0.2, 'Acelerando', { run: 1 });
    meter(b - 0.1, S.a0 + S.dur + 0.2);
    flA.add(b, b + 0.4, 1, E.out); flC.add(b + 0.2, b + 0.6, 1, E.out);
    cardT(b, 'Acelera', 'Tiene que subir', '');
    volt(b + 0.4, 13.9, 2.2);
    cardT(c, 'Más o menos', '13,5 a 14,5 V', 'Confirma con tu manual.'); volt(c + 0.4, 14.2, 1.0);
    camTo(d - 0.3, VB(1.9, -110), 1.2); mode(d, 'Sí carga', { run: 1 });
    flash(d + 0.2, ['regulador'], 1.2); cardT(d, 'Si sube', 'La moto sí carga', '');
    flash(e + 0.3, ['bateria'], 2.2); cardT(e, 'Entonces revisa', 'La batería', 'O algo que quedó conectado.');
    camTo(e + 0.2, VB(1.65, -75, 0.4), 2.2, { ease: E.ioq });
  };
  PLAN.s04 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f');
    run(S.t0, c - 0.2, 4200);
    flC.add(S.t0, S.t0 + 0.25, 0); flA.add(S.t0, S.t0 + 0.25, 0);
    camTo(S.t0 + 0.1, VALL(1.1, -108), 1.1);
    vm.add(S.t0, S.t0, 12.4); mode(S.t0, 'No sube', { run: 1 }); meter(S.t0 + 0.2, S.a0 + S.dur + 0.2); volt(a + 0.4, 12.1, 1.8);
    cardT(a, 'Si no sube', 'No está cargando', '');
    flash(b + 0.2, ['bateria'], 2.0);
    cardT(c, 'Primero', 'Lo barato', '');
    const elq = has(['electricos']); showP(elq, c - 0.2, 1);
    camTo(d - 0.3, fitIds(['bateria', 'regulador'].concat(elq), dirOf(-70, 0.5), 1.5), 1.2);
    flash(d, elq, 1.2); cardT(d, 'Revisa', 'Fusible, bornes y conectores', 'Limpios y apretados.');
    flash(d + 1.2, ['bateria'], 1.0); flash(d + 2.0, ['cable_ca', 'cable_cc'], 1.2);
    showP(elq, e - 0.4, 0);
    camTo(e - 0.3, VALL(1.08, -92), 1.2);
    flash(e + 0.6, ['regulador'], 0.9); cardT(e, 'Después', 'El regulador', '');
    flash(f + 0.1, ['plato_bobinas', 'imanes'], 1.6); cardT(f, 'Y por último', 'Plato de bobinas', '');
  };
  PLAN.s05 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c');
    run(S.t0, S.a0 + S.dur + 0.6, 4800);
    camTo(S.t0 + 0.1, VB(1.9, -118), 1.0);
    vm.add(S.t0, S.t0, 14.4); mode(S.t0, 'Se pasa', { run: 1 }); meter(S.t0 + 0.2, S.a0 + S.dur + 0.35); volt(a + 0.4, 15.8, 1.3);
    flA.add(S.t0, S.t0 + 0.4, 1); flC.add(S.t0, S.t0 + 0.4, 1);
    cardT(a, 'Más de 15 V', 'Demasiado', '');
    flash(b, ['regulador'], 1.8); cardT(b, 'Falla', 'Regulador', 'Ya no limita el voltaje.');
    showP(['farola', 'stop', 'direccionales'], c - 0.3, 1);
    camTo(c - 0.2, VB(1.7, -80, 0.4), 1.2);
    flash(c + 1.4, ['bateria'], 1.3); cardT(c, 'Peligro', 'Quema bombillos y batería', '');
    showP(['farola', 'stop', 'direccionales'], S.a0 + S.dur + 0.2, 0);
  };
  PLAN.s06 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f');
    flC.add(S.t0, S.t0 + 0.3, 0);
    camTo(S.t0 + 0.1, VALL(1.1, -96), 1.1);
    flash(a + 0.9, ['plato_bobinas', 'imanes'], 1.0); flash(a + 1.9, ['regulador'], 0.9);
    cardT(a, 'Medida 3', '¿Plato o regulador?', '');
    run(S.t0, d - 0.1, 1500); run(d - 0.1, f + 0.2, 4500); run(f + 0.2, S.a0 + S.dur + 0.6, 1500);
    vm.add(S.t0, S.t0, 0); mode(S.t0, 'Corriente alterna', { ac: 1 });
    meter(b, S.a0 + S.dur + 0.2);
    cardT(b, 'Multímetro', 'Pásalo a alterna', 'Símbolo V ~');
    camTo(c - 0.2, fitIds(STAT.concat(['cable_ca']), dirOf(-112, 0.2), 1.15), 1.3);
    flash(c + 0.2, ['cable_ca'], 2.0); cardT(c, 'Mide', 'Los cables del plato', 'Con el motor prendido.');
    volt(c + 1.2, 18, 0.8); mode(c + 1.2, 'Ralentí · ejemplo', { ac: 1 });
    mode(d, 'No sube', { ac: 1 }); volt(d + 0.2, 16, 0.8);
    camTo(d + 0.1, VS(1.5, -80), 1.3);
    flash(d + 2.2, ['plato_bobinas', 'imanes'], 1.6); cardT(d, 'No sube al acelerar', 'Falla el plato', '');
    mode(e, 'Sí sube · ejemplo', { ac: 1 }); volt(e, 45, 1.2);
    camTo(e - 0.2, fitIds(['regulador', 'cable_ca', 'bateria'], dirOf(-98, 0.25), 1.2), 1.3);
    flash(e + 2.2, ['regulador'], 1.8); cardT(e, 'Sube y no carga', 'Sospecha del regulador', '');
    cardT(f, 'Siempre', 'Compara con el manual', 'Cada moto tiene su valor.');
    camTo(f - 0.1, VALL(1.12, -110), 1.6, { ease: E.ioq });
  };
  PLAN.s07 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c');
    flA.add(S.t0, S.t0 + 0.3, 0);
    cardT(a, 'Resumen', 'Apagada · acelerando · plato', '');
    camTo(S.t0 + 0.1, VALL(1.08, -92), 1.1);
    flash(a, ['bateria'], 0.6); flash(a + 0.9, ['regulador'], 0.6); flash(a + 1.9, ['plato_bobinas', 'imanes'], 0.8);
    xray(b - 0.2, false, 0.6); showBike(b - 0.2);
    camTo(b - 0.2, fitIds(ALL, dirOf(-70, 0.16), 1.04), 1.5);
    cardT(b, 'Antes de gastar', '3 medidas', '');
    camTo(c - 0.1, fitIds(ALL, dirOf(-25, 0.2), 1.05), 2.4, { ease: E.ioq });
    hud.add(c - 0.1, c + 0.3, 0, E.ioq);
    endc.add(c + 0.1, c + 0.6, 1, E.out);
    mark(c + 4.2);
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
  const LEAD = { s00: 0.35 }, TAIL = { s07: 0.6 };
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
  sw.done(); fk.done(); vm.done(); mmA.done(); flA.done(); flC.done();
  [kick, th, xr, fade, scrim, ban, ttl, endc, hud, boomEx].forEach((k) => k.done());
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
  for (let i = 0; i < M.STAGES.length; i++) { const s = document.createElement('i'); s.appendChild(document.createElement('u')); el.segs.appendChild(s); }
  let curCard = -2, curBan = -1;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const mm = { box: $('#mm'), num: $('#mmN'), mode: $('#mmM'), tag: $('#mmT'), bar: $('#mmB'), pin: $('#mmP') };
  function mmApply(t) {
    const a = r3(mmA.at(t)); mm.box.style.opacity = a; mm.box.style.transform = 'translateY(' + r3((1 - a) * 14) + 'px)';
    let md = mmModes[0]; for (const m of mmModes) if (m.t0 <= t) md = m;
    let v = vm.at(t); if (a > 0.01 && v > 1) v += (md.ac ? 0.35 : 0.02) * Math.sin(Math.floor(t * 5) * 2.4);
    const tx = v.toFixed(1).replace('.', ',');
    const st = md.ac ? 'ac' : v > 15 ? 'alto' : v >= 13.4 ? 'ok' : v >= 12.4 && !md.run ? 'ok' : 'bajo';
    mm.num.textContent = tx; mm.mode.textContent = md.ac ? 'V ~' : 'V ⎓'; mm.tag.textContent = md.tag; mm.box.className = st + (md.ac ? ' modeac' : '');
    mm.pin.style.left = r3(clamp((v - 11) / 5, 0, 1) * 100) + '%';
    return a + tx + md.tag + st;
  }
  function hudApply(t) {
    const mq = mmApply(t);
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
    return [k, a, dy, hv, sv, bv, bi, tv, ev, fv, mq].join('|');
  }


  /* aplica el giro del brazo oscilante (rad) a todo lo que cuelga de él */
  const KK = M.K, ARMI = ['brazo_oscilante', 'eje_rueda_tras', 'tensores_cadena', 'cadena', 'guardacadena', 'varilla_torque'].filter((id) => M.byId[id]);
  const WHL = ['llanta_tras', 'rin_tras', 'campana_tras', 'porta_bandas_tras', 'porta_sprocket', 'sprocket'].filter((id) => M.byId[id]);
  const SHK = ['amortiguadores', 'resortes_amort', 'tuercas_amort'].filter((id) => M.byId[id]);
  SHK.forEach((id) => { M.byId[id].root.matrixAutoUpdate = false; });
  const radR = M.byId.radios ? M.byId.radios.root.children[1] : null;
  const SHA = { y: KK.RA.y + 40, z: KK.RA.z + 70 }, SHB = { y: 425, z: -545 };
  const mA = new T.Matrix4(), mB = new T.Matrix4(), mS = new T.Matrix4(), mR = new T.Matrix4();
  function rotYZ(p, a) { const dy = p.y - KK.SP.y, dz = p.z - KK.SP.z, c = Math.cos(a), s = Math.sin(a); return { y: KK.SP.y + dy * c - dz * s, z: KK.SP.z + dy * s + dz * c }; }
  function applySwing(a) {
    const c = Math.cos(a), s = Math.sin(a), y0 = KK.SP.y, z0 = KK.SP.z;
    ARMI.forEach((id) => { const p = M.byId[id]; if (!p.root.visible) return; p.root.rotation.x = a; p.root.position.y += y0 - (c * y0 - s * z0); p.root.position.z += z0 - (s * y0 + c * z0); });
    const R2 = rotYZ(KK.RA, a), dy = R2.y - KK.RA.y, dz = R2.z - KK.RA.z;
    WHL.forEach((id) => { const p = M.byId[id]; if (!p.root.visible) return; p.root.position.y += dy; p.root.position.z += dz; });
    if (radR) radR.position.set(0, R2.y, R2.z);
    /* amortiguador: arriba fijo al chasis, abajo sigue al brazo; se encoge a lo largo de su eje */
    const A2 = rotYZ(SHA, a);
    const v = new T.Vector3(0, SHA.y - SHB.y, SHA.z - SHB.z), v2 = new T.Vector3(0, A2.y - SHB.y, A2.z - SHB.z);
    const phi = Math.atan2(v2.z, v2.y) - Math.atan2(v.z, v.y), k = v2.length() / v.length();
    const u = v.clone().normalize();
    mS.set(1, 0, 0, 0, 0, 1 + (k - 1) * u.y * u.y, (k - 1) * u.y * u.z, 0, 0, (k - 1) * u.z * u.y, 1 + (k - 1) * u.z * u.z, 0, 0, 0, 0, 1);
    mR.makeRotationX(phi);
    mA.makeTranslation(0, SHB.y, SHB.z).multiply(mR).multiply(mS).multiply(mB.makeTranslation(0, -SHB.y, -SHB.z));
    SHK.forEach((id) => { const p = M.byId[id]; p.root.updateMatrix(); p.root.matrix.multiply(mA); p.root.matrixWorldNeedsUpdate = true; });
  }
  /* telescópicos: camisa, retén, guardabarro y rueda suben por el eje del telescópico; el resorte se encoge desde arriba */
  const FU = [Math.cos(26 * Math.PI / 180), -Math.sin(26 * Math.PI / 180)], FAx = KK.FA;
  const FMOV = ['camisas_telescopico', 'retenes_telesc', 'llanta_del', 'rin_del', 'campana_del', 'porta_bandas_del', 'eje_rueda_del', 'pin_velocimetro', 'guardabarro_del'].filter((id) => M.byId[id]);
  const radF = M.byId.radios ? M.byId.radios.root.children[0] : null;
  const SPR = M.byId.resortes_susp; if (SPR) SPR.root.matrixAutoUpdate = false;
  const SPT = { y: FAx.y + FU[0] * 560, z: FAx.z + FU[1] * 560 };
  const mF = new T.Matrix4(), mF1 = new T.Matrix4(), mF2 = new T.Matrix4();
  function applyFork(mm) {
    const dy = FU[0] * mm, dz = FU[1] * mm;
    FMOV.forEach((id) => { const p = M.byId[id]; if (!p.root.visible) return; p.root.position.y += dy; p.root.position.z += dz; });
    if (radF) radF.position.set(0, FAx.y + dy, FAx.z + dz);
    if (SPR) {
      const k = (260 - mm) / 260, uy = FU[0], uz = FU[1];
      mF1.set(1, 0, 0, 0, 0, 1 + (k - 1) * uy * uy, (k - 1) * uy * uz, 0, 0, (k - 1) * uz * uy, 1 + (k - 1) * uz * uz, 0, 0, 0, 0, 1);
      mF.makeTranslation(0, SPT.y, SPT.z).multiply(mF1).multiply(mF2.makeTranslation(0, -SPT.y, -SPT.z));
      SPR.root.updateMatrix(); SPR.root.matrix.multiply(mF); SPR.root.matrixWorldNeedsUpdate = true;
    }
  }
  /* corriente: puntos que van y vienen (alterna) o que avanzan en un solo sentido (continua) */
  const NF = 9, mkDots = (pts, col) => {
    const c = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(q[0], q[1], q[2]))), m = new T.MeshBasicMaterial({ color: col, toneMapped: false }), G = new T.SphereGeometry(7.5, 16, 12);
    const a = []; for (let i = 0; i < NF; i++) { const o = new T.Mesh(G, m); o.visible = false; engine.add(o); a.push(o); } return { c, a };
  };
  const DA = mkDots(M.PATH_CA, 0xffd23e), DC = mkDots(M.PATH_CC, 0x53e08a);
  function flowApply(t) {
    const a = flA.at(t), c = flC.at(t);
    DA.a.forEach((o, i) => { o.visible = a > 0.02; if (o.visible) { o.position.copy(DA.c.getPointAt(clamp((i + 0.5) / NF + 0.045 * Math.sin(t * 9), 0, 1))); o.scale.setScalar(a); } });
    DC.a.forEach((o, i) => { o.visible = c > 0.02 && i < 5; if (o.visible) { const u = (i / 5 + t * 0.55) % 1; o.position.copy(DC.c.getPointAt(u)); o.scale.setScalar(c * Math.min(1, u * 8, (1 - u) * 8)); } });
    return a.toFixed(2) + c.toFixed(2);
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
    const swv = sw.at(t);
    if (!inBoom) applySwing(swv * D);
    const fkv = fk.at(t);
    if (!inBoom) applyFork(fkv);
    const fls = flowApply(t);
    const kv = kick.at(t);
    if (!inBoom) {
      const KS = M.K.KS, a = -kv * D, c = Math.cos(a), s = Math.sin(a);
      ['pedal_crank', 'eje_crank', 'wasa_crank'].forEach((id) => { const p = M.byId[id]; if (!p.root.visible) return;
        const y0 = KS.y, z0 = KS.z; p.root.rotation.x = a;
        p.root.position.y += y0 - (c * y0 - s * z0); p.root.position.z += z0 - (s * y0 + c * z0); });
    }
    return [sgCam, sg + '|k' + kv.toFixed(3) + fls + '|w' + swv.toFixed(3) + '|f' + fkv.toFixed(2) + '#' + ps];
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
