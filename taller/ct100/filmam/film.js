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
  /* ---------- bujías en corte (didácticas, ampliadas): celda A normal de níquel (izquierda), celda B de iridio (derecha) ---------- */
  const has = (ids) => ids.filter((id) => M.byId[id]);
  const BIKE = parts;
  const bikeOff = (t, d) => BIKE.forEach((p) => p.alpha.add(t, t + (d || 0.45), 0, E.ioq));
  const bikeOn = (t, d) => BIKE.forEach((p) => p.alpha.add(t, t + (d || 0.45), 1, E.ioq));
  const c0 = box0.getCenter(new T.Vector3());
  const CUT = new T.Group(); CUT.position.copy(c0); scene.add(CUT);
  const ORG = new T.Color(ORANGE), HOT = new T.Color(0xff4a12);
  const TAU = Math.PI * 2;
  const cells = {};
  const CUTW = [Math.PI / 4, Math.PI * 1.5]; /* corte de 90° mirando a la cámara */
  const lathe = (pts, cut, seg) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg || 64, cut ? CUTW[0] : 0, cut ? CUTW[1] : TAU);
  function newCell(k, xo) {
    const g = new T.Group(); g.position.x = xo; CUT.add(g);
    const C = { g, mats: {}, hl: {}, tracks: [] };
    C.mat = (n, o) => { const m = new T.MeshStandardMaterial(Object.assign({ metalness: 0.6, roughness: 0.38, envMapIntensity: 0.4, emissive: 0x000000, transparent: true, side: T.DoubleSide }, o)); m.userData.e0 = new T.Color(o.emissive || 0); (C.mats[n] = C.mats[n] || []).push(m); if (!C.hl[n]) C.hl[n] = new Track(0); return m; };
    C.tr = (v) => { const q = new Track(v || 0); C.tracks.push(q); return q; };
    C.vis = C.tr(0); C.spark = C.tr(0); C.miss = C.tr(0); C.wear = C.tr(0); C.heat = C.tr(0); C.big = C.tr(0);
    cells[k] = C; return C;
  }
  /* ---------- ruedas en corte: media rueda (la de atrás) cortada por el plano del eje, vista de frente ---------- */
  const RR = 216; /* radio del rin de 17 pulgadas, mm */
  const TIRE = { A: { w: 76, h: 76, bw: 47 }, B: { w: 92, h: 80, bw: 47 }, P: { w: 98, h: 90, bw: 28 } };
  function tireProf(o, th) {
    /* perfil cerrado de la llanta (afuera y adentro) en coordenadas (x lateral, r radial) */
    const a = o.w / 2, c = RR + 0.5 * o.h, b = o.h * 0.55, b0 = 0.98, bx = o.bw / 2 + 1, N = 30, out = [[-bx, RR + 1]], inn = [[bx - th * 0.9, RR + 3]];
    for (let i = 0; i <= N; i++) { const be = -b0 + (Math.PI + 2 * b0) * (i / N); out.push([-a * Math.cos(be), c + b * Math.sin(be)]); }
    out.push([bx, RR + 1]);
    for (let i = N; i >= 0; i--) { const be = -b0 + (Math.PI + 2 * b0) * (i / N); inn.push([-(a - th) * Math.cos(be), c + (b - th) * Math.sin(be)]); }
    inn.push([-bx + th * 0.9, RR + 3]);
    return out.concat(inn);
  }
  function tubeProf(o) { const a = o.w / 2 - 8, c = RR + 0.5 * o.h + 1, b = o.h * 0.55 - 9, p = []; for (let i = 0; i < 36; i++) { const be = (i / 36) * TAU; p.push([a * Math.cos(be) * 0.97, c + b * Math.sin(be) * (Math.sin(be) < 0 ? 0.82 : 1)]); } return p; }
  function rimProf(o) { const h = o.bw / 2; return [[-h - 4, RR + 9], [-h - 4, RR - 5], [-11, RR - 7], [-11, RR - 20], [11, RR - 20], [11, RR - 7], [h + 4, RR - 5], [h + 4, RR + 9], [h, RR + 9], [h, RR], [-h, RR], [-h, RR + 9]]; }
  const HALF = [Math.PI / 2, Math.PI];
  function ring(prof, mat, grp) {
    /* gira el perfil alrededor del eje (x) solo en la mitad de atrás y tapa los dos cortes (arriba y abajo) */
    const g = new T.LatheGeometry(prof.concat([prof[0]]).map(([x, r]) => new T.Vector2(r, x)), 72, HALF[0], HALF[1]);
    const m = new T.Mesh(g, mat); m.rotation.z = -Math.PI / 2; grp.add(m);
    const sh = new T.Shape(prof.map(([x, r]) => new T.Vector2(x, r)));
    const cap = new T.ShapeGeometry(sh);
    const top = new T.Mesh(cap, mat); top.position.z = 0.3; grp.add(top);
    const bot = new T.Mesh(cap, mat); bot.scale.y = -1; bot.position.z = 0.3; grp.add(bot);
    return m;
  }
  function wheel(k, xo) {
    const C = newCell(k, xo), g = C.g;
    C.ghost = C.tr(0); C.pinch = C.tr(0); C.lift = C.tr(0); C.splash = C.tr(0); C.patch = C.tr(0); C.roll = C.tr(0);
    const mRub = C.mat('llanta', { color: 0x26272a, metalness: 0.05, roughness: 0.82 });
    const mTub = C.mat('camara', { color: 0x6b2a22, metalness: 0.05, roughness: 0.7 });
    const mRim = C.mat('rin', { color: 0xbfc5cc, metalness: 0.9, roughness: 0.28 });
    const mHub = C.mat('rin', { color: 0x9aa1a9, metalness: 0.85, roughness: 0.35 });
    const sets = k === 'B' ? [['n', TIRE.B], ['p', TIRE.P]] : [['n', TIRE.A]];
    C.sets = {};
    sets.forEach(([n, o]) => {
      const s = new T.Group(); g.add(s); C.sets[n] = s;
      ring(tireProf(o, 6), mRub, s); ring(tubeProf(o), mTub, s); ring(rimProf(o), mRim, s);
      /* tacos del dibujo en la corona, por detrás */
      for (let i = 1; i < 18; i++) { const ph = Math.PI / 2 + (i / 18) * Math.PI, rr = RR + 1.05 * o.h + 0.6; const lug = new T.Mesh(new T.BoxGeometry(o.w * 0.5, 3, 10), mRub); lug.position.set(0, -rr * Math.sin(ph), rr * Math.cos(ph)); lug.rotation.x = ph + Math.PI / 2; s.add(lug); }
      s.userData.o = o;
    });
    if (C.sets.p) C.sets.p.visible = false;
    /* manzana y radios (mitad de atrás) */
    const hub = new T.Mesh(new T.CylinderGeometry(34, 34, 70, 32), mHub); hub.rotation.z = Math.PI / 2; g.add(hub);
    for (let i = 0; i < 9; i++) { const ph = Math.PI / 2 + ((i + 0.5) / 9) * Math.PI, L = RR - 40; const sp = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, L, 6), mHub); sp.position.set(i % 2 ? 14 : -14, -(34 + L / 2) * Math.sin(ph), (34 + L / 2) * Math.cos(ph)); sp.rotation.x = ph + Math.PI / 2; g.add(sp); }
    /* huella en el piso */
    const o = TIRE[k];
    C.bottom = -(RR + 1.05 * o.h);
    const mP = new T.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: T.DoubleSide });
    const pw = k === 'A' ? 46 : 64, pl = k === 'A' ? 118 : 85; /* mismo tamaño (área), otra forma */
    C.pw = pw; C.pl = pl;
    const pat = new T.Mesh(new T.CircleGeometry(1, 48), mP); pat.rotation.x = -Math.PI / 2; pat.scale.set(pw / 2, pl / 2, 1); pat.position.y = C.bottom + 0.8; pat.renderOrder = 5; g.add(pat);
    C.mPatch = mP; C.patchM = pat;
    /* piso y agua */
    const mF = new T.MeshStandardMaterial({ color: 0x2c2f35, metalness: 0, roughness: 0.95, envMapIntensity: 0.15, transparent: true, opacity: 0 });
    const fl = new T.Mesh(new T.BoxGeometry(170, 4, 260), mF); fl.position.y = C.bottom - 2.2; g.add(fl); C.mFloor = mF;
    const mW = new T.MeshStandardMaterial({ color: 0x2f8fe0, metalness: 0.1, roughness: 0.1, transparent: true, opacity: 0, emissive: 0x0a2a55 });
    const wat = new T.Mesh(new T.BoxGeometry(166, 3, 256), mW); wat.position.y = C.bottom - 0.6; g.add(wat); C.mWater = mW;
    const film = new T.Mesh(new T.BoxGeometry(pw * 1.1, 1, pl * 1.2), mW); film.position.y = C.bottom + 1; g.add(film); C.film = film;
    C.drops = []; const mD = new T.MeshStandardMaterial({ color: 0x6fc0ff, transparent: true, opacity: 0, emissive: 0x114488, roughness: 0.1 });
    for (let i = 0; i < 26; i++) { const d = new T.Mesh(new T.SphereGeometry(2.6, 8, 6), mD); g.add(d); C.drops.push(d); } C.mD = mD;
    C.tireMats = [mRub, mTub, mRim, mHub];
    return C;
  }
  wheel('A', -125); wheel('B', 125);
  Object.values(cells).forEach((C) => C.g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }));
  CUT.updateMatrixWorld(true);
  const cbox = (k) => new T.Box3().setFromObject(cells[k].g);
  const BA = cbox('A'), BB = cbox('B');
  const cpos = (k, x, y, z) => new T.Vector3(x, y, z || 0).add(cells[k].g.position).add(CUT.position);
  const nearBox = (k, x, y, r) => { const c = cpos(k, x, y, 0); return new T.Box3(c.clone().sub(new T.Vector3(r * 1.3, r, r * 0.5)), c.clone().add(new T.Vector3(r * 1.3, r, 4))); };
  const dv = (az, el) => dirOf(az === undefined ? 0 : az, el === undefined ? 0.16 : el);
  const VA = (pad, az, el) => fitBoxes([BA], dv(az, el), pad || 1.1);
  const VB = (pad, az, el) => fitBoxes([BB], dv(az, el), pad || 1.1);
  const VAB = (pad, az, el) => fitBoxes([BA, BB], dv(az, el), pad || 1.06);
  const BOTY = (k) => cells[k].bottom + 46;
  const VBOT = (k, r, az, el) => fitBoxes([nearBox(k, 0, BOTY(k), r || 70)], dv(az === undefined ? 0 : az, el === undefined ? 0.12 : el), 1.0);
  const VBOTS = (r, el) => fitBoxes([nearBox('A', 0, BOTY('A'), r || 70), nearBox('B', 0, BOTY('B'), r || 70)], dv(0, el === undefined ? 0.12 : el), 1.0);
  const VPAT = (el) => fitBoxes([nearBox('A', 0, cells.A.bottom + 20, 85), nearBox('B', 0, cells.B.bottom + 20, 85)], dv(0, el === undefined ? 0.75 : el), 1.0);
  const cellOn = (k, t) => cells[k].vis.add(t, t + 0.4, 1, E.out);
  const cellOff = (k, t) => cells[k].vis.add(t, t + 0.3, 0, E.ioq);
  const hl = (k, n, t, hold) => { EV.push({ k: 'hit', t }); cells[k].hl[n].add(t, t + 0.25, 1, E.out).add(t + (hold || 1.2), t + (hold || 1.2) + 0.3, 0, E.ioq); return mark(t + (hold || 1.2) + 0.3); };
  const trk = (k, n, t, v, d) => cells[k][n].add(t, t + (d || 0.5), v, E.io);
  const labels = [];
  const lab = (t0, t1, text, k, x, y, dx, dy, hot, z) => labels.push({ t0, t1, text, p: k ? cpos(k, x, y, z === undefined ? 10 : z) : (x.isVector3 ? x : new T.Vector3(x, y, 0)), dx, dy, hot });
  const slow = [];
  const dats = [];
  const dat = (t0, t1, title, rows, src) => dats.push({ t0, t1, title, rows, src });
  const tk = (v0, segs) => { const k = new Track(v0); segs.forEach((s) => k.add(s[0], s[1], s[2], s[3] || E.io)); k.done(); return k; };
  const mkA = new Track(0), mkG = new T.Group(); mkG.userData.mat = {}; mkG.visible = false;
  const BOTH = (t, d) => { cellOn('A', t); cellOn('B', t + (d || 0)); };
  const wideT = new Track(0); /* llanta trasera de la moto más ancha (escala lateral) */
  const WHEEL = has(['llanta_tras', 'rin_tras']), FRONT = has(['llanta_del', 'rin_del']);
  const RUB = has(['cadena', 'brazo_oscilante', 'guardabarro_tras']);
  const REARV = has(['llanta_tras', 'rin_tras', 'brazo_oscilante', 'guardabarro_tras', 'cadena', 'amortiguadores', 'sprocket']);
  const vRear = (az, el, pad) => fitIds(REARV, dirOf(az, el === undefined ? 0.2 : el), pad || 1.15);
  const vBike = (az, el, pad) => fitIds(ALL, dirOf(az, el === undefined ? 0.14 : el), pad || 1.05);
  const wPos = (ids) => { const b = new T.Box3(); ids.forEach((id) => b.union(M.byId[id].hb)); return b.getCenter(new T.Vector3()); };
  const LA = (t0, t1) => { lab(t0, t1, 'Original', 'A', 0, RR + 110, -170, -60, 0); lab(t0, t1, 'Más ancha', 'B', 0, RR + 110, 170, -60, 1); };
  const LB = (t0, t1, a, b) => { lab(t0, t1, a || 'Original', 'A', 0, cells.A.bottom + 70, -200, -40, 0); lab(t0, t1, b || 'Más ancha', 'B', 0, cells.B.bottom + 70, 200, -40, 1); };

  PLAN.s00 = function (S) {
    const x = S.mk('x'), y = S.mk('y'), z = S.mk('z'), w = S.mk('w'), end = S.a0 + S.dur;
    camTo(S.t0, vBike(-100, 0.12, 1.04));
    fade.add(S.t0 + 0.02, S.t0 + 0.2, 0, E.ioq);
    ttl.add(S.t0 + 0.1, S.t0 + 0.4, 1, E.out).add(x - 0.3, x, 0, E.ioq);
    flash(S.t0 + 0.4, WHEEL, 1.2);
    hud.add(x - 0.1, x + 0.2, 1, E.out);
    bikeOff(x - 0.3); cellOn('A', x - 0.15);
    camTo(x - 0.3, VBOT('A', 95, -20, 0.14), 0.8);
    cardT(x, 'Opción 1', 'Llanta original', ''); hl('A', 'llanta', x + 0.3, 1.0);
    lab(x + 0.3, y - 0.1, 'Original', 'A', 0, cells.A.bottom + 70, -200, -40, 0);
    cellOn('B', y - 0.25); camTo(y - 0.3, VBOT('B', 95, 20, 0.14), 0.8);
    cardT(y, 'Opción 2', 'Una más ancha', ''); hl('B', 'llanta', y + 0.2, 1.0);
    camTo(z - 0.1, VBOTS(90, 0.14), 1.3, { ease: E.io });
    cardT(z, 'A muchos nos tienta', 'Una llanta de atrás más gruesa', '');
    LB(y + 0.1, end + 0.4);
    cardT(w, 'Por dentro, en 3D', '¿Sí agarra más?', ''); trk('A', 'patch', w + 0.2, 1); trk('B', 'patch', w + 0.2, 1);
    mark(end + 0.3);
  };
  PLAN.s01 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), end = S.a0 + S.dur;
    trk('A', 'patch', S.t0, 0, 0.3); trk('B', 'patch', S.t0, 0, 0.3);
    cellOff('A', S.t0); cellOff('B', S.t0); bikeOn(S.t0 + 0.05);
    camTo(S.t0 + 0.05, vBike(-75, 0.16), 1.1);
    cardT(a, 'Primero', 'La medida', '');
    camTo(b - 0.2, fitIds(FRONT, dirOf(-95, 0.12), 1.5), 1.2, { ease: E.ioq });
    cardT(b, 'Boxer CT100 · de fábrica', 'Adelante: 2.75-17', ''); flash(b + 0.3, FRONT, 1.8);
    lab(b + 0.4, c, '2.75-17', null, wPos(FRONT), 0, 150, -170, 1);
    camTo(c - 0.2, fitIds(WHEEL, dirOf(-85, 0.12), 1.5), 1.2, { ease: E.ioq });
    cardT(c, 'Atrás: 3.00-17', 'Las dos en rin 17', ''); flash(c + 0.3, WHEEL, 2.0);
    lab(c + 0.4, d + 0.2, '3.00-17', null, wPos(WHEEL), 0, -150, -170, 1);
    dat(b + 0.2, e - 0.1, 'Llantas Boxer CT100 (ficha Bajaj)', [
      { n: 'Adelante · ancho', k: tk(0, [[b + 0.4, b + 1.4, 2.75, E.out]]), max: 3.2, f: (v) => v.toFixed(2) + ' pulg' },
      { n: 'Atrás · ancho', k: tk(0, [[c + 0.4, c + 1.4, 3.0, E.out]]), max: 3.2, f: (v) => v.toFixed(2) + ' pulg', hot: 1 },
      { n: 'Rin', k: tk(0, [[c + 1.6, c + 2.4, 17, E.out]]), max: 17, f: (v) => Math.round(v) + ' pulg' }
    ], 'Fuente: ficha técnica Bajaj Boxer CT100.');
    bikeOff(d - 0.35); cellOn('A', d - 0.25); camTo(d - 0.35, VBOT('A', 80, 0, 0.1), 1.0, { ease: E.ioq });
    cardT(d, '3.00 = el ancho', 'En pulgadas', ''); hl('A', 'llanta', d + 0.3, 1.8);
    lab(d + 0.4, e, 'Ancho', 'A', 0, cells.A.bottom + 38, 0, -200, 1, 60);
    cellOn('B', e - 0.2); camTo(e - 0.25, VBOTS(85, 0.12), 1.1, { ease: E.ioq });
    cardT(e, 'Lo que muchos hacen', 'Ponerle atrás una más ancha', ''); hl('B', 'llanta', e + 0.3, 1.6);
    LB(e + 0.2, end + 0.5);
    mark(end + 0.6);
  };
  PLAN.s02 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f'), g = S.mk('g'), end = S.a0 + S.dur;
    camTo(S.t0 + 0.05, VBOTS(85, 0.12), 1.0);
    cardT(a, 'Lo que casi nadie sabe', 'La huella', ''); EV.push({ k: 'ban', t: a + 0.1 });
    camTo(b - 0.2, VBOT('A', 75, -25, 0.32), 1.1, { ease: E.ioq });
    cardT(b, 'El pedacito que toca el piso', 'Se llama la huella', ''); trk('A', 'patch', b + 0.2, 1, 0.4); trk('A', 'ghost', b + 0.2, 1, 0.5); EV.push({ k: 'hit', t: b + 0.2 });
    lab(b + 0.5, c, 'Huella', 'A', 0, cells.A.bottom, -190, 110, 1, 30);
    cardT(c, 'Su tamaño depende de', 'El peso que carga la moto', '');
    cardT(d, 'Y de', 'La presión del aire', '');
    dat(c + 0.1, e - 0.1, 'Tamaño de la huella', [
      { n: 'Más peso', k: tk(0, [[c + 0.3, c + 1.1, 3, E.out]]), max: 3, f: (v) => (v < 0.5 ? '' : 'Más grande') },
      { n: 'Más presión', k: tk(0, [[d + 0.2, d + 1.0, 1, E.out]]), max: 3, f: (v) => (v < 0.3 ? '' : 'Más pequeña'), hot: 1 }
    ], 'Huella ≈ peso ÷ presión (aproximación física).');
    trk('B', 'patch', e - 0.2, 1, 0.4); trk('B', 'ghost', e - 0.2, 1, 0.5);
    camTo(e - 0.25, VPAT(0.62), 1.3, { ease: E.ioq });
    cardT(e, 'Mismo peso, misma presión', 'La ancha no pisa mucho más', ''); slow.push([e + 0.2, f]);
    banner(f - 0.1, f + 2.4, 'La huella de la llanta ancha', 'MÁS CORTA Y MÁS ANCHA', 'pero casi del mismo tamaño');
    cardT(f + 2.4, 'La huella', 'Casi del mismo tamaño', '');
    LB(f + 2.5, end + 0.5, 'Larga y angosta', 'Corta y ancha');
    dat(g - 0.1, end + 0.6, 'Huella (mismo peso y presión)', [
      { n: 'Original · tamaño', k: tk(0, [[g, g + 0.8, 100, E.out]]), max: 110, f: (v) => (v < 20 ? '' : 'Igual') },
      { n: 'Más ancha · tamaño', k: tk(0, [[g + 0.3, g + 1.1, 100, E.out]]), max: 110, f: (v) => (v < 20 ? '' : 'Casi igual'), hot: 1 }
    ], 'Ilustración: no es una medida.');
    mark(end + 0.6);
  };
  PLAN.s03 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), end = S.a0 + S.dur;
    trk('A', 'ghost', S.t0, 0, 0.4); trk('B', 'ghost', S.t0, 0, 0.4); trk('A', 'patch', S.t0, 0, 0.4); trk('B', 'patch', S.t0, 0, 0.4);
    camTo(S.t0 + 0.05, VBOTS(85, 0.12), 1.0);
    cardT(a, 'Entonces', '¿No sirve?', '');
    camTo(b - 0.2, VBOT('B', 80, 18, 0.16), 1.0, { ease: E.ioq });
    cardT(b, 'En seco y en curva', 'Puede ayudar un poco', ''); hl('B', 'llanta', b + 0.3, 1.5); trk('B', 'patch', b + 0.3, 1, 0.4);
    trk('B', 'patch', c - 0.2, 0, 0.3);
    trk('A', 'splash', c - 0.2, 1, 0.5); trk('B', 'splash', c - 0.2, 1, 0.5);
    camTo(c - 0.25, VBOTS(90, 0.2), 1.0, { ease: E.ioq });
    cardT(c, 'Con agua', 'Es al revés', ''); EV.push({ k: 'ban', t: c + 0.1 });
    trk('A', 'roll', c + 0.2, 1, 0.5); trk('B', 'roll', c + 0.2, 1, 0.5);
    camTo(d - 0.15, VBOT('A', 80, -20, 0.2), 1.0, { ease: E.ioq });
    cardT(d, 'La angosta', 'Corta mejor el charco', ''); hl('A', 'llanta', d + 0.2, 1.4); slow.push([d + 0.3, e - 0.2]);
    lab(d + 0.4, e, 'Abre el agua', 'A', 0, cells.A.bottom + 10, -200, -140, 1, 40);
    camTo(e - 0.15, VBOT('B', 80, 20, 0.2), 1.0, { ease: E.ioq });
    cardT(e, 'La ancha', 'Flota más fácil', ''); trk('B', 'lift', e + 0.2, 1, 0.8); hl('B', 'llanta', e + 0.2, 1.4);
    lab(e + 0.5, end + 0.5, 'Flota', 'B', 0, cells.B.bottom + 4, 200, -140, 1, 40);
    trk('B', 'lift', end + 0.1, 0, 0.5); trk('A', 'splash', end + 0.2, 0, 0.4); trk('B', 'splash', end + 0.2, 0, 0.4); trk('A', 'roll', end + 0.2, 0, 0.3); trk('B', 'roll', end + 0.2, 0, 0.3);
    mark(end + 0.7);
  };
  PLAN.s04 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f'), end = S.a0 + S.dur;
    camTo(S.t0 + 0.05, VAB(1.08, 0, 0.14), 1.1);
    cardT(a, 'Tres cosas', 'Que casi nadie revisa', '');
    LA(S.t0 + 0.3, c - 0.2);
    cardT(b, 'Una', 'La ancha pesa más', ''); hl('B', 'llanta', b + 0.2, 1.4);
    dat(b + 0.1, c - 0.1, 'Llanta más ancha', [
      { n: 'Peso', k: tk(0, [[b + 0.3, b + 1.1, 3, E.out]]), max: 3, f: (v) => (v < 0.5 ? '' : 'Más'), hot: 1 },
      { n: 'Acelerar y frenar', k: tk(0, [[b + 1.2, b + 2.0, 2, E.out]]), max: 3, f: (v) => (v < 0.5 ? '' : 'Un poquito más lento') },
      { n: 'Tumbarse en curva', k: tk(0, [[b + 2.2, b + 3.0, 2, E.out]]), max: 3, f: (v) => (v < 0.5 ? '' : 'Un poquito más pesado') }
    ], 'Comparación general: depende de la llanta.');
    camTo(c - 0.2, VBOT('B', 85, 15, 0.12), 1.0, { ease: E.ioq });
    cardT(c, 'Dos', 'Cada llanta pide un ancho de rin', ''); hl('B', 'rin', c + 0.3, 1.8);
    lab(c + 0.4, d, 'Rin', 'B', 0, -RR + 6, 200, 60, 1, 20);
    cardT(d, 'Muy ancha en rin angosto', 'Queda apretada', ''); cells.B.pinch.add(d + 0.1, d + 0.5, 1, E.io); EV.push({ k: 'hit', t: d + 0.3 }); hl('B', 'llanta', d + 0.4, 2.2);
    lab(d + 0.6, e, 'Apretada', 'B', -30, -RR - 30, -200, -120, 1, 30);
    cells.B.pinch.add(e - 0.3, e + 0.1, 0, E.io);
    cellOff('A', e - 0.35); cellOff('B', e - 0.35); bikeOn(e - 0.3);
    camTo(e - 0.35, vRear(150, 0.25, 1.1), 1.2, { ease: E.ioq });
    cardT(e, 'Tres', 'El espacio', ''); wideT.add(e + 0.2, e + 1.2, 1, E.io); flash(e + 0.4, WHEEL, 1.2);
    cardT(f, 'Atrás puede rozar', 'Cadena, brazo o guardabarro', ''); flash(f + 0.2, has(['cadena']), 1.0); flash(f + 1.0, has(['brazo_oscilante']), 1.0); flash(f + 1.8, has(['guardabarro_tras']), 1.0);
    camTo(f + 0.1, vRear(120, 0.35, 1.05), 2.5, { ease: E.io });
    wideT.add(end + 0.2, end + 0.8, 0, E.io);
    mark(end + 0.8);
  };
  PLAN.s05 = function (S) {
    const a = S.mk('a'), b = S.mk('b'), c = S.mk('c'), d = S.mk('d'), e = S.mk('e'), f = S.mk('f'), g = S.mk('g');
    bikeOff(S.t0); BOTH(S.t0 + 0.1, 0.1);
    camTo(S.t0 + 0.05, VAB(1.08, 0, 0.14), 1.1);
    cardT(a, 'Entonces', '¿Cuál te conviene?', '');
    camTo(b - 0.1, VBOT('A', 90, -15, 0.14), 1.1);
    cardT(b, 'Ciudad, trabajo o pasajero', '', '');
    cardT(c, 'Te cumple', 'La medida original', 'Con la presión que dice el manual.'); EV.push({ k: 'ban', t: c }); lab(c, d, 'Te cumple', 'A', 0, cells.A.bottom + 70, -200, -40, 1); hl('A', 'llanta', c + 0.2, 1.4);
    camTo(d - 0.1, VBOT('B', 90, 15, 0.14), 1.1);
    cardT(d, '¿Más ancha por gusto?', '', '');
    cardT(e, 'Que la apruebe el fabricante', 'Para el ancho de tu rin y sin rozar', 'Pregunta en la llantería.'); hl('B', 'rin', e + 0.2, 1.4); lab(e, f, 'Aprobada para tu rin', 'B', 0, cells.B.bottom + 70, 200, -40, 1);
    camTo(f - 0.1, VAB(1.08, 0, 0.14), 1.1);
    banner(f - 0.1, f + 2.8, 'Lo que sí da agarre', 'BUEN ESTADO Y BIEN INFLADA', 'revisa la presión con la moto fría');
    cellOff('A', f + 2.5); cellOff('B', f + 2.5); bikeOn(f + 2.5);
    hud.add(g, g + 0.3, 0, E.ioq); endc.add(g + 0.1, g + 0.5, 1, E.out);
    camTo(f + 2.5, vBike(-60, 0.18, 1.1), 1.2);
    camTo(g, vBike(-40, 0.2, 1.12), 9, { ease: E.ioq, abs: true });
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
  th.add(0, TOTAL + 1, 2200 * (TOTAL + 1), E.lin); sw.done(); mkA.done(); wideT.done();
  Object.values(cells).forEach((C) => { C.tracks.concat(Object.values(C.hl)).forEach((k) => k.done()); });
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

  /* ---------- bujías: visibilidad, resaltes, chispa, desgaste, calor ---------- */
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function cutApply(t) {
    let key = '';
    for (const k in cells) {
      const C = cells[k], v = C.vis.at(t);
      C.g.visible = v > 0.01; C.g.scale.setScalar(0.72 + 0.28 * v);
      key += k + v.toFixed(3);
      if (!C.g.visible) continue;
      for (const n in C.mats) {
        const h = C.hl[n].at(t);
        C.mats[n].forEach((m) => { m.emissive.copy(m.userData.e0).lerp(ORG, 0.55 * h); });
        key += h.toFixed(3);
      }
      const gh = C.ghost.at(t), pa = C.patch.at(t), sp = C.splash.at(t), li = C.lift.at(t), ro = C.roll.at(t), pi = C.pinch.at(t);
      C.tireMats.forEach((m) => { m.opacity = 1 - 0.72 * gh; m.depthWrite = gh < 0.5; });
      C.mPatch.opacity = 0.92 * pa;
      const pulse = 1 + 0.04 * Math.sin(t * 6);
      C.patchM.scale.set(C.pw / 2 * pulse, C.pl / 2 * pulse, 1);
      C.mFloor.opacity = Math.max(0.9 * pa, 0.9 * sp);
      C.mWater.opacity = 0.75 * sp;
      C.film.visible = k === 'B' && li > 0.01; C.film.position.y = C.bottom + 1 + 5 * li;
      if (C.sets.p) { C.sets.n.visible = pi < 0.5; C.sets.p.visible = pi >= 0.5; }
      Object.values(C.sets).forEach((s) => { s.position.y = 6 * li; });
      C.patchM.position.y = C.bottom + 0.8;
      /* gotas: la angosta abre el charco hacia los lados; la ancha levanta menos y se monta */
      const n = C.drops.length;
      C.mD.opacity = 0.9 * sp * ro;
      C.drops.forEach((d, i) => {
        d.visible = sp * ro > 0.02; if (!d.visible) return;
        const ph = ((t * (k === 'A' ? 1.6 : 0.9) + hash(i + (k === 'A' ? 0 : 40))) % 1), side = i % 2 ? 1 : -1;
        const sx = k === 'A' ? 30 + 90 * ph : 40 + 35 * ph, hy = (k === 'A' ? 55 : 18) * Math.sin(Math.PI * ph);
        d.position.set(side * sx, C.bottom + 3 + hy, 40 - 80 * hash(i * 3 + 1) + 30 * ph);
        d.scale.setScalar(1 - 0.5 * ph);
      });
      key += [gh, pa, sp, li, ro, pi].map((q) => q.toFixed(3)).join(',') + (sp * ro > 0.02 ? 'D' + Math.floor(t * 30) : '') + (pa > 0 ? 'P' + Math.floor(t * 30) : '');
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
    const wv = wideT.at(t);
    WHEEL.forEach((id) => { const p = M.byId[id]; const sc = 1 + 0.3 * wv; p.root.scale.x = sc; p.root.position.x += p.hb.getCenter(lv).x * (1 - sc); });
    const kv = kick.at(t);
    if (!inBoom) {
      const KS = M.K.KS, a = -kv * D, c = Math.cos(a), s = Math.sin(a);
      ['pedal_crank', 'eje_crank', 'wasa_crank'].forEach((id) => { const p = M.byId[id]; if (!p.root.visible) return;
        const y0 = KS.y, z0 = KS.z; p.root.rotation.x = a;
        p.root.position.y += y0 - (c * y0 - s * z0); p.root.position.z += z0 - (s * y0 + c * z0); });
    }
    const cs = cutApply(t);
    return [sgCam, cs + sg + '|k' + kv.toFixed(3) + '|w' + swv.toFixed(3) + '|m' + mv.toFixed(3) + '|W' + wv.toFixed(3) + '#' + ps];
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
