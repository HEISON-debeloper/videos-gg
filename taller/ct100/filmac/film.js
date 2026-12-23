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
  const HK = Q.get('hk') === '1'; if (HK) document.body.classList.add('hk'); /* toma limpia y centrada para el gancho */
  const SAFE = HK ? { cx: 960, cy: 640, hx: 760, hy: 420 } : V ? { cx: 540, cy: 790, hx: 480, hy: 500 } : { cx: 1300, cy: 540, hx: 572, hy: 498 };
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
  const sw = new Track(0), fk = new Track(0);
  /* ---------- carburador en corte ---------- */
  const isCV = (id) => id.startsWith('ef_') || id.startsWith('cv_') || id.startsWith('bj_') || id.startsWith('ol_');
  const CV = parts.filter((p) => isCV(p.id)).map((p) => p.id), REST = parts.filter((p) => !isCV(p.id));
  CV.forEach((id) => { M.byId[id].alpha.v0 = 0; });
  const BASE = CV.filter((id) => !['cv_mugre', 'cv_broca', 'cv_equis', 'cv_mugre2', 'cv_raja', 'cv_sucio', 'bj_rica', 'bj_pobre', 'bj_bien'].includes(id));
  const gas = new Track(0.1), air = new Track(0), pil = new Track(0), cln = new Track(0), vac = new Track(0), dr = new Track(0), brd = new Track(1), macro = [];
  const drop = new Track(0), lvl = new Track(-25), cap = new Track(0), inF = new Track(0), ovf = new Track(0);
  const al = (ids, t0, v, d) => ids.forEach((id) => M.byId[id].alpha.add(t0, t0 + (d || 0.4), v, E.ioq));
  const labels = [];
  const lab = (t0, t1, text, pz, py, dx, dy, hot) => labels.push({ t0, t1, text, pz, py, dx, dy, hot });
  const VC = (pad, az, el) => fitIds(['cv_cuerpo', 'cv_cuba', 'cv_tubo_in', 'cv_rebose'], dirOf(az === undefined ? 90 : az, el === undefined ? 0.1 : el), pad || 1.12);
  const nb = new T.Box3();
  const near = (z, y, r, az, el) => { const c = new T.Vector3(-4, M.CARB.y + y, M.CARB.z + z).applyMatrix4(engine.matrixWorld); nb.setFromCenterAndSize(c, new T.Vector3(8, r * 2, r * 2)); return fitBoxes([nb.clone()], dirOf(az, el), 1); };
  const tm = new Track(1.0), tz = new Track(0), pa = new Track(0), fa = new Track(0), flt = new Track(1), lk = new Track(0), sp = new Track(0);
  const mix = new Track(0), rpm = new Track(0.5), ins = new Track(0), mtv = new Track(0), pk = new Track(0);
  gas.v0 = 0;
  /* ---------- inyección ---------- */
  const OY = M.EFI_OY, EFI = CV.filter((id) => id.startsWith('ef_')), CARBI = BASE.filter((id) => !id.startsWith('ef_') && id !== 'cv_rebose');
  const thr = new Track(0.25), fuel = new Track(0), spr = new Track(0), sig = new Track(0), sgi = new Track(0), eair = new Track(0), den = new Track(1), ck = new Track(0), slo = new Track(0), gd = new Track(1);
  const dats = [];
  const dat = (t0, t1, title, rows, src) => dats.push({ t0, t1, title, rows, src });
  const tk = (v0, segs) => { const k = new Track(v0); segs.forEach((s) => k.add(s[0], s[1], s[2], s[3] || E.io)); k.done(); return k; };
  const slow = []; /* tramos en cámara lenta [t0, t1] */
  const dirv = (az, el) => dirOf(az === undefined ? 90 : az, el === undefined ? 0.1 : el);
  const VK = (pad, az, el) => fitIds(['cv_cuerpo', 'cv_cuba', 'cv_ducto', 'cv_caucho'], dirv(az, el), pad || 1.05);
  const VKW = (pad, az, el) => fitIds(['cv_caja', 'cv_cuerpo', 'cv_cuba', 'cv_caucho'], dirv(az, el), pad || 1.1);
  const VE = (pad, az, el) => fitIds(['ef_cuerpo', 'ef_tanque', 'ef_ecu', 'ef_tps', 'ef_ducto'], dirv(az, el), pad || 1.05);
  const VB = (pad, az, el) => fitIds(['cv_cuerpo', 'cv_cuba', 'cv_ducto', 'ef_cuerpo', 'ef_tanque', 'ef_ecu', 'ef_tps'], dirv(az, el), (pad || 1.08) * 0.93);
  const nearE = (z, y, r, az, el) => near(z, y + OY, r, az, el);
  const labE = (t0, t1, text, pz, py, dx, dy, hot) => lab(t0, t1, text, pz, py + OY, dx, dy, hot);
  /* ---------- aceite: celdas en corte (extra2.js), baño del clutch, partículas ---------- */
  const has = (ids) => ids.filter((id) => M.byId[id]);
  const OLA = ['ol_arA', 'ol_abA', 'ol_foA'], OLB = ['ol_arB', 'ol_abB', 'ol_foB'], OL = OLA.concat(OLB);
  const ENGP = parts.filter((p) => !p.bike), BIKEP = parts.filter((p) => p.bike && !isCV(p.id));
  const engIds = ENGP.map((p) => p.id);
  const CIG = has(['ciguenal', 'biela', 'piston', 'cilindro']);
  const LUB = has(['rejilla_aceite', 'bomba_aceite', 'pin_bomba_cig', 'filtro_centrifugo', 'conducto_aceite']);
  const CLU = has(['discos_clutch', 'discos_metal', 'manzana_clutch', 'corona_clutch', 'porta_resorte', 'resortes_clutch']);
  const mo = new Track(0), so = new Track(0), ht = new Track(0), dg = new Track(0), bath = new Track(0), spd = new Track(1);
  const OZ = M.OLZ;
  const VO = (pad, az, el) => fitIds(OL.slice(0, 2).concat(OLB.slice(0, 2)), dirv(az === undefined ? 90 : az, el === undefined ? 0.06 : el), pad || 1.08);
  const VA = (pad, az, el) => fitIds(['ol_arA', 'ol_abA'], dirv(az === undefined ? 90 : az, el === undefined ? 0.06 : el), pad || 1.1);
  const VBc = (pad, az, el) => fitIds(['ol_arB', 'ol_abB'], dirv(az === undefined ? 90 : az, el === undefined ? 0.06 : el), pad || 1.1);
  const eng = (t, d) => { ENGP.forEach((p) => p.alpha.add(t, t + (d || 0.4), 1, E.ioq)); };
  const noEng = (t, d) => { ENGP.forEach((p) => p.alpha.add(t, t + (d || 0.4), 0, E.ioq)); };
  const bikeOff = (t) => BIKEP.forEach((p) => p.alpha.add(t, t + 0.8, 0, E.ioq));
  const bikeOn = (t) => BIKEP.forEach((p) => p.alpha.add(t, t + 0.8, 1, E.ioq));
  const cellsOn = (t, ids) => al(ids || OL, t, 1, 0.4);
  const cellsOff = (t) => al(OL, t, 0, 0.35);
  const VEng = (ids, az, el, pad) => fitIds(ids, dirOf(az, el), pad || 1.25);
  PLAN.s00 = function (S) {
    const x = S.mk('x'), y = S.mk('y'), z = S.mk('z'), w = S.mk('w'), RID = REST.map((p) => p.id);
    const p0 = fitIds(RID, dirOf(62, 0.13), 1.02); p0.az = (62 * Math.PI) / 180;
    camTo(S.t0, p0);
    fade.add(S.t0 + 0.02, S.t0 + 0.2, 0, E.ioq);
    camTo(S.t0 + 0.1, fitIds(engIds, dirOf(110, 0.2), 1.25), 1.4, { ease: E.ioq });
    bikeOff(S.t0 + 0.3); xray(S.t0 + 0.5, true, 0.7);
    flash(S.t0 + 0.6, has(['tapon_aceite', 'visor_aceite']), 0.8);
    cardT(S.t0 + 0.2, 'La pregunta', 'Tu moto', '');
    hud.add(S.t0 + 0.2, S.t0 + 0.5, 1, E.out);
    camTo(x - 0.25, VA(1.04), 0.8, { ease: E.io });
    noEng(x - 0.2); cellsOn(x - 0.1, OLA); macro.push(x); mo.add(x - 0.1, x + 0.3, 1);
    cardT(x, 'Opción 1', 'Aceite mineral', ''); lab(x + 0.3, z, 'Mineral', OZ.A, 36, 0, -150, 1);
    cellsOn(y - 0.3, OLB); so.add(y - 0.3, y + 0.1, 1);
    camTo(y - 0.3, VBc(1.04), 0.8, { ease: E.io });
    cardT(y, 'Opción 2', 'Aceite sintético', ''); EV.push({ k: 'hit', t: y + 0.2 }); lab(y + 0.3, z, 'Sintético', OZ.B, 36, 0, -150, 1);
    camTo(z - 0.1, VO(1.08), 1.4, { ease: E.io });
    cardT(z, 'Por dentro, en 3D', 'Qué cambia en tu moto', '');
    lab(z + 0.5, S.a0 + S.dur + 0.3, 'Mineral', OZ.A, 36, 0, -130, 1); lab(z + 0.5, S.a0 + S.dur + 0.3, 'Sintético', OZ.B, 36, 0, -130, 1);
    cardT(w, 'Y al final', 'Cuál te conviene', '');
  };
  PLAN.s01 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), end = S.a0 + S.dur;
    cellsOff(S.t0 + 0.1); mo.add(S.t0, S.t0 + 0.3, 0); so.add(S.t0, S.t0 + 0.3, 0); eng(S.t0 + 0.1);
    camTo(S.t0 + 0.1, VEng(CIG.concat(LUB), 110, 0.22, 1.2), 1.2);
    cardT(a, 'Primero', '¿Qué hace el aceite?', '');
    flash(b + 0.2, has(['ciguenal']), 0.7); flash(b + 1.0, has(['biela']), 0.7); flash(b + 1.8, has(['piston']), 0.8);
    camTo(b, VEng(has(['ciguenal', 'biela', 'piston']), 95, 0.18, 1.2), 1.4);
    cardT(b + 0.2, 'Entre las piezas', 'Una capa delgadita', '');
    camTo(c - 0.3, VA(1.12), 0.9); noEng(c - 0.3); cellsOn(c - 0.2, OLA); mo.add(c - 0.2, c + 0.2, 1);
    cardT(c, 'Trabajo 1', 'Metal sin tocar metal', ''); lab(c + 0.3, d, 'Capa de aceite', OZ.A, 0, 0, 200, 1); lab(c + 0.5, e, 'Metal que gira', OZ.A, 30, -260, -120, 0);
    cardT(d, 'Trabajo 2', 'Se lleva el calor', ''); flash(d, ['ol_arA', 'ol_abA'], 1.4);
    cardT(e, 'Trabajo 3', 'Y la mugre', ''); dg.add(e - 0.2, e + 0.3, 1); lab(e + 0.2, end + 0.4, 'Mugre', OZ.A, -4, 230, 180, 1);
    mark(end + 0.4);
  };
  PLAN.s02 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f'), end = S.a0 + S.dur;
    dg.add(S.t0, S.t0 + 0.4, 0);
    cellsOn(S.t0, OLB); so.add(S.t0, S.t0 + 0.4, 1);
    camTo(S.t0 + 0.05, VO(1.1), 1.2);
    cardT(a, 'Mineral o sintético', '¿Cuál es la diferencia?', '');
    camTo(b - 0.1, VA(1.0), 1.0);
    cardT(b, 'Mineral', 'Del petróleo refinado', ''); lab(b + 0.4, c, 'Moléculas de muchos tamaños', OZ.A, 0, 0, 210, 1);
    EV.push({ k: 'hit', t: b + 2.6 });
    camTo(c - 0.1, VBc(1.0), 1.0);
    cardT(c, 'Sintético', 'Se fabrica', ''); cardT(d, 'Sintético', 'Moléculas parejitas', ''); lab(d, e, 'Moléculas parejitas', OZ.B, 0, 0, 210, 1);
    EV.push({ k: 'hit', t: d + 0.4 });
    camTo(e - 0.2, VO(1.06), 1.0);
    cardT(e, 'Con calor', 'Aguanta mejor el calor', '');
    ht.add(e, e + 2.2, 1, E.io); flash(e + 0.1, OL.filter((id) => !id.startsWith('ol_fo')), end - e + 0.5);
    dat(e + 0.3, end + 0.7, 'Con el calor', [
      { n: 'Mineral', k: tk(100, [[e + 0.8, f + 1.2, 45, E.io]]), max: 100, f: (v) => (v > 75 ? 'Bien' : v > 55 ? 'Se va dañando' : 'Pierde espesor'), hot: 1 },
      { n: 'Sintético', k: tk(100, [[e + 0.8, f + 1.2, 88, E.io]]), max: 100, f: (v) => 'Aguanta' }
    ], 'Ilustración: así se comportan las moléculas, no es una medida.');
    slow.push([e + 0.2, end + 0.6]);
    lab(f, end + 0.6, 'Se quema y se adelgaza', OZ.A, 0, 0, 210, 1); lab(f + 0.3, end + 0.6, 'Sigue firme', OZ.B, 0, 0, 210, 1);
    mark(end + 0.7);
  };
  PLAN.s03 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), end = S.a0 + S.dur;
    ht.add(S.t0, S.t0 + 0.4, 0); cellsOff(S.t0 + 0.1); mo.add(S.t0, S.t0 + 0.3, 0); so.add(S.t0, S.t0 + 0.3, 0); eng(S.t0 + 0.1);
    camTo(S.t0 + 0.1, VEng(engIds, 120, 0.22, 1.15), 1.2);
    cardT(a, 'Pero ojo', 'La moto no es un carro', '');
    camTo(b - 0.2, VEng(CLU, 112, 0.2, 1.35), 1.3);
    banner(b - 0.1, b + 2.4, 'Ojo', 'EL CLUTCH', 'va bañado en el mismo aceite del motor');
    bath.add(b + 0.4, b + 1.0, 1); flash(b + 2.4, CLU, 2.0);
    cardT(b + 2.4, 'Clutch en aceite', 'Mismo aceite del motor', '');
    cardT(c, 'Aceite de moto', 'Sello JASO MA', 'Probado para el clutch bañado en aceite.'); EV.push({ k: 'hit', t: c + 1.6 });
    dat(d - 0.2, end + 0.8, 'Agarre del clutch', [
      { n: 'Aceite de moto (JASO MA)', k: tk(0, [[d, d + 0.8, 100, E.out]]), max: 100, f: (v) => (v > 90 ? 'Firme' : '…') },
      { n: 'Aceite de carro', k: tk(0, [[d + 0.3, d + 1.1, 100, E.out], [e, e + 1.2, 55, E.io]]), max: 100, f: (v) => (v > 90 ? '…' : v > 70 ? '¿?' : 'Puede patinar'), hot: 1 }
    ], 'Muchos aceites de carro traen modificadores de fricción.');
    cardT(d, 'Si le echas', 'Aceite de carro', ''); cardT(e, 'Resultado', 'El clutch puede patinar', '');
    slow.push([e - 0.1, end + 0.7]); EV.push({ k: 'hit', t: e + 0.2 });
    mark(end + 0.8);
  };
  PLAN.s04 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f'), end = S.a0 + S.dur;
    bath.add(S.t0, S.t0 + 0.4, 0);
    camTo(S.t0 + 0.05, VEng(engIds, 100, 0.2, 1.2), 1.2);
    cardT(a, 'Mineral o sintético', 'Ventajas y desventajas', '');
    const lvl = (v) => ['', 'Bien', 'Mejor', 'El mejor'][Math.round(v)] || '';
    const cost = (v) => '$'.repeat(Math.max(1, Math.round(v)));
    dat(b - 0.1, d - 0.1, 'Precio', [
      { n: 'Mineral', k: tk(0, [[b, b + 0.8, 1, E.out]]), max: 3, f: cost, hot: 1 }
    ], 'Comparación general: depende de la marca y del grado.');
    cardT(b, 'Mineral', 'Más barato', ''); flash(b + 0.3, CIG, 1.0);
    cardT(c, 'En un motor sencillo', 'Cumple si lo cambias a tiempo', ''); flash(c + 2.4, has(['tapon_aceite', 'torn_drenaje', 'visor_aceite']), 1.6);
    camTo(c, VEng(has(['carc_der', 'tapon_aceite', 'torn_drenaje', 'visor_aceite', 'cub_clutch']), 115, 0.15, 1.3), 1.4);
    camTo(d - 0.2, VO(1.08), 1.0); noEng(d - 0.2); cellsOn(d - 0.1); mo.add(d - 0.1, d + 0.3, 1); so.add(d - 0.1, d + 0.3, 1);
    dat(d, end + 0.6, 'Precio y protección', [
      { n: 'Mineral', k: tk(0, [[d, d + 0.6, 1, E.out]]), max: 3, f: (v) => cost(v) + ' · ' + lvl(v) },
      { n: 'Semisintético', k: tk(0, [[f, f + 0.6, 2, E.out]]), max: 3, f: (v) => (v < 0.5 ? '' : cost(v) + ' · ' + lvl(v)) },
      { n: 'Sintético', k: tk(0, [[d + 0.3, d + 0.9, 3, E.out]]), max: 3, f: (v) => cost(v) + ' · ' + lvl(v), hot: 1 }
    ], 'Comparación general: depende de la marca y del grado.');
    cardT(d, 'Sintético', 'Cuesta más', ''); cardT(e, 'Sintético', 'Protege mejor', 'Con calor, trancones y carga.');
    ht.add(e, e + 1.2, 0.8); EV.push({ k: 'hit', t: e + 0.2 });
    cardT(f, 'Punto medio', 'Semisintético', ''); ht.add(f + 0.5, f + 1.4, 0); EV.push({ k: 'hit', t: f + 1.3 });
    mark(end + 0.6);
  };
  PLAN.s05 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f'), g = S.mk('g');
    camTo(S.t0 + 0.05, VO(1.1, 84), 1.2);
    cardT(a, 'Entonces', '¿Cuál le echo yo?', '');
    camTo(b - 0.1, VA(1.04), 1.2);
    cardT(b, 'Ciudad, ir al trabajo', 'Sin afanes', '');
    cardT(c, 'Te conviene', 'Mineral o semisintético', ''); EV.push({ k: 'ban', t: c }); lab(c, d, 'Mineral o semisintético', OZ.A, -36, 0, 110, 1);
    camTo(d - 0.1, VBc(1.04), 1.2);
    cardT(d, 'Trabajo todo el día', 'Pasajero, carga o calor', '');
    cardT(e, 'Te conviene', 'Semisintético o sintético', ''); EV.push({ k: 'ban', t: e }); lab(e, f, 'Semisintético o sintético', OZ.B, -36, 0, 110, 1);
    cellsOff(f - 0.2); mo.add(f - 0.2, f, 0); so.add(f - 0.2, f, 0); eng(f - 0.2);
    camTo(f - 0.2, VEng(has(['carc_der', 'tapon_aceite', 'visor_aceite', 'cub_clutch', 'torn_drenaje']), 118, 0.16, 1.35), 1.3);
    cardT(f, 'Sea cual sea', 'El grado y el sello del manual', 'Y revisa el nivel seguido.'); flash(f + 0.4, has(['visor_aceite', 'tapon_aceite']), 2.4);
    hud.add(g, g + 0.3, 0, E.ioq); endc.add(g + 0.1, g + 0.5, 1, E.out);
    bikeOn(g - 0.4); xray(g - 0.4, false, 0.8);
    const p1 = fitIds(REST.map((p) => p.id), dirOf(-60, 0.2), 1.12);
    camTo(g, p1, 9, { ease: E.ioq, abs: true });
    mark(S.a0 + S.dur + 7.6);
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
  const LEAD = { s00: 0.15 }, TAIL = { s05: 8 };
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
  th.add(0, TOTAL + 1, 1800 * (TOTAL + 1), E.lin); sw.done(); fk.done(); [mo, so, ht, dg, bath, spd, gas, air, pil, cln, vac, dr, brd, lvl, cap, inF, ovf, tm, tz, pa, fa, flt, lk, sp, mix, rpm, ins, mtv, pk, drop, thr, fuel, spr, sig, sgi, eair, den, gd].forEach((k) => k.done());
  /* reloj de la inyección: normal, y a 1/5 en los tramos de cámara lenta */
  const clk = (t) => { let c = t; for (const w of slow) c -= 0.8 * Math.max(0, Math.min(t, w[1]) - w[0]); return c; };
  const sloAt = (t) => { let v = 0; for (const w of slow) v = Math.max(v, Math.min(1, (t - w[0]) / 0.25, (w[1] - t) / 0.25)); return clamp(v, 0, 1); };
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
  /* ---------- carburador: partes móviles, flujo de aire y gasolina, rótulos anclados ---------- */
  const CC = M.CARB, SPR2 = M.byId.cv_resorte; SPR2.root.matrixAutoUpdate = false;
  const pool = (n, r, col) => { const G = new T.SphereGeometry(r, 12, 9), m = new T.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true, opacity: 0.95 }), a = []; for (let i = 0; i < n; i++) { const o = new T.Mesh(G, m); o.visible = false; o.renderOrder = 5; engine.add(o); a.push(o); } return a; };
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const PB = pool(22, 0.7, 0xa9dcff), PF = pool(40, 0.8, 0xa9dcff), PL = pool(16, 0.85, 0xd9f1ff), PS = pool(26, 0.9, 0x6fe0ff), PA = pool(60, 0.75, 0xa9dcff), PM = pool(26, 0.95, 0xffb400), PP = pool(14, 0.85, 0xffb400), PK = pool(22, 0.8, 0x6fe0ff), PI = pool(30, 0.85, 0xffb400), PO = pool(16, 1.0, 0xffb400);
  const GAS = M.byId.cv_gas; GAS.root.matrixAutoUpdate = false;
  const put = (o, x, y, z, k) => { o.visible = k > 0.02; if (o.visible) { o.position.set(x, CC.y + y, CC.z + z); o.scale.setScalar(k); } };
  const ends = (u) => Math.min(1, u * 10, (1 - u) * 10);
  function carbApply(t) {
    const G = gas.at(t), A = air.at(t), L = pil.at(t), K = cln.at(t), TM = tm.at(t), TZ = tz.at(t), lift = Math.max(14.5 * G, TM);
    const sm = M.byId.cv_tmin.root.children[0], zm = M.byId.cv_tmez.root.children[0];
    sm.position.z = sm.userData.z0 - 0.5 * TM; sm.rotation.z = -TM * 0.5 * Math.PI * 2; zm.position.z = zm.userData.z0 + TZ; zm.rotation.z = TZ * Math.PI * 2;
    ['cv_cortina', 'cv_aguja', 'cv_rampa'].forEach((id) => { const p = M.byId[id]; if (p.root.visible) p.root.position.y += lift; });
    /* resorte: arriba fijo en la tapa, abajo sigue a la cortina */
    const y1 = CC.y + 51.5, k = (21 - lift) / 21; SPR2.root.position.y += y1 * (1 - k); SPR2.root.scale.set(1, k, 1); SPR2.root.updateMatrix(); SPR2.root.matrixWorldNeedsUpdate = true;
    /* nivel de la cuba, flota y punzón */
    const Lv = lvl.at(t), fo = Math.max(-5.5, Math.min(Lv + 25, cap.at(t))), kg = (Lv + 50.4) / 25.4;
    GAS.root.position.y += (CC.y - 50.4) * (1 - kg); GAS.root.scale.set(1, kg, 1); GAS.root.updateMatrix(); GAS.root.matrixWorldNeedsUpdate = true;
    ['cv_flota', 'cv_punzon'].forEach((id) => { const p = M.byId[id]; if (p.root.visible) p.root.position.y += fo; });
    const I = inF.at(t), O = ovf.at(t);
    PI.forEach((o, i) => { const u = (i / PI.length + t * 0.55) % 1, s = rnd(i, 9) * 2 - 1; let y, z;
      if (u < 0.55) { z = -62 + 48 * (u / 0.55); y = -11.5 + s * 0.8; } else if (u < 0.7) { z = -14 + s * 0.6; y = -11.5 - 5 * ((u - 0.55) / 0.15); } else { const r = (u - 0.7) / 0.3; z = -14 + (s < 0 ? -1 : 1) * (7 + 2 * Math.abs(s)) * Math.min(1, r * 3); y = -16.5 + (Lv + 16.5) * r * r; }
      put(o, 1.2, y, z, I * ends(u)); });
    PO.forEach((o, i) => { const u = (i / PO.length + t * 0.6) % 1, s = rnd(i, 10) * 2 - 1; let y, z = 20.5 + s * 0.5;
      if (u < 0.6) y = -19 - 51 * (u / 0.6); else { const r = (u - 0.6) / 0.4; y = -70 - 24 * r * r; }
      put(o, 1.0, y, z, O * ends(u)); });

    const PAv = pa.at(t), FAv = fa.at(t) * flt.at(t) * den.at(t), LK = lk.at(t), SP = sp.at(t);
    PB.forEach((o, i) => { const u = (i / PB.length + t * 0.42) % 1, s = rnd(i, 11) * 2 - 1; let y, z;
      if (u < 0.1) { z = -38 + s * 0.4; y = -8.6 - 4.9 * (u / 0.1); } else if (u < 0.78) { z = -38 + 52 * ((u - 0.1) / 0.68); y = -13.5 + s * 0.35; } else if (u < 0.86) { z = 14 + s * 0.4; y = -13.5 + 5.5 * ((u - 0.78) / 0.08); } else { const r = (u - 0.86) / 0.14; z = 14 + 30 * r; y = -8 + (3 + 2 * s) * E.out(r); }
      put(o, 1.2, y, z, A * ends(u) * clamp(PAv * PB.length - i, 0, 1)); });
    PF.forEach((o, i) => { const u = (rnd(i, 12) + t * 0.5) % 1, s = rnd(i, 13) * 2 - 1, z = -114 + 70 * u, w = clamp((z + 80) / 10, 0, 1); put(o, -1 - 6 * rnd(i, 14), s * (21 * (1 - w) + 8.5 * w), z, A * ends(u) * clamp(FAv * PF.length - i, 0, 1)); });
    PL.forEach((o, i) => { const u = (i / PL.length + t * 0.7) % 1, s = rnd(i, 15) * 2 - 1; let y, z; if (u < 0.45) { z = 53 + s * 0.5; y = 30 - 17 * (u / 0.45); } else { const r = (u - 0.45) / 0.55; z = 53 + 14 * r; y = 12.5 - (2 + 4 * Math.abs(s)) * E.out(r); } put(o, 1.0, y, z, LK * ends(u)); });
    PS.forEach((o, i) => { const u = (i / PS.length + t * 1.1) % 1, s = rnd(i, 16) * 2 - 1, v = rnd(i, 17) * 2 - 1; put(o, 1.4 + 1.2 * v, 38 - 22 * u + s * 3 * u, 82 - 28 * u + v * 3 * u, SP * ends(u)); });
    const br = M.byId.cv_broca; if (br.root.visible) br.root.position.y -= dr.at(t);
    const yb = -6.6 + lift, n = PA.length * (0.16 + 0.84 * G) * den.at(t);
    const dv = drop.at(t); ['cv_cuba', 'cv_gas'].forEach((id) => { const p = M.byId[id]; if (dv > 0 && p.root.visible) { p.root.position.y -= 34 * dv; if (id === 'cv_gas') { p.root.updateMatrix(); p.root.matrixWorldNeedsUpdate = true; } } });
    PA.forEach((o, i) => {
      const u = (rnd(i, 1) + t * (0.62 + 0.3 * rnd(i, 2))) % 1, z = -56 + 112 * u, v = rnd(i, 3) * 2 - 1, w = clamp(1 - Math.abs(z) / 22, 0, 1), q = w * w * (3 - 2 * w);
      const mid = (-7.6 + Math.min(yb, 7.6)) / 2, hf = Math.max(0.25, (Math.min(yb, 7.6) + 7.6) / 2 - 0.5);
      const ws = z > 0 ? q * 0.85 + 0.15 * (1 - u) : q;
      put(o, -0.5 - 7 * rnd(i, 4), v * 7.4 * (1 - ws) + (mid + v * hf) * ws, z, A * ends(u) * clamp(n - i, 0, 1));
    });
    const mf = A * clamp((G - 0.15) / 0.4, 0, 1);
    PM.forEach((o, i) => { const u = (i / PM.length + t * 0.75) % 1, s = rnd(i, 5) * 2 - 1; let y, z; if (u < 0.45) { y = -45 + 38 * (u / 0.45); z = (i % 2 ? 1 : -1) * 1.75; } else { const r = (u - 0.45) / 0.55; z = 1 + 55 * r; y = -7 + (8 + 6.5 * s) * E.out(r); } put(o, 0.4, y, z, mf * ends(u)); });
    PP.forEach((o, i) => { const u = (i / PP.length + t * 0.5) % 1, s = rnd(i, 6) * 2 - 1; let y, z; if (u < 0.6) { y = -40 + 32 * (u / 0.6); z = 14; } else { const r = (u - 0.6) / 0.4; z = 14 + 42 * r; y = -8 + (3.5 + 2.5 * s) * E.out(r); } put(o, 0.5, y, z, L * ends(u)); });
    PK.forEach((o, i) => { const u = (i / PK.length + t * 1.5) % 1, s = rnd(i, 7) * 2 - 1; let y, z; if (u < 0.65) { y = -62 + 54 * (u / 0.65); z = 14 + s * 3.4 * clamp((-36 - y) / 26, 0, 1); } else { const r = (u - 0.65) / 0.35; z = 14 + 26 * r * (0.5 + 0.5 * rnd(i, 8)); y = -8 + (7 + 6 * s) * E.out(r); } put(o, 1.6, y, z, K * ends(u)); });
    return [G, A, L, K, dr.at(t), Lv, fo, I, O, TM, TZ, PAv, FAv, LK, SP].map((v) => v.toFixed(3)).join(',') + (A + L + K + I + O + LK + SP > 0.02 ? 'T' + t.toFixed(3) : '');
  }

  /* ---------- inyección: mariposa, manguera, señales, chorro ---------- */
  const EC = M.EFI_CURVES, XA = pool(56, 0.75, 0xa9dcff), XF = pool(26, 1.15, 0xffb400), XS = pool(14, 1.25, 0x7fe9ff), XI = pool(5, 1.5, 0xffe14d), XJ = pool(150, 0.52, 0xffb400);
  const TIP = [27.6, 7.7], JD = [Math.sin(35 * Math.PI / 180), -Math.cos(35 * Math.PI / 180)];
  function efiApply(t) {
    const c = clk(t), vis = M.byId.ef_cuerpo.root.visible ? 1 : 0, TH = thr.at(t), F = fuel.at(t) * vis, S = sig.at(t) * vis, SI = sgi.at(t) * vis, J = spr.at(t) * vis, A = eair.at(t) * vis, D2 = den.at(t), GD = gd.at(t);
    const ang = (12 + 68 * TH) * D; M.byId.ef_mariposa.root.children[0].rotation.x = -ang;
    const along = (o, cu, u, x, k) => { const p = cu.getPointAt(clamp(u, 0, 1)); o.visible = k > 0.02; if (o.visible) { o.position.set(p.x + x, p.y, p.z); o.scale.setScalar(k); } };
    XF.forEach((o, i) => { const u = (i / XF.length + c * 0.32) % 1; along(o, EC.mang, u, 2.2, F * ends(u)); });
    XS.forEach((o, i) => { const h = i % 2, u = (Math.floor(i / 2) / 7 + c * 0.55) % 1; along(o, h ? EC.tps : EC.aire, u, 1.0, S * ends(u)); });
    XI.forEach((o, i) => { const u = (i / XI.length + c * 1.1) % 1; along(o, EC.iny, u, 1.0, SI * ends(u)); });
    /* aire: se angosta en la mariposa */
    const n = XA.length * (0.3 + 0.7 * TH) * D2, open = 0.2 + 0.8 * TH;
    XA.forEach((o, i) => { const u = (rnd(i, 21) + c * (0.5 + 0.25 * rnd(i, 22))) % 1, z = -72 + 134 * u, v = rnd(i, 23) * 2 - 1, w = clamp(1 - Math.abs(z + 14) / 16, 0, 1), q = w * w * (3 - 2 * w), sg = v < 0 ? -1 : 1;
      const edge = sg * (9 - (1 - Math.abs(v)) * 6.5 * open), y = v * 8.4 * (1 - q) + edge * q; put(o, 0.6 - 6 * rnd(i, 24), y + OY, z, A * ends(u) * clamp(n - i, 0, 1)); });
    /* chorro en pulsos: tres disparos por ciclo */
    XJ.forEach((o, i) => { const u = ((i % 3) / 3 + 0.24 * rnd(i, 25) + c * 1.15) % 1, s = rnd(i, 26) * 2 - 1, x = rnd(i, 27) * 2 - 1, r = Math.min(1, u / 0.45), d = 15.5 * E.out(r), wd = 0.42 * d * s, m = clamp((u - 0.3) / 0.7, 0, 1);
      let z = TIP[0] + JD[0] * d + JD[1] * -wd * 0.8 + 26 * m * m, y = TIP[1] + JD[1] * d + JD[0] * wd + 5 * m * (0.5 + 0.5 * s); y = clamp(y, -9.2, 9.2);
      put(o, 1.2 + 2.5 * x * r, y + OY, z, J * (0.55 + 0.45 * (1 - m)) * Math.min(1, u * 25, (1 - u) * 6) * clamp(GD * XJ.length - i, 0, 1)); });
    return ['e', TH, F, S, SI, J, A, D2, GD, drop.at(t)].map((v) => (typeof v === 'number' ? v.toFixed(3) : v)).join(',');
  }
  const datBox = $('#dats'), datEl = dats.map((d) => { const q = document.createElement('div'); q.className = 'dat'; q.innerHTML = '<div class="dt">' + d.title + '</div>' + d.rows.map((r) => '<div class="dr' + (r.hot ? ' hot' : '') + '"><div class="dh"><span>' + r.n + '</span><b></b></div><div class="db"><u></u></div></div>').join('') + (d.src ? '<div class="ds">' + d.src + '</div>' : ''); datBox.appendChild(q); return q; });
  const sloEl = $('#slo');
  function datApply(t) {
    let key = '|d'; const sv = r3(sloAt(t)); if (sloEl._v !== sv) { sloEl._v = sv; sloEl.style.opacity = sv; } key += sv;
    dats.forEach((d, i) => { const a = r3(Math.min(E.out(clamp((t - d.t0) / 0.3, 0, 1)), clamp((d.t1 - t) / 0.25, 0, 1))), q = datEl[i]; if (q._a !== a) { q._a = a; q.style.opacity = a; } if (a <= 0) return;
      d.rows.forEach((r, j) => { const v = r.k.at(t), e = q.querySelectorAll('.dr')[j]; e.querySelector('b').textContent = r.f(v); e.querySelector('u').style.width = r3(v / r.max * 100) + '%'; key += r3(v) + ';'; }); key += a; });
    return key;
  }
  const svgL = $('#labs'), labEls = labels.map((l) => { const d = document.createElement('div'); d.className = 'lab' + (l.hot ? ' hot' : ''); d.innerHTML = '<svg width="' + W + '" height="' + H + '"><line/><circle r="9"/></svg><b></b>'; d.querySelector('b').textContent = l.text; svgL.appendChild(d); return d; });
  const lv = new T.Vector3();
  const brand = $('#brand');
  function labApply(t) {
    let key = '';
    const bo = r3(brd.at(t)); if (brand._o !== bo) { brand._o = bo; brand.style.opacity = bo; } key += 'b' + bo;
    labels.forEach((l, i) => {
      const a = r3(Math.min(E.out(clamp((t - l.t0) / 0.25, 0, 1)), clamp((l.t1 - t) / 0.2, 0, 1))), d = labEls[i];
      if (d._a !== a) { d._a = a; d.style.opacity = a; }
      if (a <= 0) return;
      lv.set(0.7, CC.y + l.py, CC.z + l.pz).applyMatrix4(engine.matrixWorld).project(camera);
      const x = (lv.x + 1) / 2 * W, y = (1 - lv.y) / 2 * H, b = d.querySelector('b');
      const bw = b.offsetWidth, bx = clamp(x + l.dx - bw / 2, 48, W - 48 - bw), by = y + l.dy;
      b.style.left = bx + 'px'; b.style.top = by + 'px';
      const ln = d.querySelector('line'), c = d.querySelector('circle'); ln.setAttribute('x1', x); ln.setAttribute('y1', y); ln.setAttribute('x2', clamp(x, bx + 20, bx + bw - 20)); ln.setAttribute('y2', l.dy > 0 ? by : by + b.offsetHeight); c.setAttribute('cx', x); c.setAttribute('cy', y);
      key += i + ':' + a + ',' + x.toFixed(1) + ',' + y.toFixed(1) + ';';
    });
    return key;
  }
  const boxC = new T.Box3(); CV.forEach((id) => { if (!['cv_broca', 'cv_equis', 'cv_caja'].includes(id) && !id.startsWith('bj_')) boxC.union(M.byId[id].hb); });
  let lastMac = null;
  function macroLight(on) {
    if (on === lastMac) return; lastMac = on;
    key.intensity = on ? 0.34 : 0.72; if (!on) { lightFit(box0); ground.material.opacity = 0.3; return; }
    lightFit(boxC); ground.material.opacity = 0;
    const c = boxC.getCenter(new T.Vector3()); key.position.set(c.x + 260, c.y + 190, c.z + 120);
    const s = key.shadow.camera; s.left = -200; s.right = 200; s.top = 200; s.bottom = -200; s.near = 10; s.far = 900; s.updateProjectionMatrix();
  }

  const mt = { box: $('#mtr'), nd: $('#mtrN'), rp: $('#mtrR'), rw: $('#mtrRw') };
  function meterApply(t) {
    const v = r3(mtv.at(t)), m = mix.at(t), j = ins.at(t), R = clamp(rpm.at(t) + j * (0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7 + 1)), 0.02, 1), P = r3(pk.at(t));
    const nx = r3(50 + 45 * m), rw = r3(R * 100);
    if (mt.box._v !== v) { mt.box._v = v; mt.box.style.opacity = v; }
    mt.nd.style.left = nx + '%'; mt.rp.style.width = rw + '%'; mt.rw.style.boxShadow = P > 0 ? '0 0 ' + Math.round(26 * P) + 'px rgba(255,160,46,' + (0.9 * P).toFixed(2) + ')' : 'none';
    return '|m' + v + ',' + nx + ',' + rw + ',' + P;
  }
  /* ---------- aceite: partículas en las celdas y baño del clutch ---------- */
  const OMp = pool(120, 1, 0xf0a030), OBp = pool(120, 1, 0x3a2410), OSp = pool(120, 1, 0x6fd6ff), ODp = pool(16, 1, 0x1a1008);
  const bathBox = new T.Box3(); CLU.forEach((id) => bathBox.union(M.byId[id].hb));
  const bsz = bathBox.getSize(new T.Vector3()), bc = bathBox.getCenter(new T.Vector3());
  const bathM = new T.Mesh(new T.BoxGeometry(bsz.x * 1.15, bsz.y * 0.55, bsz.z * 1.15), new T.MeshBasicMaterial({ color: 0xf0a030, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  bathM.position.set(bc.x, bathBox.min.y + bsz.y * 0.55 / 2 - bsz.y * 0.05, bc.z); bathM.renderOrder = 4; bathM.visible = false; scene.add(bathM);
  function oilApply(t) {
    const c = clk(t), A = mo.at(t), B = so.at(t), Hh = ht.at(t), Dg = dg.at(t), Bt = bath.at(t), W = OZ.W;
    bathM.visible = Bt > 0.01; bathM.material.opacity = 0.42 * Bt;
    const thin = 3.5 * Hh * A;
    const ar = M.byId.ol_arA; if (ar.root.visible) ar.root.position.y -= thin;
    const flow = (i, k, zc, yy, s, sd) => { const v = (yy + 11) / 22, span = 2 * W, u = ((rnd(i, sd) * span + c * (6 + 30 * v)) % span + span) % span; const z = zc - W + u; return [z, Math.min(1, u / 5, (span - u) / 5)]; };
    OMp.forEach((o, i) => {
      const s = 0.7 + 2.6 * Math.pow(rnd(i, 31), 1.6), burnt = rnd(i, 33) < 0.55 * Hh;
      let yy = -10 + 20 * rnd(i, 34); yy = -11 + (yy + 11) * (1 - thin / 22);
      const [z, e] = flow(i, 0, OZ.A, yy, s, 35);
      put(o, -2 - 9 * rnd(i, 36), yy, z, burnt ? 0 : A * e * s);
      put(OBp[i], -2 - 9 * rnd(i, 36), yy, z, burnt ? A * e * s * 0.6 : 0);
    });
    OSp.forEach((o, i) => {
      const col = i % 12, row = Math.floor(i / 12), yy = -9.2 + 18.4 * (row + 0.5 * rnd(i, 41)) / 10;
      const [z, e] = flow(i, 0, OZ.B, yy, 1.6, 42);
      put(o, -2 - 9 * rnd(i, 43), yy, z, B * e * 1.55);
    });
    ODp.forEach((o, i) => { const yy = -9 + 18 * rnd(i, 51); const [z, e] = flow(i, 0, OZ.A, yy, 1, 52); put(o, -1.5, yy, z, Dg * A * e * 1.7); });
    return '|o' + [A, B, Hh, Dg, Bt].map((v) => v.toFixed(3)).join(',') + (A + B > 0.02 ? 'T' + t.toFixed(3) : '');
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
    const cvs = carbApply(t) + efiApply(t) + oilApply(t); macroLight(M.byId.ol_arA.alpha.at(t) > 0.5 || M.byId.ol_arB.alpha.at(t) > 0.5);
    const kv = kick.at(t);
    if (!inBoom) {
      const KS = M.K.KS, a = -kv * D, c = Math.cos(a), s = Math.sin(a);
      ['pedal_crank', 'eje_crank', 'wasa_crank'].forEach((id) => { const p = M.byId[id]; if (!p.root.visible) return;
        const y0 = KS.y, z0 = KS.z; p.root.rotation.x = a;
        p.root.position.y += y0 - (c * y0 - s * z0); p.root.position.z += z0 - (s * y0 + c * z0); });
    }
    return [sgCam, sg + '|k' + kv.toFixed(3) + '|w' + swv.toFixed(3) + '|f' + fkv.toFixed(2) + cvs + '#' + ps];
  }
  function seek(t, force, dry) {
    const st = state(t);
    let r = 0;
    if (st[1] !== sigC || force) { sigC = st[1]; renderer.shadowMap.needsUpdate = true; r |= 1; }
    if (st[0] !== sig3 || force) { sig3 = st[0]; r |= 1; }
    if (r && !dry) draw();
    const sh = hudApply(t) + labApply(t) + meterApply(t) + datApply(t);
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
