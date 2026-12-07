/* Guion: freno de tambor de la Boxer CT100 (cómo funciona y cómo se ajusta). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Si tu moto frena cada vez menos, casi siempre es el freno de tambor pidiendo ajuste. {x}Y la respuesta está aquí, {y}adentro de la campana.' },
    { id: 's01', text: '{a}La Bóxer trae freno de tambor adelante y atrás. {b}Por fuera solo ves la campana, que gira con la rueda, {c}y el plato porta bandas, que se queda quieto.' },
    { id: 's02', text: '{a}Adentro hay dos bandas en forma de media luna, {b}una leva en medio {c}y dos resortes que las mantienen recogidas.' },
    { id: 's03', text: '{a}Cuando pisas el pedal, la varilla hala la palanca y gira la leva. {b}La leva abre las bandas {c}y las aprieta contra la campana. Esa fricción es la que frena la rueda.' },
    { id: 's04', text: '{a}Al soltar el pedal, los resortes recogen las bandas {b}y la rueda vuelve a girar libre.' },
    { id: 's05', text: '{a}¿Y esta varilla de aquí? Es la varilla de torque. {b}Sin ella, el plato giraría con la rueda en vez de frenarla.' },
    { id: 's06', text: '{a}Con el uso, las bandas se gastan y el pedal baja cada vez más. {b}Atrás se corrige con la tuerca de ajuste de la varilla, {c}y adelante, con el ajustador del cable.' },
    { id: 's07', text: '{a}Ajusta hasta que el pedal tenga un poco de juego antes de frenar, {b}y gira la rueda: debe quedar libre, sin rozar.' },
    { id: 's08', text: '{a}Y mira el indicador de desgaste, junto a la leva. {b}Si al frenar a fondo ya se sale de su marca, toca cambiar las bandas.' },
    { id: 's09', text: '{a}Así frena tu Bóxer. {b}Ármala en 3D, gratis: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
