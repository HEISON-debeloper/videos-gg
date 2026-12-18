/* Guion: carburador de la Boxer CT100 por dentro: por qué bota gasolina (flota y punzón). Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu moto bota gasolina por el carburador? {x}Mira la cuba por dentro.' },
    { id: 's01', text: '{a}La gasolina entra a la cuba {b}y la flota sube con ella. {c}Al llegar al nivel… {d}la flota empuja el punzón {e}y cierra la entrada.' },
    { id: 's02', text: '{a}Pero si el punzón tiene mugre o está gastado… {b}no cierra, {c}y la gasolina se rebosa. {d}Limpia el asiento, cambia el punzón gastado y revisa la flota. {e}¿Les ha pasado, parceros?' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
