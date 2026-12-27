/* Guion: ¿aceleras la moto apenas la prendes? El aceite tarda en subir a la culata. Clip vertical. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Aceleras la moto apenas la prendes, parceros? {x}Ese es el error.' },
    { id: 's01', text: '{a}Con la moto apagada, el aceite baja y se queda en el fondo del cárter. {b}Al prender, la bomba tiene que subirlo {c}hasta la culata… ¿y mientras tanto? {d}Arriba hay muy poquito aceite.' },
    { id: 's02', text: '{a}Si la aceleras duro en ese momento, las piezas se gastan más. {b}Déjala unos segundos en mínima y arranca suave hasta que caliente.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
