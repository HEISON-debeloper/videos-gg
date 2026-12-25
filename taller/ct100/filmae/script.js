/* Guion: no prende en frío, el choke (ahogador) en el carburador de la Boxer CT100. Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu moto perdió fuerza, parceros? {x}Antes de abrir el motor… revisa esto.' },
    { id: 's01', text: '{a}El filtro de aire. {b}Cuando se tapa de mugre, entra menos aire… {c}pero la gasolina sigue entrando igual. {d}¿Y qué pasa? Mezcla rica.' },
    { id: 's02', text: '{a}La moto se siente pesada, {b}bota humo negro {c}y gasta más gasolina. {d}Revísalo y límpialo o cámbialo como dice el manual. ¿Cada cuánto lo revisan, parceros?' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
