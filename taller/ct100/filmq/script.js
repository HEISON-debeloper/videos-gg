/* Guion: qué pasa por dentro cuando le das al crank (pedal de arranque) de la Boxer CT100. Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Le das al crank y la moto prende. {x}¿Pero qué pasa adentro? {y}Mira.' },
    { id: 's01', text: '{a}El pedal gira este eje. {b}Su piñón se engrana y hace girar el motor. {c}Cuando sueltas el pedal, el piñón se desengrana y este resorte lo devuelve arriba.' },
    { id: 's02', text: '{a}Si el pedal no vuelve solo, revisa el resorte. {b}¿Tu moto prende a la primera? {c}Escríbelo abajo.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
