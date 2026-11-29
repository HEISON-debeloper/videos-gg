/* Guion: clutch y caja de cambios (motor Nitro 151 R). Marcas {x}: acciones en pantalla, no se leen. */
(function (root) {
  const SCENES = [
    { id: 's00', text: 'Este es el motor de la Victory Nitro 151 R. {x}Hoy vemos cómo pasa la fuerza del cigüeñal a la rueda: {y}el clutch y la caja de cinco cambios.' },
    { id: 's01', text: '{a}Todo empieza en el piñón primario del cigüeñal, de veintidós dientes. {b}Mueve la corona del clutch, de sesenta y nueve. Así la corona gira unas tres veces más despacio que el motor.' },
    { id: 's02', text: '{a}Dentro de la corona van los discos de fricción, alternados con los separadores. {b}Los resortes los aprietan contra el plato de presión y todo gira junto: el clutch está pegado. {c}Cuando halas la leva, el empujador separa el plato, los discos patinan {d}y el motor queda suelto de la caja.' },
    { id: 's03', text: '{a}La caja tiene dos ejes: el eje clutch, que recibe la fuerza, {b}y el eje de salida, que la entrega. {c}Los piñones de los dos están siempre engranados. Por eso se llama de toma constante.' },
    { id: 's04', text: '{a}Entonces, ¿cómo cambia? Algunos piñones giran libres en su eje y otros se deslizan. {b}Cuando un piñón deslizante se pega a su vecino con sus dientes laterales, esa pareja queda trabajando. {c}Primera es la más corta: cuarenta dientes contra trece. {d}Quinta es la más larga: veintiséis contra veintiocho.' },
    { id: 's05', text: '{a}Los mueve el selector. Al pisar el pedal, el eje de cambios gira la estrella, {b}la estrella gira el tambor {c}y las ranuras del tambor empujan las horquillas de un lado a otro. {d}Cada posición del tambor es un cambio, y entre primera y segunda queda el neutro.' },
    { id: 's06', text: '{a}Al final, la fuerza sale por el piñón de salida hacia la cadena. {b}Así funcionan el clutch y la caja. Ármalo tú mismo en 3D: el enlace está en la descripción.' }
  ];
  SCENES.forEach((s) => {
    let plain = ''; s.marks = {};
    s.text.split(/(\{[a-z]\})/).forEach((seg) => { const m = seg.match(/^\{([a-z])\}$/); if (m) s.marks[m[1]] = plain.length; else plain += seg; });
    s.plain = plain.replace(/\s+/g, ' ').trim(); s.len = plain.length;
  });
  const FILM = { scenes: SCENES };
  if (typeof module !== 'undefined' && module.exports) module.exports = FILM; else root.FILM_SCRIPT = FILM;
})(typeof window !== 'undefined' ? window : globalThis);
