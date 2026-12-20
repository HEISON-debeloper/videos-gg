/* Guion: no prende en frío, el choke (ahogador) en el carburador de la Boxer CT100. Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu moto no prende en frío, parceros? {x}Mira lo que pasa en el carburador.' },
    { id: 's01', text: '{a}Con el motor frío, la gasolina no se evapora bien… {b}y la mezcla llega pobre. {c}¿Y el choke? {d}Le da más gasolina para el aire que entra: {e}mezcla rica… y prende.' },
    { id: 's02', text: '{a}Pero ojo: apenas caliente, quítalo. {b}Si lo dejas, se ahoga, {c}bota humo negro y gasta más. {d}¿Ustedes cuánto lo dejan, parceros?' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
