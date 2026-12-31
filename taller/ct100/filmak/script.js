/* Guion: ¿acelera y no avanza? El clutch está patinando. Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Acelera y no avanza, parceros? {x}Ojo… el clutch está patinando.' },
    { id: 's01', text: '{a}Adentro hay discos de fricción y discos de metal… {b}y los resortes los aprietan para que el motor mueva la caja. {c}Si los discos están gastados… {d}o los resortes vencidos… {e}el motor se acelera… pero la moto no responde.' },
    { id: 's02', text: '{a}Revisa primero el juego de la guaya, como dice el manual. {b}Y si sigue patinando… toca cambiar discos y resortes.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
