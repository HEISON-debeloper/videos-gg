/* Guion: cómo absorbe golpes la suspensión trasera de la Boxer CT100 (brazo oscilante + amortiguadores SNS). Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Por qué tu moto no rebota en cada hueco? {x}Mira atrás.' },
    { id: 's01', text: '{a}La rueda va en este brazo, que sube y baja sobre un pasador. {b}En un hueco, el brazo sube y encoge los amortiguadores. {c}El resorte se traga el golpe, y el amortiguador frena el regreso.' },
    { id: 's02', text: '{a}Si rebota o suena atrás, revisa los amortiguadores, {b}y ajústalos los dos en la misma posición. {c}¿Los tuyos suenan? Cuéntame abajo.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
