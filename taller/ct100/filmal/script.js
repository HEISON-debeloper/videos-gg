/* Guion: ¿se apagó y tenía gasolina? La llave ON / RES. Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Se te apagó la moto… y todavía tenía gasolina, parceros? {x}Mira la llave.' },
    { id: 's01', text: '{a}Por dentro, la llave tiene dos tubos en el tanque. {b}En ON chupa por el tubo alto… {c}y cuando la gasolina baja de ahí… {d}la moto se apaga. {e}En RES chupa por el tubo bajito: {f}esa es la reserva.' },
    { id: 's02', text: '{a}El error es quedarse en RES después de tanquear… {b}y la próxima vez, no hay reserva. {c}Tanqueas… {d}y vuelves a ON.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
