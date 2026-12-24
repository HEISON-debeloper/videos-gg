/* Guion: frenar solo con el de atrás (Boxer CT100). Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Frenas solo con el de atrás, parcero? {x}Ese es el error.' },
    { id: 's01', text: '{a}Mira: al frenar, el peso de la moto se va para adelante… {b}la suspensión de adelante se hunde… {c}y la rueda de atrás queda liviana. {d}¿Y qué pasa? Se bloquea más fácil… y patina.' },
    { id: 's02', text: '{a}Por eso la de adelante es la que más puede frenar. {b}Usa los dos al tiempo, suave y parejo. {c}¿Cuál usan más ustedes, parceros?' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
