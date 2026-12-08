/* Guion: relación de compresión de la Boxer CT100 (9,5:1, ficha técnica). Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Tu Bóxer aprieta la mezcla nueve veces y media. {x}¿Y por qué no más? {y}Mira.' },
    { id: 's01', text: '{a}Pistón abajo: el cilindro lleno de mezcla. {b}Pistón arriba: toda cabe en la cámara, nueve coma cinco veces más pequeña. {c}Eso es la relación de compresión.' },
    { id: 's02', text: '{a}Más compresión, más fuerza. {b}Pero si te pasas, la mezcla se enciende sola y el motor cascabelea. {c}¿Lo sabías? Escríbelo abajo.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
