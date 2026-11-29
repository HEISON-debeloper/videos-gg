/* app.js: escena, cámara e interacción */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const fail = () => { const f = $('#fail'); if (f) f.hidden = false; ['#hint', '#load'].forEach((k) => { const h = $(k); if (h) h.hidden = true; }); };
  if (!window.THREE || !window.M3D || !window.M3D.STEPS) { fail(); return; }
  const T = THREE, M = window.M3D, parts = M.parts, STEPS = M.STEPS;
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const stage = $('#stage'), canvas = $('#gl');

  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { fail(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  /* entorno de estudio: sala oscura con cajas de luz, para que el metal tenga brillos y sombras propias */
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
  const camera = new T.PerspectiveCamera(30, 1, 20, 16000);
  const controls = new T.OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.85; controls.zoomSpeed = 0.9;
  controls.minDistance = 120; controls.maxDistance = 9000;

  const key = new T.DirectionalLight(0xfff3e2, 0.72);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.8;
  const rim = new T.DirectionalLight(0xb9ccff, 0.34);
  rim.position.set(600, 380, 700);
  scene.add(key, key.target, rim, new T.HemisphereLight(0xdfe8f2, 0x1b1e23, 0.15));
  const ground = new T.Mesh(new T.PlaneGeometry(12000, 12000), new T.ShadowMaterial({ opacity: 0.3 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  /* el modelo se construyó con el frente hacia +Z; el espejo deja izquierda y derecha como en la moto */
  const engine = new T.Group();
  engine.scale.z = -1;
  engine.rotation.x = -(M.K.TILT || 0) * Math.PI / 180; /* cilindro inclinado hacia adelante, como en la moto */
  scene.add(engine);
  parts.forEach((p) => engine.add(p.root));
  M.setTheta(0);

  /* ---------- estado ---------- */
  const st = { mode: 'exp', ex: 0, th: 0, xray: false, step: -1, playing: false };
  const sysOn = {};
  let selected = null, iso = null, glow = null, dirty = true;
  const kick = () => { dirty = true; };
  const XR = new Set(M.XRAY);
  const sysName = {};
  M.SYS.forEach((s) => { sysName[s[0]] = s[1]; sysOn[s[0]] = true; });

  /* ---------- animaciones ---------- */
  const tweens = [];
  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  function tween(dur, fn, done) {
    if (reduce || dur <= 0) { fn(1); if (done) done(); kick(); return; }
    tweens.push({ t0: performance.now(), dur, fn, done });
    kick();
  }

  /* ---------- posición y visibilidad de piezas ---------- */
  const v1 = new T.Vector3(), v2 = new T.Vector3();
  function rest(p, out) { out.copy(p.exV).multiplyScalar(st.ex); if (p.state === 'out') out.add(p.rmV); return out; }
  function vis(p) { p.root.visible = (p.state === 'in' || !!p.anim) && sysOn[p.sys] && (!iso || iso.has(p.id)); }
  const hlC = new Map(), xrC = new Map();
  function hlMat(b) {
    let m = hlC.get(b);
    if (!m) { m = b.clone(); m.emissive = new T.Color(0xff7b00); m.emissiveIntensity = 0.5; if (b.transparent) m.opacity = 0.85; hlC.set(b, m); }
    return m;
  }
  function xrMat(b) {
    let m = xrC.get(b);
    if (!m) { m = b.clone(); m.transparent = true; m.opacity = 0.12; m.depthWrite = false; m.metalness = 0.3; m.roughness = 0.45; m.bumpMap = null; xrC.set(b, m); }
    return m;
  }
  function paint(p) {
    const hot = (p === selected && !iso) || (glow && glow.has(p.id));
    const xr = st.xray && XR.has(p.id) && !hot;
    p.root.traverse((o) => {
      if (!o.isMesh) return;
      o.material = hot ? hlMat(o.userData.base) : xr ? xrMat(o.userData.base) : o.userData.base;
      o.castShadow = !xr;
      o.renderOrder = xr ? 3 : 0;
    });
  }
  function setState(p, state, animate) {
    if (p.state === state) return false;
    const from = rest(p, new T.Vector3());
    p.state = state;
    const to = rest(p, new T.Vector3());
    const tok = (p.anim = Math.random() + 1);
    p.root.position.copy(from);
    vis(p);
    tween(animate ? 520 : 0, (u) => { if (p.anim === tok) p.root.position.lerpVectors(from, to, u); }, () => { if (p.anim === tok) { p.anim = 0; vis(p); } });
    rowState(p);
    return true;
  }
  function applyExplode() {
    parts.forEach((p) => {
      if (!p.anim) rest(p, p.root.position);
      for (const s of p.subs) s.o.position.copy(s.rest).addScaledVector(s.ex, st.ex);
    });
    lightFit();
    kick();
  }

  /* ---------- encuadre ---------- */
  const VIEWS = {
    iso: [-0.7, 0.36, -0.62], izq: [-1, 0.1, -0.06], der: [1, 0.1, -0.06], frente: [-0.04, 0.12, -1], atras: [-0.04, 0.14, 1], arriba: [-0.06, 1, -0.14],
    derArriba: [0.8, 0.54, -0.26], frenteIzq: [-0.66, 0.38, -0.74], atrasIzq: [-0.72, 0.3, 0.68], arribaIzq: [-0.5, 0.85, -0.42], atrasDer: [0.62, 0.42, 0.72]
  };
  const box0 = new T.Box3(), box1 = new T.Box3(), boxT = new T.Box3();
  function boxOf(list, out) {
    out.makeEmpty();
    engine.updateMatrixWorld(true);
    list.forEach((p) => out.expandByObject(p.root));
    return out;
  }
  function boxAt(t) { boxT.min.lerpVectors(box0.min, box1.min, t); boxT.max.lerpVectors(box0.max, box1.max, t); return boxT; }
  function lightFit() {
    if (box1.isEmpty()) return;
    const b = boxAt(st.ex), c = b.getCenter(v1), hs = Math.max(b.max.x - b.min.x, b.max.z - b.min.z, (b.max.y - b.min.y) * 0.8) * 0.62 + 60;
    key.target.position.copy(c);
    key.position.set(c.x - hs * 0.9, b.max.y + hs * 1.6, c.z - hs * 1.1);
    const s = key.shadow.camera;
    s.left = -hs; s.right = hs; s.top = hs; s.bottom = -hs; s.near = 10; s.far = hs * 5 + (b.max.y - b.min.y);
    s.updateProjectionMatrix();
    ground.position.y = b.min.y - 28;
    ground.material.opacity = 0.3 - 0.2 * st.ex;
  }
  let camTok = 0;
  const camR = new T.Vector3(), camU = new T.Vector3(), camD = new T.Vector3();
  function fit(box, viewName, animate) {
    const c = box.getCenter(new T.Vector3());
    const d = viewName ? new T.Vector3().fromArray(VIEWS[viewName]).normalize() : camera.position.clone().sub(controls.target).normalize();
    camD.copy(d).negate();
    camR.crossVectors(camD, camera.up).normalize();
    if (camR.lengthSq() < 0.001) camR.set(1, 0, 0);
    camU.crossVectors(camR, camD).normalize();
    const tv = Math.tan((camera.fov * Math.PI) / 360), th = tv * camera.aspect;
    let D = 0;
    for (let i = 0; i < 8; i++) {
      v2.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
      const a = Math.abs(v2.dot(camR)), b = Math.abs(v2.dot(camU)), dep = v2.dot(camD);
      D = Math.max(D, a / th - dep, b / tv - dep);
    }
    D *= 1.07;
    const p1 = c.clone().addScaledVector(d, D);
    const p0 = camera.position.clone(), t0 = controls.target.clone(), tok = ++camTok;
    tween(animate ? 620 : 0, (u) => {
      if (tok !== camTok) return;
      camera.position.lerpVectors(p0, p1, u);
      controls.target.lerpVectors(t0, c, u);
      camera.lookAt(controls.target);
    });
  }
  function visibleBox() {
    const list = parts.filter((p) => p.root.visible);
    return list.length ? boxOf(list, new T.Box3()) : boxAt(st.ex).clone();
  }

  /* ---------- lienzo ---------- */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    kick();
  }
  let lastT = 0;
  function frame(now) {
    $('#load').hidden = true;
  requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0);
    lastT = now;
    if (tweens.length) {
      for (let i = tweens.length - 1; i >= 0; i--) {
        const tw = tweens[i], u = Math.min(1, (now - tw.t0) / tw.dur);
        tw.fn(ease(u));
        if (u >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
      }
      dirty = true;
    }
    if (st.playing) { setTheta((st.th + dt * 150) % 720, true); }
    if (controls.update()) dirty = true;
    if (dirty) { dirty = false; renderer.render(scene, camera); }
  }
  controls.addEventListener('change', kick);
  canvas.addEventListener('webglcontextrestored', kick);

  /* ---------- cigüeñal ---------- */
  const rTh = $('#rTh'), thV = $('#thV'), readout = $('#readout');
  function fill(r) { r.style.setProperty('--f', ((r.value - r.min) / (r.max - r.min)) * 100 + '%'); }
  function strokeName(d) {
    if (d < 3 || d > 717) return 'PMS de compresión';
    if (Math.abs(d - 360) < 3) return 'PMS de cruce de válvulas';
    if (d < 180) return 'Expansión (trabajo)';
    if (d < 360) return 'Escape';
    if (d < 540) return 'Admisión';
    return 'Compresión';
  }
  function setTheta(deg, fromLoop) {
    st.th = deg;
    M.setTheta((deg * Math.PI) / 180);
    rTh.value = Math.round(deg); fill(rTh);
    thV.textContent = Math.round(deg) + '°';
    readout.innerHTML = 'Cigüeñal ' + Math.round(deg) + '° · <b>' + strokeName(deg) + '</b>';
    if (!fromLoop) kick(); else dirty = true;
  }
  const bPlay = $('#bPlay');
  function setPlaying(on) {
    st.playing = on;
    bPlay.classList.toggle('on', on);
    bPlay.setAttribute('aria-pressed', on);
    bPlay.setAttribute('aria-label', on ? 'Detener el giro' : 'Girar el motor');
    $('#playIc').setAttribute('d', on ? 'M3.5 2.5h3.2v11H3.5zM9.3 2.5h3.2v11H9.3z' : 'M4 2.5v11l9-5.5z');
  }
  rTh.addEventListener('input', () => { setPlaying(false); setTheta(+rTh.value); });
  bPlay.addEventListener('click', () => setPlaying(!st.playing));

  /* ---------- separación ---------- */
  const rEx = $('#rEx'), exV = $('#exV');
  function setExplode(t, refit) {
    st.ex = t;
    rEx.value = Math.round(t * 100); fill(rEx);
    exV.textContent = Math.round(t * 100) + ' %';
    applyExplode();
    if (refit) fit(boxAt(t), null, false);
  }
  rEx.addEventListener('input', () => { if (iso) setIso(null); setExplode(rEx.value / 100, true); });

  /* ---------- avisos ---------- */
  const toastEl = $('#toast');
  let toastT = 0;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 1900); }

  /* ---------- selección y ficha ---------- */
  const card = $('#card'), pExp = $('#pExp'), pGuia = $('#pGuia');
  function panels() {
    const showCard = !!selected && st.mode === 'exp';
    card.hidden = !showCard;
    pExp.hidden = st.mode !== 'exp' || showCard;
    pGuia.hidden = st.mode !== 'guia';
    requestAnimationFrame(resize);
  }
  function fillCard() {
    const p = selected;
    if (!p) return;
    $('#cTag').innerHTML = '<span>' + sysName[p.sys] + '</span><span>Figura ' + p.fig + ' del catálogo</span><b>' + (p.q > 1 ? p.q + ' unidades' : '1 unidad') + '</b>';
    $('#cName').textContent = p.n;
    $('#cRef').textContent = 'Ref. Auteco ' + p.ref;
    $('#cTq').hidden = !p.tq;
    $('#cTqT').textContent = p.tq || '';
    $('#cNote').hidden = !p.note;
    $('#cNote').textContent = p.note || '';
    $('#cToggle').textContent = p.state === 'in' ? 'Quitar pieza' : 'Poner pieza';
    $('#cIso').textContent = iso ? 'Ver todo' : 'Ver sola';
    $('#cIso').disabled = p.state !== 'in';
  }
  function select(p) {
    const old = selected;
    selected = p;
    if (old) paint(old);
    if (p) paint(p);
    fillCard();
    panels();
    kick();
  }
  function setIso(set) {
    iso = set;
    parts.forEach(vis);
    if (selected) paint(selected);
    kick();
  }
  $('#cClose').addEventListener('click', () => { if (iso) { setIso(null); fit(boxAt(st.ex), null, true); } select(null); });
  $('#cToggle').addEventListener('click', () => {
    const p = selected;
    if (!p) return;
    if (iso) setIso(null);
    setState(p, p.state === 'in' ? 'out' : 'in', true);
    counts(); fillCard();
  });
  $('#cIso').addEventListener('click', () => {
    if (!selected) return;
    if (iso) { setIso(null); fit(boxAt(st.ex), null, true); } else { setIso(new Set([selected.id])); fit(boxOf([selected], new T.Box3()), null, true); }
    fillCard();
  });

  /* toque sobre el modelo */
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const targets = parts.filter((p) => p.root.visible && !p.anim && !(st.xray && XR.has(p.id))).map((p) => p.root);
    const hits = ray.intersectObjects(targets, true);
    for (const h of hits) { if (h.object.userData.pid) return M.byId[h.object.userData.pid]; }
    return null;
  }
  let down = null, pointers = 0;
  canvas.addEventListener('pointerdown', (e) => {
    pointers++;
    camTok++;
    $('#hint').classList.add('off');
    $('#views').hidden = true;
    down = pointers === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
  });
  const up = (e) => {
    pointers = Math.max(0, pointers - 1);
    if (!down || e.type !== 'pointerup') { down = null; return; }
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
    down = null;
    if (moved > 7 || dt > 600) return;
    const p = pick(e.clientX, e.clientY);
    if (st.mode === 'guia') { if (p) toast(p.n + (p.q > 1 ? ' ×' + p.q : '')); return; }
    select(p && p !== selected ? p : null);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { pointers = 0; down = null; } });

  /* ---------- herramientas ---------- */
  const tXray = $('#tXray');
  function setXray(on) {
    if (st.xray === on) return;
    st.xray = on;
    tXray.classList.toggle('on', on);
    tXray.setAttribute('aria-pressed', on);
    parts.forEach((p) => { if (XR.has(p.id)) paint(p); });
    kick();
  }
  tXray.addEventListener('click', () => { setXray(!st.xray); if (st.xray) toast('Carcasas y tapas transparentes'); });
  const tView = $('#tView'), views = $('#views');
  tView.addEventListener('click', () => { views.hidden = !views.hidden; tView.setAttribute('aria-expanded', !views.hidden); });
  views.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    views.hidden = true;
    fit(iso ? visibleBox() : boxAt(st.ex), b.dataset.v, true);
  });
  $('#tFit').addEventListener('click', () => fit(visibleBox(), null, true));

  $('#bAllOut').addEventListener('click', () => { if (iso) setIso(null); select(null); parts.forEach((p) => setState(p, 'out', true)); counts(); toast('Banco vacío: 0 de ' + parts.length + ' piezas puestas'); });
  $('#bAllIn').addEventListener('click', () => { if (iso) setIso(null); parts.forEach((p) => setState(p, 'in', true)); counts(); toast('Motor completo: ' + parts.length + ' piezas'); });

  /* ---------- lista de piezas ---------- */
  const drawer = $('#drawer'), list = $('#list'), q = $('#q'), fOut = $('#fOut');
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const rows = {};
  let onlyOut = false;
  function buildList() {
    M.SYS.forEach((s) => {
      const sec = document.createElement('section');
      sec.dataset.sys = s[0];
      const ps = parts.filter((p) => p.sys === s[0]);
      const units = ps.reduce((a, p) => a + p.q, 0);
      const gh = document.createElement('div');
      gh.className = 'gh';
      gh.innerHTML = '<span>' + s[1] + '<small>' + ps.length + ' ref. · ' + units + ' pzas.</small></span>';
      const eye = document.createElement('button');
      eye.type = 'button'; eye.className = 'eye'; eye.textContent = 'Ocultar';
      eye.addEventListener('click', () => {
        sysOn[s[0]] = !sysOn[s[0]];
        eye.classList.toggle('off', !sysOn[s[0]]);
        eye.textContent = sysOn[s[0]] ? 'Ocultar' : 'Mostrar';
        parts.forEach(vis); kick();
      });
      gh.appendChild(eye);
      sec.appendChild(gh);
      ps.forEach((p) => {
        const r = document.createElement('div');
        r.className = 'pr';
        r.dataset.k = norm(p.n + ' ' + p.ref);
        const nm = document.createElement('button');
        nm.type = 'button'; nm.className = 'nm';
        nm.innerHTML = '<b></b><span></span>';
        nm.firstChild.textContent = p.n + (p.q > 1 ? ' ×' + p.q : '');
        nm.lastChild.textContent = p.ref;
        nm.addEventListener('click', () => {
          drawer.hidden = true;
          if (st.mode !== 'exp') setMode('exp');
          if (iso) setIso(null);
          select(p);
          if (p.state === 'in' && p.root.visible) focusOn(p);
        });
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'st';
        b.addEventListener('click', () => { if (st.mode !== 'exp') setMode('exp'); setState(p, p.state === 'in' ? 'out' : 'in', false); counts(); if (selected === p) fillCard(); filterList(); });
        r.appendChild(nm); r.appendChild(b);
        sec.appendChild(r);
        rows[p.id] = { r, b };
        rowState(p);
      });
      list.appendChild(sec);
    });
    const em = document.createElement('p');
    em.className = 'empty'; em.id = 'empty'; em.hidden = true;
    list.appendChild(em);
  }
  function rowState(p) {
    const w = rows[p.id];
    if (!w) return;
    w.r.classList.toggle('out', p.state === 'out');
    w.b.textContent = p.state === 'out' ? 'Poner' : 'Quitar';
  }
  function filterList() {
    const k = norm(q.value.trim());
    let n = 0;
    list.querySelectorAll('section').forEach((sec) => {
      let any = false;
      sec.querySelectorAll('.pr').forEach((r) => {
        const ok = (!k || r.dataset.k.indexOf(k) >= 0) && (!onlyOut || r.classList.contains('out'));
        r.hidden = !ok;
        if (ok) { any = true; n++; }
      });
      sec.hidden = !any;
    });
    const em = $('#empty');
    em.hidden = n > 0;
    em.textContent = onlyOut && !k ? 'No hay piezas retiradas: el motor está completo.' : 'Ninguna pieza coincide con la búsqueda.';
  }
  function counts() {
    const n = parts.filter((p) => p.state === 'out').length;
    const c = $('#cntOut');
    c.hidden = n === 0;
    c.textContent = n + ' fuera';
  }
  function focusOn(p) {
    const b = boxOf([p], new T.Box3());
    const c = b.getCenter(new T.Vector3()), size = b.getSize(new T.Vector3()).length();
    const pad = Math.max(170, size * 1.7);
    b.min.set(c.x - pad / 2, c.y - pad / 2, c.z - pad / 2); b.max.set(c.x + pad / 2, c.y + pad / 2, c.z + pad / 2);
    fit(b, null, true);
  }
  $('#btnParts').addEventListener('click', () => { drawer.hidden = false; filterList(); });
  const cat = parts.filter((p) => !/^(incluido|parte) /.test(p.ref));
  $('#iRefs').textContent = cat.length;
  $('#iUnits').textContent = cat.reduce((a, p) => a + p.q, 0);
  $('#btnInfo').addEventListener('click', () => { $('#info').hidden = false; });
  $('#iClose').addEventListener('click', () => { $('#info').hidden = true; });
  $('#dClose').addEventListener('click', () => { drawer.hidden = true; });
  q.addEventListener('input', filterList);
  fOut.addEventListener('click', () => { onlyOut = !onlyOut; fOut.classList.toggle('on', onlyOut); fOut.setAttribute('aria-pressed', onlyOut); filterList(); });

  /* ---------- guía de armado ---------- */
  const N = STEPS.length;
  function gotoStep(k, animate) {
    k = Math.max(-1, Math.min(N - 1, k));
    const near = animate && Math.abs(k - st.step) === 1;
    st.step = k;
    const inSet = new Set();
    for (let i = 0; i <= k; i++) STEPS[i].ids.forEach((id) => inSet.add(id));
    const oldGlow = glow;
    glow = new Set(k >= 0 ? STEPS[k].ids : []);
    parts.forEach((p) => {
      setState(p, inSet.has(p.id) ? 'in' : 'out', near);
      if (glow.has(p.id) || (oldGlow && oldGlow.has(p.id))) paint(p);
    });
    const s = k >= 0 ? STEPS[k] : null;
    if (s && s.th !== undefined) { setPlaying(false); setTheta(s.th); }
    setXray(!!(s && s.xr));
    const b = new T.Box3();
    parts.forEach((p) => { if (inSet.has(p.id)) b.union(p.hb); });
    if (b.isEmpty()) b.copy(box0); else b.expandByScalar(30);
    fit(b, s ? s.v : 'iso', animate);
    counts();
    drawGuide();
  }
  function drawGuide() {
    const k = st.step, s = k >= 0 ? STEPS[k] : null;
    const prog = $('#gProg');
    prog.innerHTML = '';
    M.STAGES.forEach((nm, e) => {
      const idx = STEPS.map((x, i) => (x.e === e ? i : -1)).filter((i) => i >= 0);
      const done = idx.filter((i) => i <= k).length;
      const seg = document.createElement('i');
      seg.title = nm;
      seg.innerHTML = '<u style="width:' + (done / idx.length) * 100 + '%"></u>';
      prog.appendChild(seg);
    });
    if (!s) {
      $('#gTag').innerHTML = '<span>Guía de armado</span><b>' + N + ' pasos · 7 etapas</b>';
      $('#gTitle').textContent = 'Banco vacío';
      $('#gText').textContent = 'Vas a armar el motor en el orden real de taller. Cada paso trae sus piezas resaltadas en ámbar, lo que hay que cuidar y su apriete.';
      $('#gTq').hidden = true;
    } else {
      $('#gTag').innerHTML = '<span>Etapa ' + (s.e + 1) + ' de ' + M.STAGES.length + ' · ' + M.STAGES[s.e] + '</span><b>Paso ' + (k + 1) + ' de ' + N + '</b>';
      $('#gTitle').textContent = s.t;
      $('#gText').textContent = s.d;
      $('#gTq').hidden = !s.tq;
      $('#gTqT').textContent = s.tq || '';
    }
    $('#gPrev').disabled = k < 0;
    $('#gNext').disabled = k >= N - 1;
    $('#gNext').textContent = k < 0 ? 'Empezar' : k >= N - 1 ? 'Motor armado' : 'Siguiente';
    requestAnimationFrame(resize);
  }
  $('#gPrev').addEventListener('click', () => gotoStep(st.step - 1, true));
  $('#gNext').addEventListener('click', () => gotoStep(st.step + 1, true));
  $('#gStart').addEventListener('click', () => gotoStep(-1, false));
  $('#gEnd').addEventListener('click', () => gotoStep(N - 1, false));

  let expOut = null;
  function setMode(m) {
    if (st.mode === m) return;
    st.mode = m;
    $('#mExp').classList.toggle('on', m === 'exp'); $('#mExp').setAttribute('aria-pressed', m === 'exp');
    $('#mGuia').classList.toggle('on', m === 'guia'); $('#mGuia').setAttribute('aria-pressed', m === 'guia');
    if (iso) setIso(null);
    if (m === 'guia') {
      /* la guía arma y desarma piezas a su manera: guardamos cómo estaba el motor en Explorar */
      expOut = new Set(parts.filter((p) => p.state === 'out').map((p) => p.id));
      select(null);
      setPlaying(false);
      if (st.ex) setExplode(0, false);
      gotoStep(st.step, false);
    } else {
      const g = glow;
      glow = null;
      if (g) parts.forEach((p) => { if (g.has(p.id)) paint(p); });
      setXray(false);
      /* al volver a Explorar, el motor queda como estaba antes de entrar a la guía */
      parts.forEach((p) => setState(p, expOut && expOut.has(p.id) ? 'out' : 'in', false));
      counts();
      fit(box0, 'iso', true);
    }
    panels();
  }
  $('#mExp').addEventListener('click', () => setMode('exp'));
  $('#mGuia').addEventListener('click', () => setMode('guia'));

  /* ---------- arranque ---------- */
  buildList();
  resize();
  /* cajas de encuadre: motor armado y totalmente separado */
  boxOf(parts, box0);
  parts.forEach((p) => { p.hb = boxOf([p], new T.Box3()); });
  st.ex = 1; applyExplode(); boxOf(parts, box1);
  st.ex = 0; applyExplode();
  parts.forEach((p) => { vis(p); });
  setTheta(0);
  fill(rEx);
  counts();
  panels();
  camera.position.set(-900, 500, -800);
  fit(box0, 'iso', false);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
  setTimeout(() => $('#hint').classList.add('off'), 6000);
  $('#load').hidden = true;
  requestAnimationFrame(frame);

  /* conserva el estado si la página se vuelve a publicar mientras está abierta */
  const hot = window.claude && window.claude.hot;
  function restore(d) {
    if (!d || !d.v) return;
    try {
      (d.out || []).forEach((id) => { const p = M.byId[id]; if (p) setState(p, 'out', false); });
      if (d.ex) setExplode(d.ex, true);
      if (d.th) setTheta(d.th);
      st.step = typeof d.step === 'number' ? d.step : -1;
      if (d.mode === 'guia') setMode('guia');
      counts();
    } catch (e) { /* estado viejo incompatible: se arranca limpio */ }
  }
  if (hot && hot.snapshot) hot.snapshot(() => ({ v: 1, out: parts.filter((p) => p.state === 'out').map((p) => p.id), ex: st.ex, th: st.th, step: st.step, mode: st.mode }));
  if (hot && hot.ready) hot.ready(restore); else restore(hot && hot.data);

  M.app = { scene, renderer, key, rim, st, setState, setExplode, setTheta, setMode, gotoStep, select, setXray, fit, boxAt, VIEWS, parts, kick, render: () => renderer.render(scene, camera), camera, controls };
})();
