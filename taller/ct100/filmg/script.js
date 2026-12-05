/* Guion: kit de arrastre de la Boxer CT100 (piñón, cadena y sprocket). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'El piñón de la Bóxer tiene solo catorce dientes, {x}y el sprocket de la rueda es mucho más grande. {y}Esa diferencia es la que le da fuerza a la moto para arrancar.' },
    { id: 's01', text: '{a}El kit de arrastre son tres piezas: {b}el piñón, que sale del motor, {c}la cadena, {d}y el sprocket, atornillado a la rueda trasera.' },
    { id: 's02', text: '{a}El motor gira rápido, pero con poca fuerza. {b}Como el sprocket es más grande, por cada vuelta de la rueda el piñón tiene que dar más de tres vueltas. {c}Se pierde velocidad, pero la rueda gana fuerza.' },
    { id: 's03', text: '{a}¿Y piñón de catorce o de quince? {b}Con un diente más, la rueda avanza más por cada vuelta del motor: la moto corre más en cada cambio, {c}pero arranca con menos fuerza, sobre todo con pasajero o en subida.' },
    { id: 's04', text: '{a}La cadena es la que trabaja más duro. {b}Debe tener un poco de juego, el que indica el manual, {c}con los tensores parejos a los dos lados para que la rueda quede alineada.' },
    { id: 's05', text: '{a}Si la desarmas, fíjate en la unión: {b}la parte cerrada del clip va hacia donde avanza la cadena.' },
    { id: 's06', text: '{a}Y cuando el kit se gasta, se cambian las tres piezas juntas: {b}una cadena nueva sobre un piñón gastado se acaba mucho más rápido.' },
    { id: 's07', text: '{a}Así mueve la Bóxer su rueda trasera. {b}Ármala en 3D, gratis: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
