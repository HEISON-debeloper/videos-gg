/* vert.js: subtítulos en pantalla para la versión vertical, palabra por palabra resaltada */
(function () {
  if (!document.body.classList.contains('vert')) return;
  const C = window.FILM_CAPS || [], el = document.querySelector('#cap span'), seek = window.film.seek;
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let cur = null;
  window.film.seek = function (t, force, dry) {
    let r = seek(t, force, dry);
    const c = C.find((x) => t >= x[0] && t < x[1]);
    let key = '', html = '';
    if (c) {
      const ws = c[2].split(' '), st = c[3] || [];
      let k = -1; st.forEach((s, i) => { if (t >= s) k = i; });
      key = c[0] + ':' + k;
      html = ws.map((w, i) => '<b class="' + (i === k ? 'on' : i < k ? 'past' : '') + '">' + esc(w) + '</b>').join(' ');
    }
    if (key !== cur || force) { cur = key; el.innerHTML = html; el.style.display = html ? '' : 'none'; r = (r || 0) | 2; }
    return r;
  };
})();
