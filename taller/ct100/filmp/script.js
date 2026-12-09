/* Guion: ¿por qué tu Boxer hace tic-tic? Válvulas, balancines, holgura y cómo se calibra. Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¿Tu Bóxer hace tic tic tic arriba, en la culata? {x}Casi siempre son las válvulas pidiendo calibración. {y}Mira por qué pasa y cómo se arregla.' },
    { id: 's01', text: '{a}Arriba, en la culata, hay dos válvulas: una de admisión y una de escape. {b}Las abre el eje de levas, {c}que recibe el giro del cigüeñal por la cadenilla.' },
    { id: 's02', text: '{a}Cada leva empuja un balancín. {b}El balancín bascula sobre su pasador {c}y con la otra punta empuja la válvula hacia abajo. {d}Luego el resorte la vuelve a cerrar.' },
    { id: 's03', text: '{a}Entre el balancín y la válvula tiene que quedar un espacio muy pequeño: la holgura. {b}El metal se dilata con el calor, y sin ese espacio la válvula no cerraría bien.' },
    { id: 's04', text: '{a}Con los kilómetros, esa holgura crece. {b}Entonces el balancín golpea la punta de la válvula cada vez que la abre, {c}y ese golpe es el tic tic que escuchas.' },
    { id: 's05', text: '{a}Si la holgura queda muy apretada es peor: no suena, {b}pero la válvula no alcanza a sellar, el motor pierde compresión {c}y la de escape se puede quemar.' },
    { id: 's06', text: '{a}Para calibrar, el motor tiene que estar frío. {b}Quitas las dos tapas redondas de la culata {c}y pones el pistón arriba en compresión, con las dos válvulas cerradas.' },
    { id: 's07', text: '{a}Cada balancín trae un tornillo con contratuerca. {b}Aflojas la tuerca, metes la galga de láminas con la medida del manual {c}y giras el tornillo hasta que la lámina pase justa, con un roce suave. {d}Aprietas la tuerca y vuelves a medir.' },
    { id: 's08', text: '{a}¿Y si el ruido es más bien un traqueteo, como de cadena suelta? {b}Ahí revisa la cadenilla {c}y su tensor, que la mantiene templada sobre las guías.' },
    { id: 's09', text: '{a}Así respira tu Bóxer. {b}Mírala por dentro en 3D, gratis: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
