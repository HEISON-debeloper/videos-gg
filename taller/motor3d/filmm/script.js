/* Guion: clutch y caja de cambios (motor Nitro 151 R). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Aprietas el botón y la moto no da marcha? {x}La falla puede estar en la parte eléctrica o en los piñones de arranque. {y}Mira cómo funciona y dónde buscar.' },
    { id: 's01', text: '{a}Al apretar el botón, la batería alimenta el motor de arranque. {b}Su piñón mueve el reductor doble, {c}y el reductor mueve el piñón de arranque que está junto al volante.' },
    { id: 's02', text: '{a}Ahí trabaja el embrague de una vía del volante. {b}Engancha el piñón solo mientras das arranque. {c}Cuando el motor prende y gira más rápido, se suelta solo.' },
    { id: 's03', text: '{a}Si al apretar no suena nada, empieza por lo eléctrico: {b}batería cargada, bornes limpios y apretados, el fusible y el relé de arranque. {c}En muchas motos también hay que halar el clutch o estar en neutro.' },
    { id: 's04', text: '{a}Si el motor de arranque zumba pero el motor no gira, {b}la falla suele estar en los piñones o en el embrague de una vía. {c}Y si gira lento, revisa la batería y los carbones del motor de arranque.' },
    { id: 's05', text: '{a}Primero lo eléctrico y luego lo mecánico. {b}Arma el motor Nitro en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
