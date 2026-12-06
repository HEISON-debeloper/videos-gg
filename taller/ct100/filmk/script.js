/* Guion: cilindrada de la Boxer CT100 (clip vertical). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu Bóxer es de cien? {x}No exactamente: {y}tiene noventa y nueve coma veintisiete centímetros cúbicos. Mira de dónde sale.' },
    { id: 's01', text: '{a}El cilindro mide cincuenta y tres milímetros de diámetro. {b}El pistón viaja cuarenta y cinco: esa es la carrera. {c}El volumen que barre es la cilindrada.' },
    { id: 's02', text: '{a}Área del círculo por la carrera: noventa y nueve coma veintisiete. {b}Redondeado, cien. ¿Y tu moto de cuántos es? Escríbelo abajo.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
