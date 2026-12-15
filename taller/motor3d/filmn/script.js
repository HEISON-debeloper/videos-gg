/* Guion: por qué el neutro está entre 1.ª y 2.ª (motor Nitro 151 R). Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Por qué el neutro está entre primera y segunda? {x}Es por seguridad.' },
    { id: 's01', text: '{a}El pedal gira esta estrella. {b}Cada valle es un cambio, {c}y el neutro es una muesca chiquita, a medio toque: {d}ahí ningún cambio queda enganchado.' },
    { id: 's02', text: '{a}Si estuviera abajo del todo, al frenar bajando cambios caerías en neutro, sin freno de motor. {b}Así, abajo siempre te espera la primera. {c}¿Te cuesta encontrar el neutro? Cuéntame abajo.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
