/* vert.js: subtítulos en pantalla para la versión vertical */
(function () {
  if (!document.body.classList.contains('vert')) return;
  const C = window.FILM_CAPS || [], el = document.querySelector('#cap span'), seek = window.film.seek;
  let cur = null;
  window.film.seek = function (t, force, dry) {
    let r = seek(t, force, dry);
    const c = C.find((x) => t >= x[0] && t < x[1]);
    const txt = c ? c[2] : '';
    if (txt !== cur || force) { cur = txt; el.textContent = txt; el.style.display = txt ? '' : 'none'; r = (r || 0) | 2; }
    return r;
  };
})();
