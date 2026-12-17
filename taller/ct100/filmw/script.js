/* Guion: carburador de la Boxer CT100 por dentro: por qué la moto se apaga en mínima (boquerel de baja tapado). Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu moto se apaga en mínima? {x}Mira el carburador por dentro.' },
    { id: 's01', text: '{a}Al acelerar, la cortina sube y entra más aire y gasolina. {b}En mínima está casi cerrada: {c}la gasolina sale por un huequito, {d}el boquerel de baja.' },
    { id: 's02', text: '{a}Si la mugre lo tapa, {b}la moto se apaga. {c}Límpialo con limpiador de carburador y aire a presión. {d}Nada de brocas: agrandan el hueco. {e}¿Te ha pasado? Cuéntame abajo.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
