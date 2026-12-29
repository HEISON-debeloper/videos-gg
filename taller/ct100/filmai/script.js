/* Guion: ¿tu moto se recalienta? El aceite también enfría el motor. Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu moto se recalienta, parceros? {x}Ojo con el aceite.' },
    { id: 's01', text: '{a}El aire que pasa por las aletas enfría el motor… {b}pero el aceite también se lleva el calor del pistón. {c}Si está bajito o viejo… {d}se calienta más.' },
    { id: 's02', text: '{a}Revisa el nivel como dice el manual {b}y límpiale el barro a las aletas.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
