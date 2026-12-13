/* Guion: suspensión delantera (telescópicos) de la Boxer CT100: resorte + aceite, retenes. Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Ves aceite en las barras de tu moto? {x}Mira por qué.' },
    { id: 's01', text: '{a}Cada barra lleva adentro un resorte y aceite. {b}En un hueco, la barra se mete en la camisa y el resorte se encoge. {c}El aceite pasa por orificios pequeños y frena el regreso.' },
    { id: 's02', text: '{a}El retén, arriba de la camisa, guarda ese aceite. {b}Si la barra suda aceite, cambia los retenes y el aceite. {c}¿La tuya gotea? Cuéntame abajo.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
