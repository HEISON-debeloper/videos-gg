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
  const SAFE = HK ? { cx: 960, cy: 600, hx: 760, hy: 440 } : V ? { cx: 540, cy: 790, hx: 480, hy: 500 } : { cx: 1300, cy: 540, hx: 572, hy: 498 };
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
  /* suspensión trasera: el brazo oscilante gira sobre el pasador (SP) y encoge los amortiguadores */
  const sw = new Track(0);
  const SUS = ['brazo_oscilante', 'pasador_brazo', 'amortiguadores', 'resortes_amort', 'tuercas_amort'];
  const REAR = SUS.concat(['llanta_tras', 'rin_tras', 'campana_tras', 'sprocket', 'porta_bandas_tras', 'eje_rueda_tras']);
  /* un hueco: la rueda sube rápido (el resorte se traga el golpe) y baja despacio (el amortiguador frena el regreso) */
  function hueco(t, deg, back) {
    sw.add(t, t + 0.2, deg || 8, E.out).add(t + 0.2, t + 0.2 + (back || 0.9), 0, E.ioq);
    EV.push({ k: 'in', t: t + 0.12 });
    return mark(t + 0.3 + (back || 0.9));
  }
  const ROLL = 260; /* grados de cigüeñal por segundo: la rueda va rodando */
  /* ---------- eslabón en corte (didáctico, ampliado): celda A sin retenes (izquierda), celda B con retenes (derecha) ---------- */
  const has = (ids) => ids.filter((id) => M.byId[id]);
  const HIDE0 = ['guardacadena', 'cub_cadena'];
  const BIKE = parts.filter((p) => !HIDE0.includes(p.id));
  const bikeOff = (t, d) => BIKE.forEach((p) => p.alpha.add(t, t + (d || 0.45), 0, E.ioq));
  const bikeOn = (t, d) => BIKE.forEach((p) => p.alpha.add(t, t + (d || 0.45), 1, E.ioq));
  const c0 = box0.getCenter(new T.Vector3());
  const CUT = new T.Group(); CUT.position.copy(c0); scene.add(CUT);
  const ORG = new T.Color(ORANGE), RED = new T.Color(0xff3b30);
  const cells = {};
  const half = (grp, r0, r1, y0, y1, m, mc) => {
    const h = y1 - y0, yc = (y0 + y1) / 2, S = 56;
    const o = new T.Mesh(new T.CylinderGeometry(r1, r1, h, S, 1, true, Math.PI / 2, Math.PI), m); o.position.y = yc; grp.add(o);
    if (r0 > 0.5) { const i = new T.Mesh(new T.CylinderGeometry(r0, r0, h, S, 1, true, Math.PI / 2, Math.PI), m); i.material = m; i.position.y = yc; i.geometry.scale(1, 1, 1); i.material.side = T.DoubleSide; grp.add(i); }
    const tg = new T.RingGeometry(Math.max(r0, 0.01), r1, S, 1, 0, Math.PI); tg.rotateX(-Math.PI / 2); const tp = new T.Mesh(tg, m); tp.position.y = y1; grp.add(tp);
    const bg = new T.RingGeometry(Math.max(r0, 0.01), r1, S, 1, Math.PI, Math.PI); bg.rotateX(Math.PI / 2); const bp = new T.Mesh(bg, m); bp.position.y = y0; grp.add(bp);
    [1, -1].forEach((s) => { const c = new T.Mesh(new T.PlaneGeometry(r1 - r0, h), mc); c.position.set(s * (r0 + r1) / 2, yc, 0.25); grp.add(c); });
  };
  const plate = (grp, rh, L, y0, y1, D, m, mc) => {
    const h = y1 - y0, yc = (y0 + y1) / 2;
    [1, -1].forEach((s) => {
      const b = new T.Mesh(new T.BoxGeometry(L - rh, h, D), m); b.position.set(s * (L + rh) / 2, yc, -D / 2); grp.add(b);
      const c = new T.Mesh(new T.PlaneGeometry(L - rh, h), mc); c.position.set(s * (L + rh) / 2, yc, 0.3); grp.add(c);
    });
  };
  function buildCell(k, xo, seal) {
    const g = new T.Group(); g.position.x = xo; CUT.add(g);
    const mk = (o) => new T.MeshStandardMaterial(Object.assign({ metalness: 0.6, roughness: 0.38, envMapIntensity: 0.38, emissive: 0x000000 }, o));
    const C = { g, seal, mats: {}, grp: {} };
    const cat = (n, o, oc) => { C.mats[n] = [mk(o), mk(oc)]; C.grp[n] = new T.Group(); g.add(C.grp[n]); return C.mats[n]; };
    const GO = seal ? 12 : 5, OY0 = 58 + GO, OY1 = OY0 + 18, PY = OY1 + 5;
    C.oy = 58 + GO / 2; C.py = PY;
    const pn = cat('pasador', { color: 0xdfe4ea, metalness: 0.8, roughness: 0.22 }, { color: 0xf4f6f8, metalness: 0.1, roughness: 0.6 });
    const bu = cat('buje', { color: 0x5f86b3, metalness: 0.5, roughness: 0.35 }, { color: 0x8fb4dc, metalness: 0.1, roughness: 0.6 });
    const ro = cat('rodillo', { color: 0x6c7682, metalness: 0.6, roughness: 0.32 }, { color: 0x9da7b2, metalness: 0.1, roughness: 0.6 });
    const pi = cat('pinter', { color: 0x3c444f, metalness: 0.55, roughness: 0.4 }, { color: 0x6b7683, metalness: 0.1, roughness: 0.65 });
    const pe = cat('pexter', { color: 0x2a3038, metalness: 0.55, roughness: 0.4 }, { color: 0x535d69, metalness: 0.1, roughness: 0.65 });
    const gr = cat('grasa', { color: 0xffb347, metalness: 0, roughness: 0.35, emissive: 0x5a3000, transparent: true }, { color: 0xffc15e, metalness: 0, roughness: 0.4, emissive: 0x5a3000, transparent: true });
    C.pin = new T.Group(); C.grp.pasador.add(C.pin);
    half(C.pin, 0, 12.5, -PY, PY, pn[0], pn[1]);
    half(C.grp.grasa, 12.5, 17, -58, 58, gr[0], gr[1]);
    half(C.grp.buje, 17, 23, -58, 58, bu[0], bu[1]);
    half(C.grp.rodillo, 25, 36, -40, 40, ro[0], ro[1]);
    [1, -1].forEach((s) => {
      plate(C.grp.pinter, 23, 120, s > 0 ? 40 : -58, s > 0 ? 58 : -40, 50, pi[0], pi[1]);
      plate(C.grp.pexter, 12.5, 135, s > 0 ? OY0 : -OY1, s > 0 ? OY1 : -OY0, 56, pe[0], pe[1]);
    });
    if (seal) {
      const rb = cat('reten', { color: 0x1d1f23, metalness: 0, roughness: 0.75 }, { color: 0x3b3f45, metalness: 0, roughness: 0.8 });
      [1, -1].forEach((s) => {
        const tg = new T.TorusGeometry(30, 6, 18, 56, Math.PI); tg.rotateX(-Math.PI / 2);
        const o = new T.Mesh(tg, rb[0]); o.position.y = s * C.oy; C.grp.reten.add(o);
        [1, -1].forEach((q) => { const c = new T.Mesh(new T.CircleGeometry(6, 24), rb[1]); c.position.set(q * 30, s * C.oy, 0.3); C.grp.reten.add(c); });
      });
    }
    /* partículas: agua (azul) y polvo/arena (café) */
    C.pts = [];
    const pm = [new T.MeshStandardMaterial({ color: 0x3d8bff, emissive: 0x0b2a66, roughness: 0.3, metalness: 0 }), new T.MeshStandardMaterial({ color: 0x7a5530, emissive: 0x24160a, roughness: 0.9, metalness: 0 })];
    const sg = new T.SphereGeometry(3.6, 10, 8);
    for (let i = 0; i < 28; i++) {
      const sx = i % 2 ? 1 : -1, sy = (i >> 1) % 2 ? 1 : -1, o = new T.Mesh(sg, pm[(i >> 2) % 2]);
      o.visible = false; g.add(o);
      C.pts.push({ o, sx, sy, d: ((i * 37) % 28) / 28 * 0.55, z: -5 - ((i * 13) % 7) * 4, j: ((i * 29) % 11) / 11 - 0.5 });
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    C.vis = new Track(0); C.hl = {}; Object.keys(C.mats).forEach((n) => { C.hl[n] = new Track(0); });
    C.part = new Track(0); C.wear = new Track(0); C.dirty = new Track(0); C.gone = new Track(0); C.dmg = new Track(0);
    cells[k] = C;
    return C;
  }
  buildCell('A', -190, false); buildCell('B', 190, true);
  CUT.updateMatrixWorld(true);
  const cbox = (k) => new T.Box3().setFromObject(cells[k].g);
  const BA = cbox('A'), BB = cbox('B');
  const cpos = (k, x, y, z) => new T.Vector3(x, y, z || 0).add(cells[k].g.position).add(CUT.position);
  const nearBox = (k, x, y, r) => { const c = cpos(k, x, y, 0); return new T.Box3(c.clone().sub(new T.Vector3(r * 1.3, r, r * 0.5)), c.clone().add(new T.Vector3(r * 1.3, r, 4))); };
  const dv = (az, el) => dirOf(az === undefined ? 0 : az, el === undefined ? 0.16 : el);
  const VA = (pad, az, el) => fitBoxes([BA], dv(az, el), pad || 1.12);
  const VBc = (pad, az, el) => fitBoxes([BB], dv(az, el), pad || 1.12);
  const VAB = (pad, az, el) => fitBoxes([BA, BB], dv(az, el), (pad || 1.06) * 0.82);
  const VN = (k, x, y, r, az, el) => fitBoxes([nearBox(k, x, y, r)], dv(az, el), 1.0);
  const cellOn = (k, t) => cells[k].vis.add(t, t + 0.4, 1, E.out);
  const cellOff = (k, t) => cells[k].vis.add(t, t + 0.3, 0, E.ioq);
  const hl = (k, n, t, hold) => { EV.push({ k: 'hit', t }); cells[k].hl[n].add(t, t + 0.25, 1, E.out).add(t + (hold || 1.2), t + (hold || 1.2) + 0.3, 0, E.ioq); return mark(t + (hold || 1.2) + 0.3); };
  const labels = [];
  const lab = (t0, t1, text, k, x, y, dx, dy, hot) => labels.push({ t0, t1, text, p: k ? cpos(k, x, y, 2) : new T.Vector3(x, y, 0), dx, dy, hot });
  const slow = [];
  const dats = [];
  const dat = (t0, t1, title, rows, src) => dats.push({ t0, t1, title, rows, src });
  const tk = (v0, segs) => { const k = new Track(v0); segs.forEach((s) => k.add(s[0], s[1], s[2], s[3] || E.io)); k.done(); return k; };
  const CH = has(['cadena', 'pin_salida', 'sprocket']);
  const KIT = CH.concat(has(['brazo_oscilante', 'rin_tras', 'tensores_cadena']));
  HIDE0.forEach((id) => { if (M.byId[id]) M.byId[id].alpha.add(0, 0.01, 0); });
  const mkA = new Track(0), mkG = new T.Group(); mkG.userData.mat = {}; mkG.visible = false;
  const lvl = (v) => ['', 'Poco', 'Medio', 'Mucho'][Math.round(v)] || '';
  const cost = (v) => (v < 0.5 ? '' : '$'.repeat(Math.max(1, Math.round(v))));

  PLAN.s00 = function (S) {
    const x = S.mk('x'), y = S.mk('y'), z = S.mk('z'), w = S.mk('w'), end = S.a0 + S.dur;
    const p0 = fitIds(ALL, dirOf(-100, 0.12), 1.04); p0.az = (-100 * Math.PI) / 180;
    camTo(S.t0, p0);
    fade.add(S.t0 + 0.02, S.t0 + 0.2, 0, E.ioq);
    ttl.add(S.t0 + 0.1, S.t0 + 0.4, 1, E.out).add(x - 0.3, x, 0, E.ioq);
    camTo(S.t0 + 0.2, fitIds(KIT, dirOf(-95, 0.16), 1.08), 1.3, { ease: E.ioq });
    flash(S.t0 + 0.5, ['cadena'], 1.0);
    hud.add(x - 0.1, x + 0.2, 1, E.out);
    bikeOff(x - 0.3); cellOn('B', x - 0.15);
    camTo(x - 0.3, VBc(1.06, 18), 0.8);
    cardT(x, 'Opción 1', 'Cadena con retenes', ''); hl('B', 'reten', x + 0.3, 1.1); lab(x + 0.3, z, 'Con retenes', 'B', 0, 92, 0, -100, 1);
    cellOn('A', y - 0.25); camTo(y - 0.3, VA(1.06, -18), 0.8);
    cardT(y, 'Opción 2', 'Cadena sin retenes', ''); EV.push({ k: 'hit', t: y + 0.2 }); lab(y + 0.3, z, 'Sin retenes', 'A', 0, 86, 0, -100, 1);
    camTo(z - 0.1, VAB(1.08), 1.3, { ease: E.io });
    cardT(z, 'Por dentro, en 3D', 'Qué cambia en tu moto', '');
    lab(z + 0.3, end + 0.4, 'Sin retenes', 'A', 0, 86, 0, -130, 1); lab(z + 0.3, end + 0.4, 'Con retenes', 'B', 0, 92, 0, -130, 1);
    cardT(w, 'Y al final', 'Cuál te conviene', '');
    mark(end + 0.3);
  };
  PLAN.s01 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), end = S.a0 + S.dur;
    cellOff('A', S.t0); cellOff('B', S.t0); bikeOn(S.t0 + 0.05);
    camTo(S.t0 + 0.05, fitIds(KIT, dirOf(-92, 0.14), 1.06), 1.1);
    cardT(a, 'Primero', '¿Dónde se gasta una cadena?', '');
    cardT(b, 'No es por fuera', 'Es por dentro', ''); flash(b + 0.1, ['cadena'], 1.0);
    bikeOff(c - 0.35); cellOn('A', c - 0.2); camTo(c - 0.35, VA(1.08, -12), 0.9);
    cardT(c, 'Aquí adentro', 'Entre el pasador y el buje', 'De cada eslabón.');
    hl('A', 'pasador', c + 1.2, 1.4); lab(c + 1.2, d - 0.1, 'Pasador', 'A', 0, 76, -250, -120, 1);
    hl('A', 'buje', c + 2.3, 1.4); lab(c + 2.3, d - 0.1, 'Buje', 'A', 20, -50, 240, 120, 1);
    lab(c + 3.0, d - 0.1, 'Rodillo', 'A', -30, -10, -300, 80, 0); lab(c + 3.2, d - 0.1, 'Platinas', 'A', 90, 49, 230, -110, 0);
    cellOff('A', d - 0.2); bikeOn(d - 0.25);
    camTo(d - 0.25, fitIds(has(['pin_salida', 'sprocket', 'cadena', 'rin_tras']), dirOf(-90, 0.1), 1.05), 1.0);
    cardT(d, 'Cada vez que dobla', 'En el piñón y el sprocket', ''); flash(d + 0.7, has(['pin_salida']), 1.0); flash(d + 1.9, has(['sprocket']), 1.0);
    cardT(d + 2.9, 'Pasador y buje', 'Se rozan', '');
    cardT(e, 'Y cuando se gastan', 'La cadena se estira', ''); flash(e + 0.4, ['cadena'], 1.6);
    camTo(e - 0.1, fitIds(KIT, dirOf(-98, 0.16), 1.06), 1.2, { ease: E.ioq });
    dat(e + 0.3, end + 0.6, 'Desgaste por dentro', [
      { n: 'Pasador y buje', k: tk(0, [[e + 0.4, e + 1.8, 80, E.io]]), max: 100, f: (v) => (v < 30 ? 'Nuevos' : v < 60 ? 'Se gastan' : 'Gastados'), hot: 1 },
      { n: 'Largo de la cadena', k: tk(40, [[e + 1.0, e + 2.3, 88, E.io]]), max: 100, f: (v) => (v < 55 ? 'Normal' : 'Se estira'), red: 80 }
    ], 'Ilustración: no es una medida.');
    mark(end + 0.6);
  };
  PLAN.s02 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), end = S.a0 + S.dur, A = cells.A;
    bikeOff(S.t0); cellOn('A', S.t0 + 0.1);
    camTo(S.t0 + 0.05, VA(1.04, -8), 1.0);
    cardT(a, 'Sin retenes', 'La grasa se va saliendo', '');
    hl('A', 'grasa', a + 0.4, 2.2); A.gone.add(a + 1.0, b + 0.4, 1, E.io); lab(a + 0.5, b, 'Grasa de fábrica', 'A', -15, 30, -280, -60, 1);
    camTo(b - 0.15, VN('A', 60, A.oy - 15, 115, -10, 0.14), 1.0, { ease: E.ioq });
    cardT(b, 'Por la ranura', 'Entre las platinas', ''); hl('A', 'pinter', b + 0.2, 1.0); hl('A', 'pexter', b + 0.2, 1.0);
    lab(b + 0.3, c + 0.2, 'Ranura', 'A', 95, A.oy, 0, -170, 1);
    camTo(c - 0.1, VA(1.0, -6), 1.0);
    cardT(c, 'Se meten', 'Agua, polvo y arena', '');
    A.part.add(c, d + 0.6, 1, E.lin); slow.push([c - 0.1, d + 0.2]);
    lab(c + 0.6, d, 'Agua', 'A', -120, A.oy, -120, -150, 0); lab(c + 1.4, d, 'Polvo y arena', 'A', 125, -A.oy, 150, 110, 0);
    cardT(d, 'Eso hace una pasta', 'Que lija el pasador', ''); A.dirty.add(d - 0.2, d + 0.8, 1, E.io); A.wear.add(d + 0.4, e + 0.8, 1, E.io);
    hl('A', 'pasador', d + 0.6, 2.4); lab(d + 0.6, end + 0.5, 'Se gasta', 'A', 0, 76, -250, -120, 1);
    camTo(d - 0.1, VN('A', 0, 10, 115, -6, 0.12), 1.2, { ease: E.ioq });
    dat(d + 0.5, end + 0.6, 'Desgaste del pasador', [
      { n: 'Sin retenes', k: tk(0, [[d + 0.6, e + 1.2, 85, E.io]]), max: 100, f: (v) => (v < 30 ? 'Poco' : v < 65 ? 'Avanza' : 'Rápido'), hot: 1, red: 70 }
    ], 'Ilustración: no es una medida.');
    cardT(e, 'Por eso', 'Lubrícala muy seguido', '');
    mark(end + 0.6);
  };
  PLAN.s03 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), end = S.a0 + S.dur, B = cells.B;
    cellOff('A', S.t0); cellOn('B', S.t0 + 0.1);
    camTo(S.t0 + 0.05, VBc(1.04, 8), 1.0);
    cardT(a, 'Con retenes', 'Anillos de caucho', 'Entre las platinas.');
    hl('B', 'reten', a + 1.6, 1.8); lab(a + 1.6, b + 0.2, 'Retén (o-ring)', 'B', 30, B.oy, 230, -150, 1); lab(a + 1.8, b + 0.2, 'Retén', 'B', -30, -B.oy, -260, -70, 1);
    camTo(a + 1.2, VN('B', 40, B.oy - 15, 115, 10, 0.14), 1.2, { ease: E.ioq });
    cardT(b, 'Encierran', 'La grasa adentro', ''); hl('B', 'grasa', b + 0.3, 1.8); lab(b + 0.3, c, 'Grasa encerrada', 'B', 15, 20, 280, 60, 1);
    camTo(b, VBc(1.0, 6), 1.0);
    cardT(c, 'Y no dejan entrar', 'Ni agua ni mugre', ''); B.part.add(c, d + 0.5, 1, E.lin); slow.push([c - 0.1, d + 0.1]);
    hl('B', 'reten', c + 1.2, 1.4);
    cardT(d, 'Resultado', 'El pasador se gasta más despacio', '');
    cellOn('A', d - 0.3); cells.A.wear.add(d - 0.3, d, 1); camTo(d - 0.3, VAB(1.08), 1.1);
    dat(d + 0.1, end + 0.7, 'Desgaste del pasador', [
      { n: 'Sin retenes', k: tk(0, [[d + 0.2, d + 1.2, 85, E.out]]), max: 100, f: (v) => (v < 65 ? '…' : 'Rápido'), red: 70 },
      { n: 'Con retenes', k: tk(0, [[d + 0.5, d + 2.2, 30, E.io]]), max: 100, f: (v) => 'Despacio', hot: 1 }
    ], 'Ilustración: depende del uso y del mantenimiento.');
    lab(d + 0.3, end + 0.6, 'Sin retenes', 'A', 0, 86, 0, -130, 0); lab(d + 0.3, end + 0.6, 'Con retenes', 'B', 0, 92, 0, -130, 1);
    cardT(e, 'Y la cadena', 'Dura bastante más', ''); EV.push({ k: 'ban', t: e + 0.1 });
    mark(end + 0.7);
  };
  PLAN.s04 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f'), end = S.a0 + S.dur, B = cells.B;
    camTo(S.t0 + 0.05, VAB(1.1, 0, 0.2), 1.1);
    cardT(a, 'Con o sin retenes', 'Ventajas y desventajas', '');
    lab(S.t0 + 0.2, f - 0.2, 'Sin retenes', 'A', 0, 86, 0, -130, 0); lab(S.t0 + 0.2, f - 0.2, 'Con retenes', 'B', 0, 92, 0, -130, 1);
    cardT(b, 'Sin retenes', 'Más barata', ''); hl('A', 'pexter', b + 0.2, 1.0);
    cardT(c, 'Sin retenes', 'Un poquito menos de roce', 'Pero hay que lubricarla muy seguido.');
    dat(b - 0.1, f - 0.2, 'Comparación', [
      { n: 'Precio · sin retenes', k: tk(0, [[b, b + 0.6, 1, E.out]]), max: 3, f: cost },
      { n: 'Precio · con retenes', k: tk(0, [[d, d + 0.6, 3, E.out]]), max: 3, f: cost, hot: 1 },
      { n: 'Lubricar · sin retenes', k: tk(0, [[c + 2.4, c + 3.0, 3, E.out]]), max: 3, f: (v) => (v < 0.5 ? '' : 'Muy seguido') },
      { n: 'Duración · con retenes', k: tk(0, [[e, e + 0.8, 3, E.out]]), max: 3, f: (v) => (v < 0.5 ? '' : 'Más'), hot: 1 }
    ], 'Comparación general: depende de la marca y del uso.');
    cardT(d, 'Con retenes', 'Cuesta más', ''); hl('B', 'reten', d + 0.2, 1.0);
    cardT(e, 'Con retenes', 'Dura más y pide menos', 'Menos mantenimiento.'); EV.push({ k: 'hit', t: e + 0.3 });
    camTo(f - 0.2, VN('B', 35, B.oy - 15, 115, 10, 0.14), 1.1, { ease: E.ioq }); cellOff('A', f - 0.1);
    banner(f - 0.1, f + 2.4, 'Ojo', 'NADA DE GASOLINA', 'ni hidrolavadora de cerca: dañan los retenes');
    B.dmg.add(f + 2.4, f + 3.4, 1, E.io); lab(f + 2.6, f + 5.0, 'Retén dañado', 'B', 30, B.oy, 230, -150, 1);
    cardT(f + 2.4, 'Gasolina e hidrolavadora', 'Dañan los retenes', '');
    B.dmg.add(f + 5.0, f + 5.6, 0, E.ioq);
    cardT(f + 5.15, 'Límpiala con', 'Desengrasante para cadenas', ''); hl('B', 'reten', f + 5.5, 1.2);
    camTo(f + 5.0, VBc(1.08, 10), 1.0);
    mark(end + 0.6);
  };
  PLAN.s05 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f'), g = S.mk('g');
    cellOn('A', S.t0); camTo(S.t0 + 0.05, VAB(1.1, 0, 0.12), 1.1);
    cardT(a, 'Entonces', '¿Cuál le pongo yo?', '');
    camTo(b - 0.1, VA(1.08, -10), 1.1);
    cardT(b, 'Poco uso, en ciudad', 'Y la lubricas seguido', '');
    cardT(c, 'Te sirve', 'Sin retenes', ''); EV.push({ k: 'ban', t: c }); lab(c, d, 'Te sirve', 'A', 0, 86, 0, -130, 1);
    camTo(d - 0.1, VBc(1.08, 10), 1.1);
    cardT(d, 'Trabajo todos los días', 'Lluvia, polvo, pasajero o carga', '');
    cardT(e, 'Vale la pena', 'Con retenes', ''); EV.push({ k: 'ban', t: e }); lab(e, f, 'Vale la pena', 'B', 0, 92, 0, -130, 1); hl('B', 'reten', e + 0.2, 1.2);
    cellOff('A', f - 0.25); cellOff('B', f - 0.25); bikeOn(f - 0.25);
    camTo(f - 0.25, fitIds(KIT, dirOf(-92, 0.14), 1.06), 1.2);
    cardT(f, 'Sea cual sea', 'Misma medida y eslabones', 'Los que dice el manual de tu moto.'); flash(f + 0.4, ['cadena'], 2.2);
    cardT(f + 3.9, 'Piñón y sprocket gastados', 'Cambia el kit completo', ''); flash(f + 4.3, has(['pin_salida', 'sprocket']), 2.0);
    hud.add(g, g + 0.3, 0, E.ioq); endc.add(g + 0.1, g + 0.5, 1, E.out);
    const p1 = fitIds(ALL, dirOf(-60, 0.2), 1.12);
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
  th.add(0, TOTAL + 1, 2200 * (TOTAL + 1), E.lin); sw.done(); mkA.done();
  Object.values(cells).forEach((C) => { [C.vis, C.part, C.wear, C.dirty, C.gone, C.dmg].concat(Object.values(C.hl)).forEach((k) => k.done()); });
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
  const datBox = $('#dats'), datEl = dats.map((d) => { const q = document.createElement('div'); q.className = 'dat'; q.innerHTML = '<div class="dt">' + d.title + '</div>' + d.rows.map((r) => '<div class="dr' + (r.hot ? ' hot' : '') + '"><div class="dh"><span>' + r.n + '</span><b></b></div><div class="db"><u></u></div></div>').join('') + (d.src ? '<div class="ds">' + d.src + '</div>' : ''); datBox.appendChild(q); return q; });
  const sloEl = $('#slo');
  function datApply(t) {
    let key = '|d'; const sv = r3(sloAt(t)); if (sloEl._v !== sv) { sloEl._v = sv; sloEl.style.opacity = sv; } key += sv;
    dats.forEach((d, i) => { const a = r3(Math.min(E.out(clamp((t - d.t0) / 0.3, 0, 1)), clamp((d.t1 - t) / 0.25, 0, 1))), q = datEl[i]; if (q._a !== a) { q._a = a; q.style.opacity = a; } if (a <= 0) return;
      d.rows.forEach((r, j) => { const v = r.k.at(t), e = q.querySelectorAll('.dr')[j]; e.querySelector('b').textContent = r.f(v); e.querySelector('u').style.width = r3(v / r.max * 100) + '%'; e.classList.toggle('red', !!r.red && v >= r.red); key += r3(v) + ';'; }); key += a; });
    return key;
  }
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

  /* ---------- eslabón en corte: visibilidad, resaltes, grasa, desgaste, partículas ---------- */
  const AMB = new T.Color(0xffb347), BRN = new T.Color(0x4a3420), RB0 = new T.Color(0x1d1f23), RBD = new T.Color(0x9a8c7c), tc1 = new T.Color();
  const lerp3 = (a, b, u) => a + (b - a) * u;
  function pathA(C, p, u) {
    const sx = p.sx, sy = p.sy, oy = C.oy;
    if (C.seal) {
      /* llegan por la ranura y se quedan contra el retén */
      const x = u < 0.85 ? lerp3(150, 38, u / 0.85) : lerp3(38, 44, (u - 0.85) / 0.15);
      return [sx * (x + p.j * 6), sy * (oy + p.j * 4), p.z];
    }
    if (u < 0.6) return [sx * lerp3(150, 16, u / 0.6), sy * (oy + p.j * 1.5), p.z];
    return [sx * (14.6 + p.j * 1.6), sy * lerp3(oy - 2, 8 + Math.abs(p.j) * 30, (u - 0.6) / 0.4), -6 - Math.abs(p.j) * 6];
  }
  function cutApply(t) {
    let key = '';
    for (const k in cells) {
      const C = cells[k], v = C.vis.at(t);
      C.g.visible = v > 0.01; C.g.scale.setScalar(0.72 + 0.28 * v);
      key += k + v.toFixed(3);
      if (!C.g.visible) continue;
      for (const n in C.mats) {
        const h = C.hl[n].at(t);
        C.mats[n].forEach((m, i) => {
          if (n === 'grasa') {
            const dI = C.dirty.at(t), go = C.gone.at(t);
            m.color.copy(i ? AMB : AMB).lerp(BRN, dI); m.opacity = 1 - 0.6 * go * (1 - dI);
            m.emissive.setRGB(0.35 * (1 - dI), 0.19 * (1 - dI), 0).lerp(ORG, h * 0.6);
          } else if (n === 'reten') {
            const dm = C.dmg.at(t); m.color.copy(RB0).lerp(RBD, dm); if (i) m.color.offsetHSL(0, 0, 0.08);
            m.emissive.copy(ORG).multiplyScalar(0.55 * h).lerp(RED, dm * 0.35);
          } else m.emissive.copy(ORG).multiplyScalar(0.5 * h);
        });
        key += h.toFixed(3);
      }
      const w = C.wear.at(t); C.pin.scale.set(1 - 0.16 * w, 1, 1 - 0.16 * w);
      const P = C.part.at(t);
      C.pts.forEach((p) => {
        const u = clamp((P - p.d) / 0.45, 0, 1);
        p.o.visible = u > 0 && P < 0.999 || (u > 0 && !C.seal);
        if (C.seal && P >= 0.999) p.o.visible = false;
        if (!p.o.visible) return;
        const q = pathA(C, p, u); p.o.position.set(q[0], q[1], q[2]);
      });
      key += w.toFixed(3) + P.toFixed(4) + C.dirty.at(t).toFixed(3) + C.gone.at(t).toFixed(3) + C.dmg.at(t).toFixed(3);
    }
    return key + '|';
  }
  const svgL = $('#labs'), labEls = labels.map((l) => { const d = document.createElement('div'); d.className = 'lab' + (l.hot ? ' hot' : ''); d.innerHTML = '<svg width="' + W + '" height="' + H + '"><line/><circle r="9"/></svg><b></b>'; d.querySelector('b').textContent = l.text; svgL.appendChild(d); return d; });
  const lv = new T.Vector3();
  function labApply(t) {
    let key = '';
    labels.forEach((l, i) => {
      const a = r3(Math.min(E.out(clamp((t - l.t0) / 0.25, 0, 1)), clamp((l.t1 - t) / 0.2, 0, 1))), d = labEls[i];
      if (d._a !== a) { d._a = a; d.style.opacity = a; }
      if (a <= 0) return;
      lv.copy(l.p).project(camera);
      const x = (lv.x + 1) / 2 * W, y = (1 - lv.y) / 2 * H, b = d.querySelector('b');
      const bw = b.offsetWidth, bx = clamp(x + l.dx - bw / 2, 48, W - 48 - bw), by = y + l.dy;
      b.style.left = bx + 'px'; b.style.top = by + 'px';
      const ln = d.querySelector('line'), c = d.querySelector('circle'); ln.setAttribute('x1', x); ln.setAttribute('y1', y); ln.setAttribute('x2', clamp(x, bx + 20, bx + bw - 20)); ln.setAttribute('y2', l.dy > 0 ? by : by + b.offsetHeight); c.setAttribute('cx', x); c.setAttribute('cy', y);
      key += i + ':' + a + ',' + x.toFixed(1) + ',' + y.toFixed(1) + ';';
    });
    return key;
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
    const mv = mkA.at(t); mkG.visible = mv > 0.002; mkG.userData.mat.opacity = mv; mkG.scale.setScalar(0.85 + 0.15 * mv);
    const swv = sw.at(t);
    if (!inBoom) applySwing(swv * D);
    const kv = kick.at(t);
    if (!inBoom) {
      const KS = M.K.KS, a = -kv * D, c = Math.cos(a), s = Math.sin(a);
      ['pedal_crank', 'eje_crank', 'wasa_crank'].forEach((id) => { const p = M.byId[id]; if (!p.root.visible) return;
        const y0 = KS.y, z0 = KS.z; p.root.rotation.x = a;
        p.root.position.y += y0 - (c * y0 - s * z0); p.root.position.z += z0 - (s * y0 + c * z0); });
    }
    const cs = cutApply(t);
    return [sgCam, cs + sg + '|k' + kv.toFixed(3) + '|w' + swv.toFixed(3) + '|m' + mv.toFixed(3) + '#' + ps];
  }
  function seek(t, force, dry) {
    const st = state(t);
    let r = 0;
    if (st[1] !== sigC || force) { sigC = st[1]; renderer.shadowMap.needsUpdate = true; r |= 1; }
    if (st[0] !== sig3 || force) { sig3 = st[0]; r |= 1; }
    if (r && !dry) draw();
    const sh = hudApply(t) + datApply(t) + labApply(t);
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
