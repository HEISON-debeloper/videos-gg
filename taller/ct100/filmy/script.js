/* Guion: mezcla rica o pobre. Tornillo de mínima, tornillo de mezcla, entradas de aire, filtro y bujía (carburador de la Boxer CT100). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: '¡Qué más, parceros! ¿Tu moto se ahoga… {x}o se queda sin fuerza y explota por el escape? {y}Casi siempre es la mezcla. {z}Y se ajusta con dos tornillos del carburador.' },
    { id: 's01', text: '{a}La mezcla es aire con gasolina. {b}Con mucha gasolina, la mezcla es rica: {c}la moto se ahoga, bota humo negro y gasta más. {d}Con mucho aire, es pobre: {e}se calienta, jalonea y explota al soltar el acelerador.' },
    { id: 's02', text: '{a}El primero es el tornillo de mínima. {b}Empuja la cortina un poquito hacia arriba. {c}Ese solo sube o baja las revoluciones en mínima. {d}No cambia la mezcla.' },
    { id: 's03', text: '{a}El segundo es el tornillo de mezcla. {b}Regula el aire que pasa por el circuito de baja… {c}y ese sí cambia la mezcla en mínima.' },
    { id: 's04', text: '{a}Así se cuadra. {b}Primero, motor caliente. {c}Gira el tornillo de mezcla despacio, de a cuarto de vuelta, {d}hasta encontrar el punto donde el motor suena más alto y más parejo. {e}Después baja las revoluciones con el tornillo de mínima. {f}Las vueltas de partida están en el manual de tu moto.' },
    { id: 's05', text: '{a}¿Y si no queda estable por más que lo cuadres? {b}Revisa las entradas de aire. {c}Un caucho rajado entre el carburador y el motor deja entrar aire sin gasolina, {d}y la mezcla queda pobre. {e}Con el motor en mínima, echa un poquito de limpiador en la unión, lejos del escape: {f}si las revoluciones cambian, por ahí está entrando aire.' },
    { id: 's06', text: '{a}Y al revés: un filtro de aire tapado deja pasar menos aire, {b}y la mezcla se vuelve rica. {c}La bujía te lo confirma: {d}negra y con hollín, rica. {e}Blanca, pobre. {f}Color café claro, está bien.' },
    { id: 's07', text: '{a}Mínima para las revoluciones, mezcla para el aire. {b}¿Su moto se ahoga o se queda pobre, parceros? Cuéntenme en los comentarios.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
