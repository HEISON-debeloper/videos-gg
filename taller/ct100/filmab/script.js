/* Guion: el error de dejar la cadena muy templada (Boxer CT100). Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tú también templas la cadena bien durita, parcero? {x}Ese es el error.' },
    { id: 's01', text: '{a}Mira el brazo: en cada hueco sube… {b}y la cadena se templa todavía más. {c}Si ya iba templada, jala el eje del piñón y los rodamientos… {d}y se acaba todo el kit más rápido.' },
    { id: 's02', text: '{a}Déjale el juego que dice el manual, {b}medido en la mitad de abajo de la cadena. {c}¿Cada cuánto la revisan ustedes, parceros?' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
